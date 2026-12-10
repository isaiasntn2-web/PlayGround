import * as THREE from '../vendor/three.module.js';
import { glowTexture, smokeTexture } from './textures.js';

const std = (o) => new THREE.MeshStandardMaterial(o);
const basic = (o) => new THREE.MeshBasicMaterial(o);

export function makeGlowSprite(color, scale = 1, opacity = 0.8) {
  const m = new THREE.SpriteMaterial({
    map: glowTexture(), color, transparent: true, opacity,
    blending: THREE.AdditiveBlending, depthWrite: false
  });
  const s = new THREE.Sprite(m);
  s.scale.setScalar(scale);
  return s;
}

export function makeAuraPlane(color, size = 2.4, opacity = 0.5) {
  const m = basic({ map: glowTexture(), color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), m);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.035;
  return mesh;
}

export function makeBlobShadow(size = 0.9, opacity = 0.42) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 4, 64, 64, 64);
  g.addColorStop(0, 'rgba(0,0,0,.85)'); g.addColorStop(.6, 'rgba(0,0,0,.4)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  const m = basic({ map: t, transparent: true, opacity, depthWrite: false, color: 0x000000 });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), m);
  mesh.rotation.x = -Math.PI / 2; mesh.position.y = 0.02;
  mesh.renderOrder = 1;
  return mesh;
}

function mesh(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
}

function collectMaterials(group) {
  const set = new Set();
  group.traverse(o => { if (o.isMesh && o.material) set.add(o.material); });
  return [...set];
}

/* ============================ HUNTER ============================ */
export function buildHunter() {
  const root = new THREE.Group();
  const rig = new THREE.Group();
  root.add(rig);

  const coat = std({ color: 0x18233a, roughness: 0.6, metalness: 0.3, emissive: 0x14264a, emissiveIntensity: 1.1 });
  const cloth = std({ color: 0x1c2941, roughness: 0.88, metalness: 0.08, emissive: 0x101c32, emissiveIntensity: .6 });
  const armor = std({ color: 0x32445f, roughness: 0.34, metalness: 0.74, emissive: 0x142a4c, emissiveIntensity: 0.8 });
  const trim = std({ color: 0x2a3270, roughness: 0.4, metalness: 0.4, emissive: 0x6f4dff, emissiveIntensity: 2.1 });
  const trimBlue = std({ color: 0x1c4d68, roughness: 0.4, emissive: 0x3fc6ff, emissiveIntensity: 1.8 });
  const skin = std({ color: 0xc7a58c, roughness: 0.85 });
  const hair = std({ color: 0x090b12, roughness: 0.8 });
  const eyeMat = basic({ color: 0x8ceaff });

  // torso + coat
  const torso = mesh(new THREE.CapsuleGeometry(0.27, 0.3, 4, 10), coat, 0, 1.24, 0);
  torso.scale.set(1.08, 1, 0.78);
  rig.add(torso);
  const chest = mesh(new THREE.BoxGeometry(0.5, 0.4, 0.3), armor, 0, 1.34, 0.06);
  chest.rotation.x = -0.06; rig.add(chest);
  const chestPlate = mesh(new THREE.BoxGeometry(0.16, 0.34, 0.04), trim, 0, 1.36, 0.215);
  chestPlate.rotation.x = -0.06; rig.add(chestPlate);
  // collar
  const collar = mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.22, 8, 1, true), coat, 0, 1.6, 0);
  rig.add(collar);
  const collarGlow = mesh(new THREE.TorusGeometry(0.225, 0.012, 4, 20), trimBlue, 0, 1.69, 0);
  collarGlow.rotation.x = Math.PI / 2; rig.add(collarGlow);

  // neck + head
  rig.add(mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.12, 6), skin, 0, 1.69, 0));
  const head = mesh(new THREE.SphereGeometry(0.195, 12, 10), skin, 0, 1.84, 0.005);
  head.scale.set(0.95, 1.05, 0.95); rig.add(head);
  const hairTop = mesh(new THREE.SphereGeometry(0.2, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.62), hair, 0, 1.87, -0.02);
  hairTop.scale.set(1.02, 0.95, 1.02); rig.add(hairTop);
  const bangs = mesh(new THREE.ConeGeometry(0.11, 0.24, 3), hair, -0.06, 1.92, 0.16);
  bangs.rotation.x = 0.7; bangs.rotation.z = 0.3; rig.add(bangs);
  for (let i = 0; i < 7; i++) {
    const sp = mesh(new THREE.ConeGeometry(0.045, 0.3 + (i % 3) * .13, 4), hair, (i - 3) * .052, 1.94 - Math.abs(i - 3) * .012, -0.14 - (i % 2) * .05);
    sp.rotation.x = -0.7 - (i % 3) * .18; sp.rotation.z = (i - 3) * .18; rig.add(sp);
  }
  // coat back sigil
  const sigil = mesh(new THREE.RingGeometry(0.09, 0.13, 6), trim, 0, 1.34, -0.235);
  sigil.rotation.y = Math.PI; rig.add(sigil);
  const backTrim = mesh(new THREE.BoxGeometry(0.02, 0.8, 0.03), trimBlue, -0.23, 1.12, -0.22);
  backTrim.rotation.z = .1; rig.add(backTrim);
  const backTrim2 = mesh(new THREE.BoxGeometry(0.02, 0.8, 0.03), trimBlue, 0.23, 1.12, -0.22);
  backTrim2.rotation.z = -.1; rig.add(backTrim2);
  const eyeL = mesh(new THREE.BoxGeometry(0.045, 0.018, 0.012), eyeMat, -0.072, 1.85, 0.184);
  const eyeR = mesh(new THREE.BoxGeometry(0.045, 0.018, 0.012), eyeMat, 0.072, 1.85, 0.184);
  rig.add(eyeL, eyeR);

  // shoulder pauldrons
  for (const s of [-1, 1]) {
    const p = mesh(new THREE.OctahedronGeometry(0.21, 0), armor, s * 0.43, 1.55, 0);
    p.scale.set(1.35, 0.68, 1.25); p.rotation.z = s * 0.16; rig.add(p);
    const lower = mesh(new THREE.BoxGeometry(0.26, 0.08, 0.34), armor, s * 0.44, 1.47, 0);
    lower.rotation.z = s * 0.2; rig.add(lower);
    const spike = mesh(new THREE.ConeGeometry(0.055, 0.32, 4), armor, s * 0.53, 1.66, -0.02);
    spike.rotation.z = -s * 0.62; rig.add(spike);
    const spike2 = mesh(new THREE.ConeGeometry(0.035, 0.2, 4), armor, s * 0.48, 1.7, -0.12);
    spike2.rotation.z = -s * 0.35; spike2.rotation.x = -0.4; rig.add(spike2);
    const edge = mesh(new THREE.TorusGeometry(0.16, 0.012, 4, 16), trim, s * 0.43, 1.5, 0);
    edge.rotation.x = Math.PI / 2; edge.rotation.z = 0.2 * s; rig.add(edge);
  }

  // belt
  rig.add(mesh(new THREE.BoxGeometry(0.5, 0.075, 0.33), armor, 0, 0.96, 0));
  rig.add(mesh(new THREE.BoxGeometry(0.11, 0.11, 0.05), trim, 0, 0.96, 0.17));

  // coat skirt panels
  const skirt = new THREE.Group(); rig.add(skirt);
  const panels = [];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5 - 0.4) * Math.PI * 0.9 - Math.PI * 0.5;
    const p = mesh(new THREE.BoxGeometry(0.17, 0.62, 0.025), cloth, Math.sin(a) * 0.2, 0.64, Math.cos(a) * 0.15);
    p.rotation.y = a; p.rotation.x = 0.09; skirt.add(p); panels.push(p);
    const tr = mesh(new THREE.BoxGeometry(0.17, 0.02, 0.028), trimBlue, 0, -0.3, 0);
    p.add(tr);
  }
  const cape = mesh(new THREE.PlaneGeometry(0.66, 1.38, 3, 5), new THREE.MeshStandardMaterial({ color: 0x0b1222, roughness: .88, side: THREE.DoubleSide, emissive: 0x1a2450, emissiveIntensity: .85 }), 0, 1.0, -0.235);
  cape.rotation.x = 0.16; rig.add(cape);
  const capeTrim = mesh(new THREE.BoxGeometry(0.66, 0.018, 0.02), trim, 0, -0.67, 0.012);
  cape.add(capeTrim);
  const tailMat = new THREE.MeshStandardMaterial({ color: 0x0b1222, roughness: .9, side: THREE.DoubleSide, emissive: 0x171f42, emissiveIntensity: .8 });
  for (const s of [-1, 1]) {
    const tail = mesh(new THREE.BoxGeometry(0.23, 1.08, 0.03), tailMat, s * 0.145, 0.55, -0.19);
    tail.rotation.x = 0.1; tail.rotation.z = s * 0.035;
    rig.add(tail);
    const tline = mesh(new THREE.BoxGeometry(0.022, 1.0, 0.032), trimBlue, s * 0.105, 0.02, 0.005);
    tail.add(tline);
    tail.userData.tailSide = s;
    if (!rig.userData.tails) rig.userData.tails = [];
    rig.userData.tails.push(tail);
  }

  // arms
  const armL = new THREE.Group(), armR = new THREE.Group();
  armL.position.set(-0.41, 1.48, 0); armR.position.set(0.41, 1.48, 0);
  rig.add(armL, armR);
  for (const [arm, s] of [[armL, -1], [armR, 1]]) {
    const up = mesh(new THREE.CapsuleGeometry(0.07, 0.26, 4, 7), coat, 0, -0.19, 0);
    arm.add(up);
    const fore = new THREE.Group(); fore.position.y = -0.37; arm.add(fore);
    fore.add(mesh(new THREE.CapsuleGeometry(0.06, 0.24, 4, 7), armor, 0, -0.14, 0));
    const hand = mesh(new THREE.BoxGeometry(0.11, 0.12, 0.11), armor, 0, -0.31, 0);
    fore.add(hand);
    const cuff = mesh(new THREE.BoxGeometry(0.14, 0.05, 0.14), trim, 0, -0.25, 0);
    fore.add(cuff);
    arm.userData.fore = fore;
  }

  // legs
  const legL = new THREE.Group(), legR = new THREE.Group();
  legL.position.set(-0.155, 0.92, 0); legR.position.set(0.155, 0.92, 0);
  rig.add(legL, legR);
  for (const leg of [legL, legR]) {
    leg.add(mesh(new THREE.CapsuleGeometry(0.105, 0.28, 4, 7), cloth, 0, -0.24, 0));
    const knee = new THREE.Group(); knee.position.y = -0.45; leg.add(knee);
    knee.add(mesh(new THREE.CapsuleGeometry(0.085, 0.3, 4, 7), armor, 0, -0.2, 0));
    const boot = mesh(new THREE.BoxGeometry(0.19, 0.16, 0.32), coat, 0, -0.41, 0.05);
    knee.add(boot);
    const trimL = mesh(new THREE.BoxGeometry(0.2, 0.018, 0.03), trimBlue, 0, -0.36, 0.15);
    knee.add(trimL);
    leg.userData.knee = knee;
  }

  // sword
  const sword = new THREE.Group();
  sword.position.set(0.03, -0.33, 0.03);
  const grip = mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.2, 6), std({ color: 0x131622, roughness: .5, metalness: .7 }), 0, 0.02, 0);
  sword.add(grip);
  const guard = mesh(new THREE.BoxGeometry(0.24, 0.035, 0.06), trim, 0, 0.13, 0);
  sword.add(guard);
  const bladeMat = std({ color: 0x9fdcff, emissive: 0x4fc3ff, emissiveIntensity: 2.4, metalness: 0.9, roughness: 0.16 });
  const blade = mesh(new THREE.BoxGeometry(0.095, 1.38, 0.03), bladeMat, 0, 0.82, 0);
  sword.add(blade);
  const tip = mesh(new THREE.ConeGeometry(0.067, 0.18, 4), bladeMat, 0, 1.6, 0);
  sword.add(tip);
  const bladeGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 1.6), basic({ map: glowTexture(), color: 0x54c8ff, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  bladeGlow.position.y = 0.8; bladeGlow.position.z = 0.03; sword.add(bladeGlow);
  armR.userData.fore.add(sword);
  sword.rotation.x = -0.12; sword.rotation.z = -0.16;

  // aura and energy
  const aura = makeAuraPlane(0x3ba8ff, 2.9, 0.44);
  aura.position.y = 0.045; root.add(aura);
  const backGlow = makeGlowSprite(0x7a6bff, 1.5, 0.3);
  backGlow.position.set(0, 1.18, -0.32); root.add(backGlow);
  const eyeGlow = makeGlowSprite(0x7fdcff, 0.4, 0.55);
  eyeGlow.position.set(0, 1.85, 0.2); root.add(eyeGlow);
  const light = new THREE.PointLight(0x4fc3ff, 42, 8, 2);
  light.position.set(0, 1.2, 0.4); root.add(light);
  const rimLight = new THREE.PointLight(0x6f8dff, 13, 4.5, 2);
  rimLight.position.set(0, 1.8, -0.9); root.add(rimLight);
  root.add(makeBlobShadow(1.5, 0.45));
  root.scale.setScalar(1.06);

  const mats = collectMaterials(root);
  const baseEmissive = mats.map(m => m.emissiveIntensity || 0);
  return {
    root, rig, parts: { armL, armR, legL, legR, sword, cape, torso, head, skirt, aura, backGlow, eyeGlow, light, panels },
    mats, baseEmissive
  };
}

/* ============================ GHOUL ============================ */
export function buildGhoul(tint = 0x7b43c9) {
  const root = new THREE.Group();
  const rig = new THREE.Group(); root.add(rig);
  const flesh = std({ color: 0x2a2740, roughness: .86, metalness: .18, emissive: 0x2b1149, emissiveIntensity: .62 });
  const dark = std({ color: 0x14121f, roughness: .95, emissive: 0x0e0818, emissiveIntensity: .4 });
  const bone = std({ color: 0x767184, roughness: .6, metalness: .22 });
  const glow = std({ color: 0x3b1a6b, emissive: tint, emissiveIntensity: 2.0, roughness: .45 });
  const eye = basic({ color: 0xff4d66 });

  // long, emaciated legs
  const legL = new THREE.Group(), legR = new THREE.Group();
  legL.position.set(-0.19, 1.02, 0); legR.position.set(0.19, 1.02, 0);
  rig.add(legL, legR);
  for (const leg of [legL, legR]) {
    leg.add(mesh(new THREE.CapsuleGeometry(0.075, 0.42, 4, 6), flesh, 0, -0.26, 0));
    const knee = new THREE.Group(); knee.position.y = -0.5; leg.add(knee);
    knee.add(mesh(new THREE.CapsuleGeometry(0.06, 0.4, 4, 6), flesh, 0, -0.2, 0));
    knee.add(mesh(new THREE.BoxGeometry(0.19, 0.085, 0.36), dark, 0, -0.43, 0.1));
    for (let i = 0; i < 3; i++) {
      const claw = mesh(new THREE.ConeGeometry(0.022, 0.14, 4), bone, (i - 1) * 0.06, -0.47, 0.27);
      claw.rotation.x = 1.35; knee.add(claw);
    }
    leg.userData.knee = knee;
  }

  // hunched torso
  const body = new THREE.Group(); body.position.y = 1.02; body.rotation.x = 0.26; rig.add(body);
  const torso = mesh(new THREE.CapsuleGeometry(0.23, 0.5, 4, 8), flesh, 0, 0.28, 0);
  torso.scale.z = 0.8; body.add(torso);
  const pelvis = mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.24, 6), dark, 0, 0.02, 0); body.add(pelvis);
  // glowing ribs
  for (let i = 0; i < 3; i++) {
    const rib = mesh(new THREE.BoxGeometry(0.34 - i * 0.03, 0.028, 0.05), glow, 0, 0.16 + i * 0.11, 0.18 - i * 0.008);
    rib.rotation.z = (i % 2 ? 1 : -1) * 0.08; body.add(rib);
  }
  body.add(mesh(new THREE.BoxGeometry(0.04, 0.48, 0.04), glow, 0, 0.28, 0.19));
  // exposed spine
  for (let i = 0; i < 4; i++) {
    const spine = mesh(new THREE.ConeGeometry(0.045, 0.2 + i * .03, 4), bone, 0, 0.2 + i * 0.12, -0.18 - i * 0.015);
    spine.rotation.x = -0.7; body.add(spine);
  }
  // shoulder bone spikes
  for (const s of [-1, 1]) {
    const sh = mesh(new THREE.ConeGeometry(0.06, 0.38, 4), bone, s * 0.25, 0.51, -0.02);
    sh.rotation.z = -s * 1.05; sh.rotation.x = -0.2; body.add(sh);
  }

  // elongated skull
  const head = new THREE.Group(); head.position.set(0, 0.73, 0.13); body.add(head);
  const skull = mesh(new THREE.SphereGeometry(0.16, 9, 8), flesh, 0, 0, 0);
  skull.scale.set(0.82, 0.88, 1.3); head.add(skull);
  const jaw = mesh(new THREE.BoxGeometry(0.16, 0.07, 0.22), dark, 0, -0.1, 0.14);
  jaw.rotation.x = 0.12; head.add(jaw);
  for (let i = 0; i < 4; i++) {
    const tooth = mesh(new THREE.ConeGeometry(0.014, 0.06, 3), bone, (i - 1.5) * 0.035, -0.07, 0.24);
    tooth.rotation.x = Math.PI; head.add(tooth);
  }
  for (const s of [-1, 1]) {
    const ear = mesh(new THREE.ConeGeometry(0.045, 0.3, 4), bone, s * 0.12, 0.17, -0.06);
    ear.rotation.z = -s * 0.55; ear.rotation.x = -0.55; head.add(ear);
    const eyeM = mesh(new THREE.SphereGeometry(0.026, 6, 5), eye, s * 0.075, 0.03, 0.16);
    eyeM.scale.set(1.4, 0.7, 1); head.add(eyeM);
  }
  const headGlow = makeGlowSprite(0xff3355, 0.55, 0.45); headGlow.position.set(0, 0.04, 0.2); head.add(headGlow);

  // unnaturally long arms
  const armL = new THREE.Group(), armR = new THREE.Group();
  armL.position.set(-0.31, 0.53, 0.02); armR.position.set(0.31, 0.53, 0.02);
  body.add(armL, armR);
  for (const [arm, s] of [[armL, -1], [armR, 1]]) {
    arm.rotation.z = s * 0.22;
    arm.add(mesh(new THREE.CapsuleGeometry(0.06, 0.48, 4, 6), flesh, 0, -0.28, 0));
    const fore = new THREE.Group(); fore.position.y = -0.56; arm.add(fore);
    fore.add(mesh(new THREE.CapsuleGeometry(0.05, 0.46, 4, 6), flesh, 0, -0.24, 0));
    for (let i = 0; i < 4; i++) {
      const claw = mesh(new THREE.ConeGeometry(0.017, 0.24, 4), bone, (i - 1.5) * 0.045, -0.52, 0.035);
      claw.rotation.z = (i - 1.5) * 0.12; claw.rotation.x = 0.18; fore.add(claw);
    }
    arm.userData.fore = fore;
  }
  // ragged waist cloth
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2;
    const rag = mesh(new THREE.PlaneGeometry(0.13, 0.46 + (i % 3) * .1, 1, 2), dark, Math.sin(a) * 0.2, -0.18, Math.cos(a) * 0.16);
    rag.rotation.y = a; rag.rotation.x = .08; body.add(rag);
  }

  const aura = makeAuraPlane(tint, 1.9, 0.4); aura.position.y = 0.03; root.add(aura);
  const eyeGlow = makeGlowSprite(0xff3355, 0.55, 0.5); eyeGlow.position.set(0, 1.78, 0.4); root.add(eyeGlow);
  const chestGlow = makeGlowSprite(tint, 0.9, 0.3); chestGlow.position.set(0, 1.25, 0.18); root.add(chestGlow);
  root.add(makeBlobShadow(1.05, 0.4));
  root.scale.setScalar(1.04);
  const mats = collectMaterials(root);
  return { root, rig, parts: { armL, armR, legL, legR, head, jaw, body, eyeGlow, chestGlow, aura, rag: null }, mats, baseEmissive: mats.map(m => m.emissiveIntensity || 0) };
}

/* ============================ SHADE WOLF ============================ */
export function buildShade() {
  const root = new THREE.Group();
  const rig = new THREE.Group(); rig.position.y = 0; root.add(rig);
  const hide = std({ color: 0x1e1b2b, roughness: .68, metalness: .3, emissive: 0x241040, emissiveIntensity: .65 });
  const spike = std({ color: 0x201a30, roughness: .5, metalness: .4, emissive: 0x6b2cff, emissiveIntensity: 1.1 });
  const eye = basic({ color: 0xff3757 });

  const body = mesh(new THREE.CapsuleGeometry(0.3, 0.82, 5, 8), hide, 0, 0.92, 0);
  body.rotation.x = Math.PI / 2; rig.add(body);
  const chest = mesh(new THREE.SphereGeometry(0.33, 9, 7), hide, 0, 0.95, 0.42);
  chest.scale.set(0.9, 0.95, 0.8); rig.add(chest);
  // head
  const head = new THREE.Group(); head.position.set(0, 1.08, 0.78); rig.add(head);
  const skull = mesh(new THREE.ConeGeometry(0.24, 0.55, 5), hide, 0, 0, 0.14);
  skull.rotation.x = Math.PI / 2; head.add(skull);
  const jaw = mesh(new THREE.BoxGeometry(0.2, 0.08, 0.34), hide, 0, -0.1, 0.19); head.add(jaw);
  for (const s of [-1, 1]) {
    const ear = mesh(new THREE.ConeGeometry(0.06, 0.2, 4), spike, s * 0.13, 0.17, -0.03);
    ear.rotation.z = -s * 0.25; head.add(ear);
    head.add(mesh(new THREE.SphereGeometry(0.033, 6, 5), eye, s * 0.1, 0.04, 0.26));
  }
  // back spikes
  for (let i = 0; i < 5; i++) {
    const sp = mesh(new THREE.ConeGeometry(0.05, 0.28 + (i % 2) * 0.12, 4), spike, 0, 1.18, 0.28 - i * 0.2);
    sp.rotation.x = -0.35; rig.add(sp);
  }
  // legs
  const legs = [];
  for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const leg = new THREE.Group(); leg.position.set(sx * 0.2, 0.78, sz * 0.36); rig.add(leg);
    leg.add(mesh(new THREE.CapsuleGeometry(0.06, 0.36, 4, 6), hide, 0, -0.25, 0));
    const paw = mesh(new THREE.BoxGeometry(0.13, 0.08, 0.24), hide, 0, -0.47, 0.05); leg.add(paw);
    legs.push(leg);
  }
  // tail
  const tail = mesh(new THREE.ConeGeometry(0.07, 0.75, 5), hide, 0, 1.0, -0.72);
  tail.rotation.x = Math.PI * 0.62; rig.add(tail);
  const aura = makeAuraPlane(0x8a5cff, 1.8, 0.35); aura.position.y = 0.03; root.add(aura);
  const eyeGlow = makeGlowSprite(0xff3355, 0.6, 0.5); eyeGlow.position.set(0, 1.12, 1.0); root.add(eyeGlow);
  root.add(makeBlobShadow(1.25, 0.38));
  const mats = collectMaterials(root);
  return { root, rig, parts: { head, legs, tail, body, eyeGlow, aura }, mats, baseEmissive: mats.map(m => m.emissiveIntensity || 0) };
}

/* ============================ BRUTE ============================ */
export function buildBrute() {
  const root = new THREE.Group();
  const rig = new THREE.Group(); root.add(rig);
  const stone = std({ color: 0x252b37, roughness: .8, metalness: .34, emissive: 0x191429, emissiveIntensity: .6 });
  const armor = std({ color: 0x3a4353, roughness: .46, metalness: .72, emissive: 0x261441, emissiveIntensity: .7 });
  const glow = std({ color: 0x4a2178, emissive: 0xb060ff, emissiveIntensity: 2.0, roughness: .5 });
  const eye = basic({ color: 0xffa14d });
  // legs
  const legL = new THREE.Group(), legR = new THREE.Group();
  legL.position.set(-0.32, 1.0, 0); legR.position.set(0.32, 1.0, 0); rig.add(legL, legR);
  for (const leg of [legL, legR]) {
    leg.add(mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.72, 6), stone, 0, -0.34, 0));
    const foot = mesh(new THREE.BoxGeometry(0.38, 0.2, 0.5), armor, 0, -0.74, 0.09); leg.add(foot);
  }
  // torso
  const body = new THREE.Group(); body.position.y = 1.45; rig.add(body);
  const chest = mesh(new THREE.BoxGeometry(1.15, 0.95, 0.8), stone, 0, 0.2, 0);
  chest.geometry.translate(0, 0, 0); body.add(chest);
  const plate = mesh(new THREE.BoxGeometry(0.86, 0.62, 0.12), armor, 0, 0.3, 0.43); body.add(plate);
  const crack1 = mesh(new THREE.BoxGeometry(0.05, 0.5, 0.05), glow, -0.18, 0.2, 0.49); crack1.rotation.z = 0.2; body.add(crack1);
  const crack2 = mesh(new THREE.BoxGeometry(0.04, 0.35, 0.05), glow, 0.22, 0.22, 0.49); crack2.rotation.z = -0.35; body.add(crack2);
  const belly = mesh(new THREE.SphereGeometry(0.46, 8, 6), stone, 0, -0.23, 0.02); belly.scale.set(1, .8, .9); body.add(belly);
  // shoulder rocks
  for (const s of [-1, 1]) {
    const sh = mesh(new THREE.DodecahedronGeometry(0.32, 0), armor, s * 0.66, 0.52, 0);
    sh.scale.set(1.15, .9, 1); body.add(sh);
    for (let i = 0; i < 2; i++) {
      const sp = mesh(new THREE.ConeGeometry(0.06, 0.3, 4), armor, s * (0.72 + i * 0.06), 0.72, -0.04 + i * 0.12);
      sp.rotation.z = -s * 0.4; body.add(sp);
    }
  }
  // head
  const head = new THREE.Group(); head.position.set(0, 0.82, 0.1); body.add(head);
  head.add(mesh(new THREE.BoxGeometry(0.38, 0.32, 0.36), stone, 0, 0, 0));
  const visor = mesh(new THREE.BoxGeometry(0.3, 0.08, 0.03), glow, 0, 0.01, 0.18); head.add(visor);
  for (const s of [-1, 1]) head.add(mesh(new THREE.SphereGeometry(0.026, 5, 4), eye, s * 0.08, 0.02, 0.2));
  // arms
  const armL = new THREE.Group(), armR = new THREE.Group();
  armL.position.set(-0.72, 0.5, 0); armR.position.set(0.72, 0.5, 0); body.add(armL, armR);
  for (const [arm, s] of [[armL, -1], [armR, 1]]) {
    arm.add(mesh(new THREE.CapsuleGeometry(0.14, 0.5, 4, 6), stone, 0, -0.3, 0));
    const fore = new THREE.Group(); fore.position.y = -0.6; arm.add(fore);
    const fist = mesh(new THREE.DodecahedronGeometry(0.24, 0), armor, 0, -0.2, 0.04); fist.scale.set(1, 1.15, 1); fore.add(fist);
    const ring = mesh(new THREE.TorusGeometry(0.17, 0.02, 4, 10), glow, 0, -0.04, 0); ring.rotation.x = Math.PI / 2; fore.add(ring);
    arm.userData.fore = fore;
  }
  const aura = makeAuraPlane(0x8a4aff, 2.6, 0.34); aura.position.y = 0.035; root.add(aura);
  root.add(makeBlobShadow(1.8, 0.42));
  const mats = collectMaterials(root);
  return { root, rig, parts: { armL, armR, legL, legR, head, body, aura }, mats, baseEmissive: mats.map(m => m.emissiveIntensity || 0) };
}

/* ============================ BOSS ============================ */
export function buildBoss() {
  const root = new THREE.Group();
  const rig = new THREE.Group(); root.add(rig);
  const black = std({ color: 0x1d1b2c, roughness: .4, metalness: .8, emissive: 0x220b2e, emissiveIntensity: .8 });
  const steel = std({ color: 0x474858, roughness: .3, metalness: .9, emissive: 0x2a1238, emissiveIntensity: .7 });
  const gold = std({ color: 0x8d6a33, roughness: .35, metalness: .95, emissive: 0x6c3a10, emissiveIntensity: .6 });
  const rune = std({ color: 0x3c1a68, emissive: 0xb45cff, emissiveIntensity: 2.4, roughness: .4 });
  const fire = basic({ color: 0xb56bff, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false });
  const eye = basic({ color: 0xff2f4d });

  // legs
  const legL = new THREE.Group(), legR = new THREE.Group();
  legL.position.set(-0.33, 1.35, 0); legR.position.set(0.33, 1.35, 0); rig.add(legL, legR);
  for (const leg of [legL, legR]) {
    leg.add(mesh(new THREE.CapsuleGeometry(0.17, 0.62, 4, 7), black, 0, -0.43, 0));
    const knee = mesh(new THREE.ConeGeometry(0.16, 0.26, 4), steel, 0, -0.6, 0.15); knee.rotation.x = 0.7; leg.add(knee);
    leg.add(mesh(new THREE.BoxGeometry(0.33, 0.22, 0.55), steel, 0, -0.97, 0.08));
    leg.add(mesh(new THREE.BoxGeometry(0.34, 0.03, 0.56), rune, 0, -0.88, 0.08));
  }
  // torso
  const body = new THREE.Group(); body.position.y = 1.98; rig.add(body);
  body.add(mesh(new THREE.CapsuleGeometry(0.45, 0.5, 4, 9), black, 0, 0, 0));
  const chest = mesh(new THREE.BoxGeometry(0.92, 0.8, 0.55), steel, 0, 0.12, 0.06);
  body.add(chest);
  const chestRune = mesh(new THREE.BoxGeometry(0.1, 0.56, 0.04), rune, 0, 0.14, 0.35); body.add(chestRune);
  const belt = mesh(new THREE.BoxGeometry(0.78, 0.12, 0.5), gold, 0, -0.3, 0.02); body.add(belt);
  // pauldrons + spikes
  for (const s of [-1, 1]) {
    const p = mesh(new THREE.SphereGeometry(0.3, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.6), steel, s * 0.56, 0.45, 0);
    p.scale.set(1.15, 1, 1.05); body.add(p);
    for (let i = 0; i < 2; i++) {
      const sp = mesh(new THREE.ConeGeometry(0.055, 0.34 + i * 0.1, 4), gold, s * (0.62 + i * 0.04), 0.7, -0.1 + i * 0.18);
      sp.rotation.z = -s * 0.5; sp.rotation.x = -0.2; body.add(sp);
    }
    const trim = mesh(new THREE.TorusGeometry(0.24, 0.018, 4, 16), rune, s * 0.56, 0.36, 0);
    trim.rotation.x = Math.PI / 2; body.add(trim);
  }
  // neck + helmet
  const head = new THREE.Group(); head.position.set(0, 0.82, 0.03); body.add(head);
  head.add(mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.16, 8), black, 0, -0.04, 0));
  const helm = mesh(new THREE.SphereGeometry(0.235, 9, 7), steel, 0, 0.18, 0);
  helm.scale.set(1, 1.15, 1); head.add(helm);
  const visor = mesh(new THREE.BoxGeometry(0.38, 0.075, 0.1), black, 0, 0.16, 0.2); head.add(visor);
  for (const s of [-1, 1]) {
    head.add(mesh(new THREE.BoxGeometry(0.06, 0.02, 0.02), eye, s * 0.085, 0.17, 0.256));
    const horn = mesh(new THREE.ConeGeometry(0.07, 0.6, 5), black, s * 0.2, 0.4, -0.02);
    horn.rotation.z = -s * 0.5; horn.rotation.x = -0.25; head.add(horn);
    const hornTip = mesh(new THREE.ConeGeometry(0.028, 0.25, 4), gold, s * 0.06, 0.68, -0.1);
    hornTip.rotation.z = -s * 0.2; head.add(hornTip);
  }
  // cape
  const capeMat = new THREE.MeshStandardMaterial({ color: 0x140617, roughness: .92, side: THREE.DoubleSide, emissive: 0x3d0a30, emissiveIntensity: .8 });
  const cape = mesh(new THREE.PlaneGeometry(1.05, 1.85, 4, 6), capeMat, 0, 1.55, -0.32);
  cape.rotation.x = 0.16; rig.add(cape);
  // arms
  const armL = new THREE.Group(), armR = new THREE.Group();
  armL.position.set(-0.6, 2.38, 0); armR.position.set(0.6, 2.38, 0); rig.add(armL, armR);
  for (const [arm, s] of [[armL, -1], [armR, 1]]) {
    arm.add(mesh(new THREE.CapsuleGeometry(0.1, 0.4, 4, 7), black, 0, -0.28, 0));
    const fore = new THREE.Group(); fore.position.y = -0.56; arm.add(fore);
    fore.add(mesh(new THREE.CapsuleGeometry(0.09, 0.38, 4, 7), steel, 0, -0.2, 0));
    const gauntlet = mesh(new THREE.BoxGeometry(0.2, 0.24, 0.2), steel, 0, -0.43, 0); fore.add(gauntlet);
    fore.add(mesh(new THREE.BoxGeometry(0.21, 0.035, 0.21), rune, 0, -0.32, 0));
    arm.userData.fore = fore;
  }
  // greatsword
  const sword = new THREE.Group(); sword.position.set(0, -0.45, 0.02);
  const bladeMat = std({ color: 0x2b2438, roughness: .25, metalness: .95, emissive: 0x4b1a72, emissiveIntensity: .9 });
  const blade = mesh(new THREE.BoxGeometry(0.17, 2.3, 0.06), bladeMat, 0, 1.35, 0); sword.add(blade);
  const edge = mesh(new THREE.BoxGeometry(0.035, 2.35, 0.075), rune, 0.1, 1.35, 0); sword.add(edge);
  const tip = mesh(new THREE.ConeGeometry(0.12, 0.4, 4), bladeMat, 0, 2.7, 0); sword.add(tip);
  sword.add(mesh(new THREE.BoxGeometry(0.55, 0.06, 0.12), gold, 0, 0.18, 0));
  sword.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.42, 6), black, 0, 0.02, 0));
  const flame = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 2.4), new THREE.MeshBasicMaterial({ map: glowTexture(), color: 0xa657ff, transparent: true, opacity: .6, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  flame.position.set(0, 1.5, 0.06); sword.add(flame);
  armR.userData.fore.add(sword);
  sword.rotation.z = 0.08;

  const aura = makeAuraPlane(0x9a3cff, 4.2, 0.46); aura.position.y = 0.05; root.add(aura);
  const fireGlow = makeGlowSprite(0x9a3cff, 4.4, 0.32); fireGlow.position.set(0, 1.6, 0); root.add(fireGlow);
  const light = new THREE.PointLight(0xb05cff, 130, 16, 2); light.position.set(0, 2.2, 0.5); root.add(light);
  root.add(makeBlobShadow(2.6, 0.5));
  root.scale.setScalar(1.12);
  const mats = collectMaterials(root);
  return { root, rig, parts: { armL, armR, legL, legR, head, body, cape, sword, aura, fireGlow, light, flame }, mats, baseEmissive: mats.map(m => m.emissiveIntensity || 0) };
}

/* ============================ SHADOW SOLDIER ============================ */
export function buildShadowSoldier() {
  const root = new THREE.Group();
  const rig = new THREE.Group(); root.add(rig);
  const smoke = new THREE.MeshStandardMaterial({ color: 0x1b2440, roughness: .85, metalness: .3, emissive: 0x2a4cff, emissiveIntensity: 1.1, transparent: true, opacity: .92 });
  const armor = std({ color: 0x121a30, roughness: .45, metalness: .6, emissive: 0x1d5cff, emissiveIntensity: .8 });
  const glow = std({ color: 0x2150a8, emissive: 0x4fd8ff, emissiveIntensity: 2.2, roughness: .4 });
  const eye = basic({ color: 0x9df2ff });
  // wisp tail instead of legs
  const tail = mesh(new THREE.ConeGeometry(0.3, 0.95, 6), new THREE.MeshStandardMaterial({ color: 0x0a0a18, transparent: true, opacity: .55, roughness: 1, emissive: 0x1a2a88, emissiveIntensity: .7 }), 0, 0.52, 0);
  tail.rotation.x = Math.PI; rig.add(tail);
  const torso = mesh(new THREE.CapsuleGeometry(0.24, 0.36, 4, 8), smoke, 0, 1.18, 0); rig.add(torso);
  const plate = mesh(new THREE.BoxGeometry(0.4, 0.32, 0.26), armor, 0, 1.24, 0.06); rig.add(plate);
  rig.add(mesh(new THREE.BoxGeometry(0.07, 0.26, 0.03), glow, 0, 1.24, 0.2));
  // hood/head
  const head = new THREE.Group(); head.position.set(0, 1.55, 0.02); rig.add(head);
  const hood = mesh(new THREE.ConeGeometry(0.24, 0.42, 7), smoke, 0, 0.1, -0.01); head.add(hood);
  head.add(mesh(new THREE.SphereGeometry(0.14, 7, 6), std({ color: 0x05050b, roughness: 1 }), 0, 0.02, 0.03));
  head.add(mesh(new THREE.BoxGeometry(0.04, 0.015, 0.01), eye, -0.05, 0.03, 0.15));
  head.add(mesh(new THREE.BoxGeometry(0.04, 0.015, 0.01), eye, 0.05, 0.03, 0.15));
  // shoulders
  for (const s of [-1, 1]) {
    const p = mesh(new THREE.SphereGeometry(0.13, 6, 5, 0, Math.PI * 2, 0, Math.PI * 0.6), armor, s * 0.31, 1.38, 0);
    p.scale.set(1.1, .8, 1); rig.add(p);
  }
  // arms with claws
  const armL = new THREE.Group(), armR = new THREE.Group();
  armL.position.set(-0.33, 1.36, 0); armR.position.set(0.33, 1.36, 0); rig.add(armL, armR);
  for (const [arm, s] of [[armL, -1], [armR, 1]]) {
    arm.rotation.z = s * 0.18;
    arm.add(mesh(new THREE.CapsuleGeometry(0.06, 0.32, 4, 6), smoke, 0, -0.2, 0));
    const fore = new THREE.Group(); fore.position.y = -0.38; arm.add(fore);
    fore.add(mesh(new THREE.CapsuleGeometry(0.055, 0.3, 4, 6), smoke, 0, -0.16, 0));
    for (let i = 0; i < 3; i++) {
      const claw = mesh(new THREE.ConeGeometry(0.015, 0.17, 4), glow, (i - 1) * 0.045, -0.36, 0.02);
      claw.rotation.z = (i - 1) * 0.15; fore.add(claw);
    }
    arm.userData.fore = fore;
  }
  const aura = makeAuraPlane(0x4a8cff, 1.6, 0.38); aura.position.y = 0.03; root.add(aura);
  const glowSprite = makeGlowSprite(0x4f9dff, 1.3, 0.3); glowSprite.position.y = 1.1; root.add(glowSprite);
  root.add(makeBlobShadow(1.0, 0.3));
  const mats = collectMaterials(root);
  return { root, rig, parts: { armL, armR, head, torso, tail, aura, glowSprite }, mats, baseEmissive: mats.map(m => m.emissiveIntensity || 0) };
}

/* ============================ ENVIRONMENT PROPS ============================ */
export function buildCrystal(color = 0x4fd2ff, scale = 1) {
  const g = new THREE.Group();
  const mat = std({ color: 0x14304a, emissive: color, emissiveIntensity: 2.6, roughness: .2, metalness: .3, transparent: true, opacity: .95 });
  for (let i = 0; i < 5; i++) {
    const h = 0.7 + Math.random() * 1.1;
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.13 + Math.random() * 0.12, h, 5), mat);
    c.position.set((Math.random() - .5) * 0.55, h / 2, (Math.random() - .5) * 0.55);
    c.rotation.z = (Math.random() - .5) * 0.45; c.rotation.x = (Math.random() - .5) * 0.3;
    g.add(c);
  }
  const glow = makeGlowSprite(color, 2.4, 0.4); glow.position.y = 0.7; g.add(glow);
  g.scale.setScalar(scale);
  return g;
}

export function buildPillar(height = 12) {
  const g = new THREE.Group();
  const mat = std({ color: 0x273244, roughness: .8, metalness: .3, emissive: 0x142238, emissiveIntensity: .6 });
  const trim = std({ color: 0x1b4260, emissive: 0x64d2ff, emissiveIntensity: 2.4, roughness: .5 });
  const base = mesh(new THREE.CylinderGeometry(1.3, 1.6, 1.2, 6), mat, 0, 0.6, 0); g.add(base);
  const shaft = mesh(new THREE.CylinderGeometry(0.9, 1.1, height, 6), mat, 0, height / 2 + 1, 0); g.add(shaft);
  for (let i = 0; i < 3; i++) {
    const band = mesh(new THREE.CylinderGeometry(1.02, 1.02, 0.1, 6), trim, 0, 2.4 + i * 3.1, 0);
    g.add(band);
  }
  const cap = mesh(new THREE.CylinderGeometry(1.35, 1.0, 0.8, 6), mat, 0, height + 1.4, 0); g.add(cap);
  const rune = mesh(new THREE.PlaneGeometry(0.7, 2.2), basic({ map: glowTexture(), color: 0x59c7ff, transparent: true, opacity: .3, blending: THREE.AdditiveBlending, depthWrite: false }), 0, height * 0.52, 0.94);
  g.add(rune);
  return g;
}
