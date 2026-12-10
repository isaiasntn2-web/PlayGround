import * as THREE from '../vendor/three.module.js';
import { World } from './world.js';
import { FX, Player, Enemy, Boss, ShadowAlly, ShadowWave, SoulOrb, HealOrb } from './entities.js';
import { AudioEngine } from './audio.js';
import { UI } from './ui.js';

const $ = id => document.getElementById(id);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ZERO = { x: 0, z: 0 };

/* ============================== BOOT ============================== */
const canvas = $('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.22;
const isMobile = matchMedia('(pointer: coarse)').matches || innerWidth < 900;
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, isMobile ? 1.5 : 1.75));
renderer.setSize(innerWidth, innerHeight, false);

const world = new World(renderer);
const scene = world.scene;
const fx = new FX(scene);
const audio = new AudioEngine();
const ui = new UI();
const player = new Player(scene, fx, audio);

const WAVES = [
  { title: 'SOMBRAS MENORES', plan: [['ghoul', 4]], sub: 'As primeiras criaturas despertam.' },
  { title: 'CAÇADA SELVAGEM', plan: [['ghoul', 3], ['shade', 3]], sub: 'A matilha sente o seu cheiro.' },
  { title: 'GUARDIÃO DE PEDRA', plan: [['shade', 4], ['brute', 1]], sub: 'Algo pesado caminha entre as cinzas.' },
  { title: 'A ÚLTIMA PORTA', plan: [['ghoul', 3], ['brute', 2], ['shade', 2]], sub: 'O Portão se prepara para o seu mestre.' },
  { title: 'VESPER', plan: 'boss', sub: 'O Cavaleiro das Cinzas aguarda.' }
];

const game = {
  state: 'menu',
  world, fx, audio, ui, player, scene,
  enemies: [], allies: [], projectiles: [], pickups: [],
  boss: null, bossFight: false,
  waveIndex: 0, waveCount: WAVES.length, wavePhase: 'idle', nextWave: -1, waveTimer: 0,
  elapsed: 0, time: 0, hitStop: 0,
  cinematicT: 0, stateTimer: 0,
  hintSoul: false, hintedSkill: false,
  shake(amount, duration) { world.addShake(amount, duration); },
  targets() {
    const t = this.enemies.filter(e => e.alive);
    if (this.boss?.alive) t.push(this.boss);
    return t;
  },
  spawnEnemyAt(type, pos) {
    const e = new Enemy(scene, type, pos, this);
    this.enemies.push(e);
    fx.ring(pos, 0x9a5cff, .4, 2.6, .55, .06, .7);
    fx.spark(V(pos.x, .4, pos.z), 0x9a5cff, 10, 3, .2);
    audio.portal();
    return e;
  },
  damagePlayer(amount, source) {
    if (this.state === 'ended') return;
    if (this.player.suffer(amount, this, source)) {
      ui.hurtFlash();
      world.addShake(.6, .28);
      fx.spark(V(player.pos.x, 1.2, player.pos.z), 0xff5c7a, 9, 4.5, .2);
    }
  },
  onPlayerHurt() {},
  onPlayerDeath() {
    game.state = 'dead';
    game.cinematicT = 0;
    game.hitStop = 0;
    audio.death();
    ui.flash('rgba(255,20,55,.75)', 1);
    ui.toast('red', 'VOCÊ MORREU', 'O Sistema aguarda... A sombra não pode desaparecer assim.', 3000);
    world.addShake(1.2, .7);
    fx.dissolve(V(player.pos.x, 1, player.pos.z), 0xff3355, 26, 1.2);
  },
  onEnemyKilled(e) {
    if (this.state !== 'playing') return;
    this.player.stats.kills++;
    this.player.addXp(e.cfg.xp, this);
    this.pickups.push(new SoulOrb(scene, e.pos, fx, audio, e.cfg.souls));
    if (Math.random() < .22) this.pickups.push(new HealOrb(scene, V(e.pos.x, .3, e.pos.z), fx, audio));
    if (!this.hintSoul) {
      this.hintSoul = true;
      setTimeout(() => ui.hint('ALMAS COLETADAS · TOQUE EM <b>ERGAM-SE</b> / <b>E</b> PARA COMANDAR AS SOMBRAS'), 900);
    }
  },
  onBossKilled(b) {
    if (this.state !== 'playing') return;
    this.player.stats.kills++;
    this.player.addXp(480, this);
    this.state = 'victory';
    this.cinematicT = 0;
    world.setBossMode(false);
    world.yaw += .12;
    audio.victory();
    ui.banner('gold', 'O PORTÃO SE FECHA', 'VESPER ABATIDO', 'O MONARCA DAS SOMBRAS DESPERTOU');
    ui.toast('gold', 'CAÇADA CONCLUÍDA', 'Vesper, o Cavaleiro das Cinzas, caiu. O Portão está selado.', 5000);
    for (let i = 0; i < 3; i++) {
      this.pickups.push(new SoulOrb(scene, V(b.pos.x + (i - 1) * .8, .5, b.pos.z), fx, audio, 1));
    }
    for (const e of this.enemies) {
      if (!e.alive) continue;
      e.alive = false; e.state = 'dead'; e.deadT = 0;
      if (e.model.parts.aura) e.model.parts.aura.visible = false;
      fx.dissolve(V(e.pos.x, .9, e.pos.z), 0x9a5cff, 12, .9);
    }
    world.addShake(1.1, .8);
    setTimeout(() => ui.hideBoss(), 1600);
  },
  raiseShadows(n) {
    const base = player.yaw;
    for (let i = 0; i < n; i++) {
      const a = base + (i - (n - 1) / 2) * .9 + Math.PI * .5;
      const pos = V(player.pos.x + Math.sin(a) * 1.8, 0, player.pos.z + Math.cos(a) * 1.8);
      const ally = new ShadowAlly(scene, pos, this);
      this.allies.push(ally);
      fx.ring(pos, 0x4f9dff, .5, 3, .6, .06, .9);
      fx.spark(V(pos.x, .7, pos.z), 0x4f9dff, 16, 4, .2);
    }
    ui.banner('violet', 'SISTEMA', 'ERGAM-SE', `${n} SOMBRA${n > 1 ? 'S' : ''} OBEDECE${n > 1 ? 'M' : ''} AO MONARCA`);
    ui.toast('violet', 'COMANDO DE SOMBRA', `Você ergueu ${n} soldado${n > 1 ? 's' : ''} das sombras. Eles lutarão por 34 segundos.`, 3200);
  },
  spawnWave(start, yaw) {
    this.projectiles.push(new ShadowWave(scene, fx, start, yaw));
  },
  playerStrike(p, combo, spread) {
    const yaw = p.yaw;
    const dir = V(Math.sin(yaw), 0, Math.cos(yaw));
    const range = 2.55 + (combo === 2 ? .35 : 0);
    const cosLimit = Math.cos(1.12);
    let hitAny = false;
    const list = this.targets();
    for (const e of list) {
      const dx = e.pos.x - p.pos.x, dz = e.pos.z - p.pos.z;
      const d = Math.hypot(dx, dz);
      if (d > range + (e.radius || 0)) continue;
      const dot = d > .01 ? (dx * dir.x + dz * dir.z) / d : 1;
      if (dot < cosLimit) continue;
      const crit = Math.random() < .16;
      const base = p.damage * (combo === 2 ? 1.55 : combo === 1 ? 1.28 : 1);
      e.takeDamage(base * (crit ? 1.7 : 1), p.pos, this, { crit, color: 0x9fe6ff });
      hitAny = true;
    }
    const hitPoint = V(p.pos.x + dir.x * 1.55, .4, p.pos.z + dir.z * 1.55);
    fx.slash(hitPoint, yaw, combo === 2 ? 0xd8c8ff : 0xaeeaff, combo === 2 ? 1.35 : 1.0, .25);
    if (combo === 2) {
      fx.ring(V(p.pos.x, 0, p.pos.z), 0x9fdcff, .5, 3.2, .35, .07, .65);
      world.addShake(.32, .22);
      this.hitStop = .045;
    } else if (hitAny) {
      world.addShake(.18, .14);
      this.hitStop = .028;
    }
    if (hitAny) {
      const f = $('damageFlash');
      if (f) { f.style.background = 'radial-gradient(circle at 50% 50%, transparent 50%, rgba(90,200,255,.22) 100%)'; f.classList.add('on'); setTimeout(() => f.classList.remove('on'), 70); }
    }
  }
};

/* ============================== INPUT ============================== */
class InputController {
  constructor() {
    this.keys = new Set();
    this.jx = 0; this.jy = 0;
    this.joyId = null;
    this.attackHeld = false;
    this.drag = null;
    this.bind();
  }
  bind() {
    window.addEventListener('keydown', e => this.onKey(e, true));
    window.addEventListener('keyup', e => this.onKey(e, false));
    window.addEventListener('blur', () => {
      this.keys.clear();
      this.jx = this.jy = 0;
      this.attackHeld = false;
      if (game.state === 'playing') togglePause(true);
    });

    const canvasEl = $('scene');
    canvasEl.addEventListener('pointerdown', e => this.pointerDown(e));
    canvasEl.addEventListener('pointermove', e => this.pointerMove(e));
    canvasEl.addEventListener('pointerup', e => this.pointerUp(e));
    canvasEl.addEventListener('pointercancel', e => this.pointerUp(e));
    canvasEl.addEventListener('wheel', e => {
      e.preventDefault();
      world.dist = clamp(world.dist + Math.sign(e.deltaY) * .7, 5.8, 13);
    }, { passive: false });
    window.addEventListener('contextmenu', e => e.preventDefault());
    document.addEventListener('gesturestart', e => e.preventDefault());

    // joystick
    const joy = $('joystick');
    joy.addEventListener('pointerdown', e => {
      e.preventDefault(); e.stopPropagation();
      this.joyId = e.pointerId;
      joy.setPointerCapture?.(e.pointerId);
      this.updateJoy(e);
    });
    joy.addEventListener('pointermove', e => {
      if (e.pointerId !== this.joyId) return;
      e.preventDefault();
      this.updateJoy(e);
    });
    const endJoy = e => {
      if (e.pointerId !== this.joyId) return;
      this.joyId = null; this.jx = 0; this.jy = 0;
      $('stick').style.transform = 'translate(0px,0px)';
    };
    joy.addEventListener('pointerup', endJoy);
    joy.addEventListener('pointercancel', endJoy);

    this.bindAction($('btnAttack'), () => {
      this.attackHeld = true;
      if (game.state === 'playing') player.tryAttack(game);
    }, () => { this.attackHeld = false; });
    this.bindAction($('btnSkill'), () => { if (game.state === 'playing') player.trySkill(game); });
    this.bindAction($('btnDash'), () => { if (game.state === 'playing') player.tryDash(game, this.moveVector()); });
    this.bindAction($('btnArise'), () => { if (game.state === 'playing') player.tryArise(game); });
  }

  bindAction(el, down, up) {
    if (!el) return;
    el.addEventListener('pointerdown', e => {
      e.preventDefault(); e.stopPropagation();
      audio.init();
      el.classList.add('pressed');
      el.setPointerCapture?.(e.pointerId);
      down?.();
    });
    const release = e => {
      el.classList.remove('pressed');
      up?.();
    };
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
    el.addEventListener('pointerleave', e => { if (e.buttons === 0) release(e); });
  }

  updateJoy(e) {
    const rect = $('joystick').getBoundingClientRect();
    let dx = e.clientX - (rect.left + rect.width / 2);
    let dy = e.clientY - (rect.top + rect.height / 2);
    const max = rect.width * .33;
    const len = Math.hypot(dx, dy);
    if (len > max) { dx = dx / len * max; dy = dy / len * max; }
    this.jx = dx / max;
    this.jy = -dy / max;
    $('stick').style.transform = `translate(${dx}px,${dy}px)`;
  }

  onKey(e, down) {
    const code = e.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) e.preventDefault();
    if (down) {
      this.keys.add(code);
      if (e.repeat) return;
      audio.init();
      if (game.state === 'playing') {
        if (code === 'KeyJ' || code === 'KeyF') { this.attackHeld = true; }
        else if (code === 'KeyK' || code === 'KeyQ') player.trySkill(game);
        else if (code === 'KeyE') player.tryArise(game);
        else if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'Space') player.tryDash(game, this.moveVector());
        else if (code === 'Escape' || code === 'KeyP') togglePause(true);
      } else if (game.state === 'paused') {
        if (code === 'Escape' || code === 'KeyP') togglePause(false);
      } else if (game.state === 'menu') {
        if (code === 'Enter') startGame();
      } else if (game.state === 'ended') {
        if (code === 'Enter') startGame();
      }
    } else {
      this.keys.delete(code);
      if (code === 'KeyJ' || code === 'KeyF') this.attackHeld = false;
    }
  }

  moveVector() {
    const k = this.keys;
    let ax = 0, az = 0;
    if (k.has('KeyW') || k.has('ArrowUp')) az += 1;
    if (k.has('KeyS') || k.has('ArrowDown')) az -= 1;
    if (k.has('KeyD') || k.has('ArrowRight')) ax += 1;
    if (k.has('KeyA') || k.has('ArrowLeft')) ax -= 1;
    ax += this.jx; az += this.jy;
    const len = Math.hypot(ax, az);
    if (len > 1) { ax /= len; az /= len; }
    const yaw = world.yaw;
    const fx = Math.sin(yaw), fz = Math.cos(yaw);
    const rx = -Math.cos(yaw), rz = Math.sin(yaw);
    return { x: fx * az + rx * ax, z: fz * az + rz * ax };
  }

  pointerDown(e) {
    if (e.button === 2 || e.button === 0 || e.pointerType === 'touch') {
      this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false, button: e.button };
      $('scene').setPointerCapture?.(e.pointerId);
    }
  }
  pointerMove(e) {
    if (!this.drag || e.pointerId !== this.drag.id) return;
    const dx = e.clientX - this.drag.x;
    const dy = e.clientY - this.drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 5) this.drag.moved = true;
    if (this.drag.moved && game.state === 'playing') {
      world.yaw += dx * .006;
      world.pitch = clamp(world.pitch + dy * .004, .02, .82);
    }
    this.drag.x = e.clientX; this.drag.y = e.clientY;
  }
  pointerUp(e) {
    if (!this.drag || e.pointerId !== this.drag.id) return;
    const wasClick = !this.drag.moved;
    this.drag = null;
    if (wasClick && game.state === 'playing' && (e.button === 0 || e.pointerType === 'touch')) {
      player.tryAttack(game);
    }
  }
}
const input = new InputController();

/* ============================== FLOW ============================== */
function scheduleWave(index, delay) {
  game.nextWave = index;
  game.waveTimer = delay;
}

function startWave(index) {
  game.waveIndex = index;
  game.wavePhase = 'fight';
  if (index >= 4) { spawnBossWave(); return; }
  const wave = WAVES[index];
  let total = 0;
  wave.plan.forEach(([, n]) => total += n);
  const baseA = Math.random() * Math.PI * 2;
  let k = 0;
  for (const [type, count] of wave.plan) {
    for (let i = 0; i < count; i++) {
      const a = baseA + (k / total) * Math.PI * 2 + (Math.random() - .5) * .5;
      let r = 11.5 + Math.random() * 4;
      let pos = V(Math.sin(a) * r, 0, Math.cos(a) * r);
      if (pos.distanceTo(player.pos) < 5) { pos = V(-pos.x, 0, -pos.z); }
      game.spawnEnemyAt(type, pos);
      k++;
    }
  }
  ui.banner('blue', `ONDA ${index + 1} / ${game.waveCount}`, wave.title, wave.sub);
  audio.wave();
  if (index === 0) {
    ui.toast('blue', 'MISSÃO PRINCIPAL', 'Sobreviva às ondas e derrote Vesper. Ataque, esquive e erga as sombras dos caídos.', 5000);
  } else if (index === 3) {
    ui.toast('red', 'PORTA DO TRONO', 'A última onda guarda a entrada. Prepare-se: Vesper sente sua presença.', 4200);
  }
}

function spawnBossWave() {
  game.bossFight = true;
  game.wavePhase = 'boss';
  game.waveIndex = 4;
  game.boss = new Boss(scene, V(0, 0, -11.5), game);
  ui.showBoss(game.boss);
  ui.banner('red', 'AMEAÇA DE RANK S', 'VESPER', 'O CAVALEIRO DAS CINZAS');
  ui.toast('red', 'AMEAÇA DETECTADA', 'Vesper desperta. Observe os círculos vermelhos: eles marcam o próximo golpe.', 5200);
  world.setBossMode(true);
  world.addShake(.8, .6);
  audio.bossRoar();
  world.yaw = Math.PI;
}

function updateWaves(dt) {
  if (game.nextWave >= 0) {
    game.waveTimer -= dt;
    if (game.waveTimer <= 0) {
      const idx = game.nextWave;
      game.nextWave = -1;
      startWave(idx);
    }
    return;
  }
  if (game.bossFight || game.wavePhase !== 'fight') return;
  const anyAlive = game.enemies.some(e => e.alive);
  if (anyAlive) return;
  game.wavePhase = 'cleared';
  player.heal(24, game);
  const lastMobWave = game.waveIndex >= 3;
  if (lastMobWave) {
    ui.banner('red', 'O PORTÃO SE ABRE', 'ALGO ANTIGO DESPERTA', 'A PORTA DO TRONO NÃO ESTÁ MAIS VAZIA');
    ui.toast('gold', 'ONDA LIMPA', 'As sombras se dispersam... mas o Portão pulsa. Algo muito maior se aproxima.', 4200);
    world.addShake(.6, .5);
    audio.portal();
    scheduleWave(4, 3.4);
  } else {
    ui.banner('blue', 'ONDA LIMPA', 'SOMBRAS DISPERSAS', 'A MASMORRA RESPIRA');
    ui.toast('blue', 'ONDA LIMPA', `Vida restaurada. Nível ${player.level}. Preparando a próxima onda...`, 2800);
    audio.wave();
    scheduleWave(game.waveIndex + 1, 3.0);
  }
}

function resetArena() {
  for (const e of game.enemies) { e.alive = false; e.state = 'dead'; disposeEntity(e.group); }
  game.enemies.length = 0;
  for (const a of game.allies) { a.alive = false; disposeEntity(a.group); }
  game.allies.length = 0;
  for (const p of game.projectiles) p.destroy?.(game);
  game.projectiles.length = 0;
  for (const p of game.pickups) p.dispose?.();
  game.pickups.length = 0;
  if (game.boss) { disposeEntity(game.boss.group); game.boss = null; }
  fx.clear();
}

function disposeEntity(obj) {
  if (!obj) return;
  obj.traverse?.(o => {
    if (o.geometry) o.geometry.dispose?.();
    if (o.material) {
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of mats) m.dispose?.();
    }
  });
  if (obj.parent) obj.parent.remove(obj);
}

function startGame() {
  audio.init(); audio.resume();
  audio.startAmbient();
  input.attackHeld = false;
  input.keys.clear();
  input.jx = input.jy = 0;
  resetArena();
  player.reset();
  world.setBossMode(false);
  const portrait = innerHeight > innerWidth;
  world.yaw = Math.PI; world.pitch = portrait ? .27 : .23; world.dist = portrait ? 9.6 : 7.6;
  Object.assign(game, {
    state: 'playing', elapsed: 0, hitStop: 0, cinematicT: 0,
    boss: null, bossFight: false, waveIndex: 0, wavePhase: 'idle', nextWave: -1, waveTimer: 0,
    hintSoul: false, hintedSkill: false
  });
  ui.el.result.classList.add('hidden');
  ui.showPause(false);
  ui.showMenu(false);
  ui.showResultCleanup?.();
  ui.showHUD(true);
  ui.hideBoss();
  scheduleWave(0, 1.5);
  ui.banner('blue', 'SISTEMA', 'PORTÃO ABERTO', 'RANK S · MASMORRA DE VESPER');
  setTimeout(() => {
    if (game.state === 'playing' && game.waveIndex === 0 && game.nextWave === 0) {
      ui.toast('blue', 'JOGADOR REGISTRADO', 'Movimente-se, ataque e colete almas. A caçada começou.', 4000);
    }
  }, 1800);
}

function toMenu() {
  input.attackHeld = false;
  input.keys.clear();
  input.jx = input.jy = 0;
  resetArena();
  audio.stopAmbient();
  world.setBossMode(false);
  player.reset();
  player.pos.set(4.2, 0, 3.4);
  player.yaw = .55; player.aimYaw = .55;
  player.group.rotation.y = .55;
  game.state = 'menu';
  game.bossFight = false;
  game.wavePhase = 'idle'; game.nextWave = -1;
  ui.showMenu(true);
  ui.showPause(false);
  ui.setMuted(audio.muted);
  world.yaw = Math.PI; world.pitch = .26; world.dist = 9.4;
  world.camera.position.set(7, 4, 14);
}

function togglePause(force) {
  if (game.state === 'playing') {
    game.state = 'paused';
    ui.showPause(true);
    input.attackHeld = false;
    input.keys.clear();
    input.jx = input.jy = 0;
  } else if (game.state === 'paused' && force === false) {
    game.state = 'playing';
    ui.showPause(false);
  }
}

ui.on({
  onFirstInput: () => { audio.init(); },
  onClick: () => { audio.init(); audio.ui(); },
  onStart: startGame,
  onRetry: startGame,
  onToMenu: toMenu,
  onResume: () => togglePause(false),
  onPause: () => togglePause(true),
  onMute: () => {
    audio.init();
    audio.setMuted(!audio.muted);
    ui.setMuted(audio.muted);
  }
});

/* ============================== UPDATE ============================== */
let menuFxTimer = 0;

function updatePlaying(dt) {
  game.elapsed += dt;
  game.player.stats.time = game.elapsed;
  if (game.hitStop > 0) {
    game.hitStop = Math.max(0, game.hitStop - dt);
    dt *= .12;
  }
  const move = input.moveVector();
  player.update(dt, game, move, input.attackHeld);

  for (const e of game.enemies) e.update(dt, game);
  if (game.boss) game.boss.update(dt, game);
  for (const a of game.allies) a.update(dt, game);
  for (const p of game.projectiles) p.update(dt, game);
  for (const p of game.pickups) p.update(dt, game);

  // cleanup
  for (let i = game.enemies.length - 1; i >= 0; i--) {
    const e = game.enemies[i];
    if (!e.alive && e.deadT > 1.15) {
      disposeEntity(e.group);
      game.enemies.splice(i, 1);
    }
  }
  for (let i = game.allies.length - 1; i >= 0; i--) {
    if (!game.allies[i].alive) {
      disposeEntity(game.allies[i].group);
      game.allies.splice(i, 1);
    }
  }
  for (let i = game.projectiles.length - 1; i >= 0; i--) {
    if (game.projectiles[i].destroyed) game.projectiles.splice(i, 1);
  }
  for (let i = game.pickups.length - 1; i >= 0; i--) {
    if (game.pickups[i].done) game.pickups.splice(i, 1);
  }

  updateWaves(dt);
  if (!game.hintSoul && player.souls > 0) game.hintSoul = true;
  ui.update(game, dt);
}

function updateCinematic(dt) {
  game.cinematicT += dt;
  const slow = game.state === 'victory' ? .3 : .42;
  const sdt = dt * slow;
  player.update(sdt, game, ZERO, false);
  for (const e of game.enemies) e.update(sdt, game);
  if (game.boss) game.boss.update(sdt, game);
  for (const a of game.allies) a.update(sdt, game);
  fx.update(dt * .7);
  if (game.state === 'victory') {
    world.yaw += dt * .16;
    world.pitch += (0.2 - world.pitch) * dt * .5;
  }
  if (game.state === 'dead' && game.cinematicT > 2.3) {
    game.state = 'ended';
    ui.showResult(false, statsSnapshot());
  } else if (game.state === 'victory' && game.cinematicT > 3.3) {
    game.state = 'ended';
    ui.showResult(true, statsSnapshot());
    ui.hideBoss();
  }
}

function statsSnapshot() {
  return {
    level: player.level,
    kills: player.stats.kills,
    time: game.elapsed,
    damage: Math.round(player.stats.damage)
  };
}

function updateMenu(dt) {
  player.update(dt, game, ZERO, false);
  fx.update(dt);
  menuFxTimer -= dt;
  if (menuFxTimer <= 0) {
    menuFxTimer = .55;
    const p = V(player.pos.x + (Math.random() - .5) * 2.4, .3 + Math.random() * 1.8, player.pos.z + (Math.random() - .5) * 2.4);
    fx.trail(p, Math.random() > .4 ? 0x5c9dff : 0x9a6bff, .8, .9);
  }
  game.time += dt;
}

/* ============================== LOOP ============================== */
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const raw = Math.min(.05, Math.max(.001, (now - last) / 1000));
  last = now;

  if (game.state === 'menu') {
    updateMenu(raw);
    world.update(raw);
    world.menuCamera(game.time);
    renderer.render(scene, world.camera);
    return;
  }
  if (game.state === 'paused') {
    renderer.render(scene, world.camera);
    return;
  }

  if (game.state === 'playing') {
    updatePlaying(raw);
    fx.update(raw);
    world.update(raw);
    world.followCamera(player, raw);
  } else if (game.state === 'dead' || game.state === 'victory') {
    updateCinematic(raw);
    world.update(raw);
    world.followCamera(player, raw);
  } else if (game.state === 'ended') {
    // keep the scene alive behind the result card
    world.update(raw * .4);
    fx.update(raw * .5);
    world.followCamera(player, raw);
  }
  renderer.render(scene, world.camera);
}

window.addEventListener('resize', () => {
  const w = innerWidth, h = innerHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, isMobile ? 1.5 : 1.75));
  renderer.setSize(w, h, false);
  world.resize(w, h);
  if (game.state === 'playing') world.dist = h > w ? 9.6 : 7.6;
});
window.addEventListener('orientationchange', () => setTimeout(() => window.dispatchEvent(new Event('resize')), 250));

/* ============================== START ============================== */
toMenu();
game.time = 0;
requestAnimationFrame(frame);
setTimeout(() => ui.setLoading(true), 650);

// atalho "Jogar" do PWA / inicialização direta do app
if (new URLSearchParams(location.search).get('play') === '1') {
  setTimeout(() => { if (game.state === 'menu') startGame(); }, 900);
}

// pausa automática ao trocar de app/aba evita morte fora de foco
document.addEventListener('visibilitychange', () => {
  if (document.hidden && game.state === 'playing') togglePause(true);
});

// botão físico "voltar" do Android (retorna false para encerrar o app)
window.__androidBack = () => {
  if (game.state === 'playing') { togglePause(true); return true; }
  if (game.state === 'paused') { togglePause(false); return true; }
  if (game.state === 'help') { ui.showHelp(false); return true; }
  return game.state !== 'menu' && game.state !== 'ended';
};

// debug hooks for automated visual checks
window.__game = game;
window.__debug = {
  start() { startGame(); },
  boss() {
    if (game.state === 'menu') startGame();
    game.nextWave = -1;
    resetArena();
    game.waveIndex = 4;
    game.bossFight = true;
    game.wavePhase = 'boss';
    spawnBossWave();
  },
  killAll() {
    for (const e of [...game.enemies]) if (e.alive) e.takeDamage(9999, player.pos, game, {});
    if (game.boss?.alive) game.boss.takeDamage(9999, player.pos, game, {});
  },
  souls(n = 5) { player.souls = n; },
  arise() { player.tryArise(game); },
  win() { if (game.boss?.alive) game.boss.takeDamage(99999, player.pos, game, {}); else game.onBossKilled(game.boss || { pos: player.pos }); },
  stats() {
    return {
      state: game.state, wave: game.waveIndex, phase: game.wavePhase,
      enemies: game.enemies.filter(e => e.alive).length, boss: !!game.boss?.alive,
      player: { hp: player.hp, mp: player.mp, level: player.level, souls: player.souls },
      allies: game.allies.length, elapsed: game.elapsed
    };
  }
};

// PWA install support (also makes the Android wrapper offline-capable)
const isAndroidApp = new URLSearchParams(location.search).get('app') === '1';
if (!isAndroidApp && 'serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
