#!/usr/bin/env bash
#
# Compila o APK do Shadow Monarch usando apenas o Android SDK local.
# Não depende de Gradle nem de downloads: aapt2 + javac + d8 + zipalign + apksigner.
#
# Uso:  bash tools/build-apk.sh
# Saída: ShadowMonarch-1.0.0.apk (na raiz do projeto)
#
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-/usr/local/lib/android/sdk}}"
BUILD_TOOLS="${BUILD_TOOLS:-$(ls -d "$SDK"/build-tools/* 2>/dev/null | sort -V | tail -1)}"
PLATFORM="${PLATFORM:-android-36}"
ANDROID_JAR="$SDK/platforms/$PLATFORM/android.jar"

for bin in aapt2 d8 apksigner zipalign; do
  command -v "$BUILD_TOOLS/$bin" >/dev/null 2>&1 || { echo "Ferramenta ausente: $BUILD_TOOLS/$bin" >&2; exit 1; }
done
[ -f "$ANDROID_JAR" ] || { echo "android.jar ausente em $ANDROID_JAR" >&2; exit 1; }

WORK="$ROOT/build/apk"
STAGE="$ROOT/android/assets/www"
GEN="$WORK/gen"
CLASSES="$WORK/classes"
DEX="$WORK/dex"
KS_DIR="$ROOT/android/keystore"
KS="$KS_DIR/shadow-debug.keystore"
VERSION="1.0.0"
VERSION_CODE="1"
OUT="$ROOT/ShadowMonarch-${VERSION}.apk"

echo "==> Limpando build"
rm -rf "$WORK" "$STAGE"
mkdir -p "$WORK" "$STAGE" "$GEN" "$CLASSES" "$DEX" "$KS_DIR"

echo "==> Copiando jogo para assets/www"
cp "$ROOT/index.html" "$STAGE/"
cp "$ROOT/manifest.webmanifest" "$STAGE/"
cp "$ROOT/sw.js" "$STAGE/"
cp -R "$ROOT/css" "$STAGE/css"
cp -R "$ROOT/js" "$STAGE/js"
cp -R "$ROOT/vendor" "$STAGE/vendor"
mkdir -p "$STAGE/assets"
cp -R "$ROOT/assets/fonts" "$STAGE/assets/fonts"
cp "$ROOT/assets/"*.png "$STAGE/assets/"
cp "$ROOT/assets/"*.svg "$STAGE/assets/" 2>/dev/null || true

echo "==> Compilando recursos (aapt2)"
"$BUILD_TOOLS/aapt2" compile --dir "$ROOT/android/res" -o "$WORK/res.zip"

echo "==> Linkando manifesto e assets"
"$BUILD_TOOLS/aapt2" link \
  -o "$WORK/base.apk" \
  -I "$ANDROID_JAR" \
  --manifest "$ROOT/android/AndroidManifest.xml" \
  -R "$WORK/res.zip" \
  -A "$ROOT/android/assets" \
  --java "$GEN" \
  --min-sdk-version 23 \
  --target-sdk-version 35 \
  --version-code "$VERSION_CODE" \
  --version-name "$VERSION" \
  --auto-add-overlay

echo "==> Compilando Java"
# shellcheck disable=SC2046
javac --release 17 -Xlint:-options \
  -cp "$ANDROID_JAR" \
  -d "$CLASSES" \
  $(find "$ROOT/android/src" "$GEN" -name '*.java')

echo "==> Convertendo para DEX"
# shellcheck disable=SC2046
"$BUILD_TOOLS/d8" \
  --release \
  --min-api 23 \
  --lib "$ANDROID_JAR" \
  --output "$DEX" \
  $(find "$CLASSES" -name '*.class')

echo "==> Empacotando e alinhando"
( cd "$DEX" && zip -q -0 -j "$WORK/base.apk" classes.dex )
"$BUILD_TOOLS/zipalign" -f -p 4 "$WORK/base.apk" "$WORK/aligned.apk"

if [ ! -f "$KS" ]; then
  echo "==> Gerando chave de assinatura de depuração"
  keytool -genkeypair -noprompt \
    -keystore "$KS" -storepass android -keypass android \
    -alias shadow -keyalg RSA -keysize 2048 -validity 10000 \
    -dname "CN=Shadow Monarch, OU=PlayGround, O=OMGithub, L=Sao Paulo, ST=SP, C=BR" >/dev/null
fi

echo "==> Assinando APK"
"$BUILD_TOOLS/apksigner" sign \
  --ks "$KS" --ks-pass pass:android --key-pass pass:android \
  --ks-key-alias shadow \
  --out "$OUT" "$WORK/aligned.apk"

echo "==> Verificando assinatura"
"$BUILD_TOOLS/apksigner" verify --print-certs "$OUT" | head -8

echo
echo "APK pronto: $OUT"
ls -lh "$OUT"
