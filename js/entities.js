import * as THREE from '../vendor/three.module.js';
import { glowTexture, slashTexture, textTexture } from './textures.js';
import {
  buildHunter, buildGhoul, buildShade, buildBrute, buildBoss, buildShadowSoldier,
  makeGlowSprite, makeBlobShadow
} from './models.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const angDiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; };
const easeOut = t => 1 - Math.pow(1 - t, 3);
const easeIn = t => t * t;

/* =====================================================================
   FX — pooled, purely procedural effects
   ===================================================================== */
export class FX {
  constructor(scene) {
    this.scene = scene;
    this.items = [];
  }
  _add(item) {
    this.scene.add(item.mesh || item.obj);
    this.items.push(item);
    if (this.items.length > 420) this._remove(this.items[0]);
  }
  _remove(item) {
    const i = this.items.indexOf(item);
    if (i >= 0) this.items.splice(i, 1);
    const obj = item.mesh || item.obj;
    if (obj?.parent) obj.parent.remove(obj);
    obj?.traverse?.(o => {
      if (o.geometry) o.geometry.dispose?.();
      if (o.material && o.material !== item.sharedMat) {
        if (o.material.map && !o.material.map.userData?.shared) { /* cached texture kept */ }
        o.material.dispose?.();
      }
    });
  }
  spark(pos, color = 0x9ce8ff, count = 7, power = 5, size = 0.22) {
    for (let i = 0; i < count; i++) {
      const m = new THREE.SpriteMaterial({
        map: glowTexture(), color, transparent: true, opacity: 0.95,
        blending: THREE.AdditiveBlending, depthWrite: false
      });
      const s = new THREE.Sprite(m);
      s.position.copy(pos);
      s.scale.setScalar(size * (0.55 + Math.random()));
      const v = V((Math.random() - .5) * power, Math.random() * power * .8 + 1, (Math.random() - .5) * power);
      const life = 0.3 + Math.random() * 0.42;
      this._add({
        mesh: s, life, max: life, update: (dt, k) => {
          s.position.addScaledVector(v, dt);
          v.y -= 13 * dt; v.multiplyScalar(0.97);
          m.opacity = k * 0.95; s.scale.setScalar(size * (0.4 + k * 0.8));
        }
      });
    }
  }
  trail(pos, color = 0x65d5ff, size = 0.7, life = 0.30) {
    const m = new THREE.SpriteMaterial({ map: glowTexture(), color, transparent: true, opacity: .6, blending: THREE.AdditiveBlending, depthWrite: false });
    const s = new THREE.Sprite(m); s.position.copy(pos); s.scale.setScalar(size);
    this._add({ mesh: s, life, max: life, update: (dt, k) => { m.opacity = k * .55; s.scale.setScalar(size * (0.6 + k * .9)); } });
  }
  ring(pos, color = 0x6fd8ff, r0 = 0.3, r1 = 4, life = 0.5, y = 0.05, opacity = .85) {
    const g = new THREE.RingGeometry(0.9, 1, 48);
    const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(g, m);
    mesh.rotation.x = -Math.PI / 2; mesh.position.copy(pos); mesh.position.y = y;
    this._add({ mesh, life, max: life, update: (dt, k) => {
      const r = r0 + (r1 - r0) * (1 - k);
      mesh.scale.setScalar(r);
      m.opacity = opacity * k;
    } });
  }
  shock(pos, color = 0x7fdcff, radius = 5.5) {
    this.ring(pos, color, 0.4, radius, .6, .07, .9);
    this.ring(pos, color, 0.2, radius * .72, .42, .09, .5);
  }
  slash(pos, yaw, color = 0xb9f2ff, scale = 1, life = 0.24) {
    const m = new THREE.SpriteMaterial({ map: slashTexture(), color, transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false });
    const s = new THREE.Sprite(m);
    s.position.copy(pos);
    s.position.y += 1.15;
    s.scale.set(3.9 * scale, 2.25 * scale, 1);
    m.rotation = -yaw + (Math.random() - .5) * .5;
    this._add({ mesh: s, life, max: life, update: (dt, k) => {
      m.opacity = k * .95;
      s.scale.set((3.9 * scale) * (1 + (1 - k) * .35), (2.25 * scale) * (1 + (1 - k) * .2), 1);
    } });
  }
  cone(pos, yaw, radius, arc, duration, color = 0xff3b5c) {
    const g = new THREE.RingGeometry(0.25, radius, 40, 1, -arc / 2, arc);
    const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .2, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(g, m);
    mesh.rotation.x = -Math.PI / 2; mesh.rotation.z = -yaw + Math.PI / 2;
    mesh.position.copy(pos); mesh.position.y = .06;
    let age = 0;
    this._add({ mesh, life: duration + .18, max: duration + .18, update: (dt, k, item) => {
      age += dt;
      const phase = Math.min(1, age / duration);
      m.opacity = (age < duration ? .12 + Math.abs(Math.sin(age * 12)) * .16 : .22 * k);
      mesh.scale.setScalar(0.96 + phase * 0.04);
    } });
  }
  telegraph(pos, radius, duration, color = 0xff3454) {
    const grp = new THREE.Group();
    const fillM = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .09, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const fill = new THREE.Mesh(new THREE.CircleGeometry(radius, 48), fillM);
    fill.rotation.x = -Math.PI / 2; grp.add(fill);
    const ringM = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .75, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(new THREE.RingGeometry(radius * .93, radius, 48), ringM);
    ring.position.y = .002; grp.add(ring);
    const innerM = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const inner = new THREE.Mesh(new THREE.RingGeometry(radius * .45, radius * .48, 40), innerM);
    inner.position.y = .003; grp.add(inner);
    grp.position.copy(pos); grp.position.y = .055;
    let age = 0;
    this._add({ obj: grp, life: duration + .2, max: duration + .2, update: (dt, k) => {
      age += dt;
      const remain = Math.max(0, duration - age);
      const urgent = duration > 0 ? remain / duration : 0;
      fillM.opacity = age > duration ? .1 * k : .06 + (1 - urgent) * .16;
      ringM.opacity = age > duration ? k : .55 + Math.sin(age * 18) * .2;
      innerM.opacity = age > duration ? 0 : .2 + (1 - urgent) * .35;
      ring.scale.setScalar(age > duration ? 1 : 1 - urgent * .1);
    } });
  }
  line(pos, yaw, length, width, duration, color = 0xff3454) {
    const grp = new THREE.Group();
    const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .12, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(width, length), m);
    floor.rotation.x = -Math.PI / 2; floor.position.z = length / 2; grp.add(floor);
    for (const s of [-1, 1]) {
      const em = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending });
      const edge = new THREE.Mesh(new THREE.PlaneGeometry(0.08, length), em);
      edge.rotation.x = -Math.PI / 2; edge.position.set(s * width / 2, .002, length / 2); grp.add(edge);
    }
    grp.position.copy(pos); grp.position.y = .06; grp.rotation.y = yaw;
    let age = 0;
    this._add({ obj: grp, life: duration + .2, max: duration + .2, update: (dt, k) => {
      age += dt;
      const a = age < duration ? .12 + Math.sin(age * 16) * .07 : .12 * k;
      m.opacity = a;
      grp.position.y = .06 + (age < duration ? 0 : -0.02);
    } });
  }
  damage(pos, text, color = '#aee7ff', scale = 1) {
    const tex = textTexture(String(text), color, { size: 72 });
    const m = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 1 });
    const s = new THREE.Sprite(m);
    s.position.copy(pos); s.position.y += 2.0 + Math.random() * .2;
    s.position.x += (Math.random() - .5) * .5; s.position.z += (Math.random() - .5) * .3;
    const base = 1.55 * scale;
    s.scale.set(base, base * 0.31, 1);
    const vy = 1.9 + Math.random() * .6;
    this._add({ mesh: s, life: .85, max: .85, update: (dt, k) => {
      s.position.y += vy * dt; s.position.x += (Math.random() - .5) * .02;
      m.opacity = k; s.scale.setScalar(0.001);
      s.scale.set(base * (0.8 + (1 - k) * .3), base * 0.31 * (0.8 + (1 - k) * .3), 1);
    } });
  }
  dissolve(pos, color = 0x8a6bff, count = 18, radius = .8) {
    for (let i = 0; i < count; i++) {
      const m = new THREE.SpriteMaterial({ map: glowTexture(), color: Math.random() > .4 ? color : 0x7fdcff, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false });
      const s = new THREE.Sprite(m);
      s.position.copy(pos); s.position.x += (Math.random() - .5) * radius; s.position.z += (Math.random() - .5) * radius;
      s.position.y += Math.random() * 1.6;
      s.scale.setScalar(.18 + Math.random() * .32);
      const v = V((Math.random() - .5) * 2, 1 + Math.random() * 2.4, (Math.random() - .5) * 2);
      const life = .6 + Math.random() * .5;
      this._add({ mesh: s, life, max: life, update: (dt, k) => {
        s.position.addScaledVector(v, dt); v.y += 1.2 * dt; v.multiplyScalar(.98);
        m.opacity = k; s.scale.setScalar((.18 + Math.random() * .05) * (0.4 + k));
      } });
    }
  }
  update(dt) {
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      it.life -= dt;
      const k = clamp(it.life / it.max, 0, 1);
      it.update(dt, k, it);
      if (it.life <= 0) this._remove(it);
    }
  }
  clear() {
    while (this.items.length) this._remove(this.items[0]);
  }
}

/* =====================================================================
   PLAYER
   ===================================================================== */
export class Player {
  constructor(scene, fx, audio) {
    this.fx = fx; this.audio = audio;
    this.model = buildHunter();
    this.group = this.model.root;
    this.group.rotation.order = 'YXZ';
    scene.add(this.group);
    this.pos = this.group.position;
    this.radius = 0.42;
    this.speed = 6.4;
    this.reset();
  }

  reset() {
    this.pos.set(0, 0, 7.2);
    this.yaw = Math.PI; this.group.rotation.set(0, this.yaw, 0);
    this.maxHp = 130; this.hp = 130;
    this.maxMp = 100; this.mp = 100;
    this.level = 1; this.xp = 0; this.xpNext = 100;
    this.baseDamage = 20;
    this.souls = 0; this.maxSouls = 9;
    this.alive = true; this.deadT = 0;
    this.attackT = 0; this.attackDur = .35; this.attackCd = 0; this.attackHit = false;
    this.combo = 0; this.sinceAttack = 3;
    this.skillCd = 0; this.ariseCd = 0; this.dashCd = 0;
    this.dashTime = 0; this.dashDir = V(0, 0, -1); this.dashTrailT = 0;
    this.invuln = 0; this.hurtT = 0;
    this.walkPhase = 0; this.bob = 0;
    this.aimYaw = this.yaw;
    this.stats = { kills: 0, damage: 0 };
    this.vel = V();
    this.group.visible = true;
    this.model.rig.rotation.set(0, 0, 0);
    this.model.rig.position.set(0, 0, 0);
    this.updateBar();
  }

  get damage() { return this.baseDamage + (this.level - 1) * 2; }

  updateBar() { }

  face(yaw) { this.aimYaw = yaw; }

  faceNearest(enemies, maxDist = 6.5) {
    let best = null, bestD = maxDist;
    for (const e of enemies) {
      if (!e.alive) continue;
      const d = this.pos.distanceTo(e.pos);
      if (d < bestD) { bestD = d; best = e; }
    }
    if (best) {
      this.aimYaw = Math.atan2(best.pos.x - this.pos.x, best.pos.z - this.pos.z);
      return best;
    }
    return null;
  }

  update(dt, game, move, attackingHeld) {
    const fx = this.fx, audio = this.audio;
    // timers
    this.attackCd = Math.max(0, this.attackCd - dt);
    this.skillCd = Math.max(0, this.skillCd - dt);
    this.ariseCd = Math.max(0, this.ariseCd - dt);
    this.dashCd = Math.max(0, this.dashCd - dt);
    this.invuln = Math.max(0, this.invuln - dt);
    this.hurtT = Math.max(0, this.hurtT - dt);
    this.sinceAttack += dt;

    if (!this.alive) {
      this.deadT += dt;
      this.model.rig.rotation.z = Math.min(1.5, this.deadT * 2.2);
      this.model.rig.position.y = Math.max(-.45, -this.deadT * .35);
      this.model.parts.aura.material.opacity = Math.max(0, .4 - this.deadT * .3);
      return;
    }

    // energy regen
    this.mp = Math.min(this.maxMp, this.mp + dt * 7.5);

    // dash
    if (this.dashTime > 0) {
      this.dashTime -= dt;
      this.pos.addScaledVector(this.dashDir, 16.5 * dt);
      this.dashTrailT -= dt;
      if (this.dashTrailT <= 0) {
        this.dashTrailT = .035;
        fx.trail(V(this.pos.x, 1.0, this.pos.z), 0x49b9ff, 1.5, .32);
        fx.trail(V(this.pos.x, .35, this.pos.z), 0x6a5bff, 1.2, .25);
      }
      this.model.rig.rotation.x = 0.42;
      this.group.rotation.y = this.yaw;
      const dr = Math.hypot(this.pos.x, this.pos.z);
      if (dr > 15.6) { this.pos.x *= 15.6 / dr; this.pos.z *= 15.6 / dr; }
    } else {
      this.model.rig.rotation.x *= .82;
      const ax = move.x, az = move.z;
      const len = Math.hypot(ax, az);
      const moving = len > .08;
      let speed = this.speed;
      if (this.attackT > 0) speed *= .28;
      if (this.attackT > 0) speed *= .7;
      const targetV = V(ax, 0, az).multiplyScalar(moving ? speed : 0);
      this.vel.lerp(targetV, 1 - Math.pow(0.0008, dt));
      this.pos.addScaledVector(this.vel, dt);
      // arena bounds
      const r = Math.hypot(this.pos.x, this.pos.z);
      if (r > 15.4) { this.pos.x *= 15.4 / r; this.pos.z *= 15.4 / r; }
      if (moving) {
        if (this.attackT <= 0) this.aimYaw = Math.atan2(ax, az);
        this.walkPhase += dt * (8.5 + speed * 0.8);
      } else {
        this.walkPhase += dt * 1.2;
      }
      const turn = angDiff(this.aimYaw, this.yaw);
      this.yaw += turn * Math.min(1, dt * 15);
      this.group.rotation.y = this.yaw;
      // start attack if held
      if (attackingHeld && this.attackT <= 0 && this.attackCd <= 0) this.tryAttack(game);
    }

    // attack progression
    if (this.attackT > 0) {
      this.attackT += dt;
      const p = this.attackT / this.attackDur;
      if (!this.attackHit && p >= .42) {
        this.attackHit = true;
        game.playerStrike(this, this.combo, .5);
      }
      if (p >= 1) { this.attackT = 0; this.attackCd = .16; }
    }

    this.animate(dt, move);
    this.updateAura(dt);
  }

  updateAura(dt) {
    const t = performance.now() * .001;
    this.model.parts.aura.material.opacity = .28 + Math.sin(t * 2.2) * .07 + (this.invuln > 0 || this.dashTime > 0 ? .25 : 0);
    this.model.parts.backGlow.material.opacity = .16 + Math.sin(t * 3.1) * .05;
    this.model.parts.light.intensity = 5 + Math.sin(t * 4) * 1.2 + (this.dashTime > 0 ? 6 : 0);
  }

  animate(dt, move) {
    const P = this.model.parts;
    const moving = Math.hypot(move.x, move.z) > .08;
    const sf = moving ? clamp(this.vel.length() / this.speed, 0, 1) : 0;
    const ph = this.walkPhase;
    const breathing = Math.sin(performance.now() * .0016) * .012;

    // legs
    const legSwing = Math.sin(ph) * .78 * sf;
    P.legL.rotation.x = this.dashTime > 0 ? -.9 : legSwing;
    P.legR.rotation.x = this.dashTime > 0 ? .7 : -legSwing;
    P.legL.userData.knee.rotation.x = this.dashTime > 0 ? 1.1 : Math.max(0, -Math.sin(ph)) * .55 * sf;
    P.legR.userData.knee.rotation.x = this.dashTime > 0 ? .4 : Math.max(0, Math.sin(ph)) * .55 * sf;

    // arms base
    const swing = Math.sin(ph) * .5 * sf;
    P.armL.rotation.x = -swing - .12;
    P.armL.rotation.z = -.08;

    let armX = .1 - swing * .5; // right arm holds sword
    let armZ = -.05;
    let bodyTwist = 0, bodyLean = 0;

    if (this.attackT > 0) {
      const p = clamp(this.attackT / this.attackDur, 0, 1);
      const wind = Math.min(1, p / .30);
      const cut = clamp((p - .26) / .42, 0, 1);
      const rec = clamp((p - .68) / .32, 0, 1);
      const c = this.combo;
      if (c === 1) {
        armX = -0.2 - wind * 2.5 + cut * 3.1 - rec * .35;
        armZ = -.1 + wind * .9 - cut * 1.7;
        bodyTwist = (wind * .5 - cut * .85);
      } else if (c === 2) {
        armX = -0.1 - wind * 1.3 + cut * 2.0 - rec * .45;
        armZ = -.1 + wind * .4 - cut * .5;
        bodyTwist = (wind * .3 - cut * .55);
        bodyLean = cut * .14;
      } else {
        armX = -0.1 - wind * 2.2 + cut * 2.9 - rec * .4;
        armZ = -.1 - wind * .5 + cut * .8;
        bodyTwist = (wind * .35 - cut * .6);
      }
      P.armL.rotation.x = -.25 - cut * .8;
      P.armL.rotation.z = .2 + cut * .5;
    }

    P.armR.rotation.x = armX;
    P.armR.rotation.z = armZ;
    P.armR.userData.fore.rotation.x = this.attackT > 0 ? -.15 : -.06;
    P.armL.userData.fore.rotation.x = -.08;

    // body
    this.model.rig.rotation.y = bodyTwist * .55;
    this.model.rig.rotation.x = this.dashTime > 0 ? .42 : bodyLean + (moving ? .045 * Math.sin(ph * 2) : 0);
    this.model.rig.position.y = breathing + (moving ? Math.abs(Math.sin(ph)) * .035 : Math.sin(performance.now() * .0016) * .01);
    P.torso.rotation.x = (moving ? .03 : 0) + (this.attackT > 0 ? -.05 : 0);
    P.head.rotation.y = -bodyTwist * .35;

    // coat tails / cape
    const flow = Math.sin(performance.now() * .0021) * .04;
    P.cape.rotation.x = .16 + sf * .28 + flow + (this.dashTime > 0 ? .5 : 0);
    P.panels.forEach((p, i) => {
      p.rotation.x = .09 + sf * .2 + Math.sin(ph + i) * .03 * sf + (this.dashTime > 0 ? .4 : 0);
    });
    // sword glow
    const blade = P.sword.children.find(c => c.isMesh && c.geometry?.type === 'BoxGeometry' && c.position.y > .5);
    if (blade?.material) blade.material.emissiveIntensity = 2.2 + Math.sin(performance.now() * .006) * .5;
    P.eyeGlow.material.opacity = .4 + Math.sin(performance.now() * .003) * .15;
  }

  tryAttack(game) {
    if (!this.alive || this.attackT > 0 || this.attackCd > 0) return false;
    this.combo = this.sinceAttack > .62 ? 0 : (this.combo + 1) % 3;
    this.sinceAttack = 0;
    this.attackT = .0001;
    this.attackDur = this.combo === 1 ? .42 : .36;
    this.attackHit = false;
    this.faceNearest(game.targets(), 6.5);
    this.audio.slash();
    // motion spark on blade
    this.fx.trail(V(this.pos.x, 1.4, this.pos.z).add(V(Math.sin(this.yaw) * .9, 0, Math.cos(this.yaw) * .9)), 0x7fe4ff, .9, .2);
    return true;
  }

  trySkill(game) {
    if (!this.alive || this.skillCd > 0) return false;
    if (this.mp < 22) { game.ui.flashMP(); game.ui.toast('red', 'ENERGIA INSUFICIENTE', 'O Corte Sombrio requer 22 de mana.', 1800); return false; }
    this.mp -= 22;
    this.skillCd = 2.1;
    this.faceNearest(game.targets(), 14);
    this.aimYaw = this.yaw;
    const start = V(this.pos.x + Math.sin(this.yaw) * .9, 1.15, this.pos.z + Math.cos(this.yaw) * .9);
    game.spawnWave(start, this.yaw);
    this.audio.skill();
    this.attackT = .0001; this.attackDur = .42; this.attackHit = true; // use casting pose
    return true;
  }

  tryArise(game) {
    if (!this.alive || this.ariseCd > 0) return false;
    if (this.souls <= 0) {
      game.ui.toast('violet', 'NENHUMA ALMA', 'Derrote inimigos para coletar almas antes de erguer as sombras.', 2200);
      return false;
    }
    const n = Math.min(3, this.souls, 3 - game.allies.length);
    if (n <= 0) { game.ui.toast('violet', 'LEGIÃO COMPLETA', 'Suas sombras já estão em campo.', 1800); return false; }
    this.souls -= n;
    this.ariseCd = 1.2;
    game.raiseShadows(n);
    this.audio.arise();
    return true;
  }

  tryDash(game, move) {
    if (!this.alive || this.dashCd > 0) return false;
    this.dashCd = 1.35;
    this.dashTime = .20;
    this.invuln = Math.max(this.invuln, .32);
    let dx = move.x, dz = move.z;
    if (Math.hypot(dx, dz) < .1) { dx = Math.sin(this.yaw); dz = Math.cos(this.yaw); }
    const l = Math.hypot(dx, dz) || 1;
    this.dashDir.set(dx / l, 0, dz / l);
    this.aimYaw = Math.atan2(dx, dz);
    this.dashTrailT = 0;
    this.audio.dash();
    return true;
  }

  suffer(amount, game, source) {
    if (!this.alive) return false;
    if (this.invuln > 0 || this.dashTime > 0) return false;
    this.hp = Math.max(0, this.hp - amount);
    this.invuln = .55;
    this.hurtT = .28;
    this.audio.hurt();
    game.onPlayerHurt(amount, source);
    if (this.hp <= 0) {
      this.alive = false;
      this.deadT = 0;
      this.dashTime = 0;
      game.onPlayerDeath();
    }
    return true;
  }

  heal(amount, game) {
    if (!this.alive) return;
    const before = this.hp;
    this.hp = Math.min(this.maxHp, this.hp + amount);
    if (this.hp > before) {
      game.fx.spark(V(this.pos.x, 1, this.pos.z), 0x7dffd2, 8, 3.5, .18);
      this.audio.heal();
      game.ui.healFlash();
    }
  }

  addXp(amount, game) {
    this.xp += amount;
    let leveled = 0;
    while (this.xp >= this.xpNext) {
      this.xp -= this.xpNext;
      this.level++;
      this.xpNext = Math.round(100 + (this.level - 1) * 75);
      this.maxHp += 16; this.maxMp += 8;
      this.hp = Math.min(this.maxHp, this.hp + 48);
      this.mp = this.maxMp;
      this.baseDamage += 2;
      leveled++;
    }
    if (leveled > 0) {
      this.audio.level();
      game.fx.ring(this.pos, 0xffd479, .4, 6, .9, .06, .9);
      game.fx.ring(this.pos, 0x7fdcff, .2, 4, .7, .08, .6);
      game.fx.spark(V(this.pos.x, 1.1, this.pos.z), 0xffe6a0, 26, 6, .22);
      game.ui.levelUp(this);
    }
    return leveled;
  }

  gainSoul(n = 1) {
    this.souls = Math.min(this.maxSouls, this.souls + n);
  }
}

/* =====================================================================
   ENEMIES
   ===================================================================== */
export const ENEMY_TYPES = {
  ghoul: {
    hp: 62, speed: 2.75, damage: 9, range: 2.0, radius: .5, xp: 28, souls: 1,
    attackWindup: .52, attackCd: 1.5, color: 0x9b5cff, build: () => buildGhoul(0x8a4dff), scale: 1
  },
  shade: {
    hp: 48, speed: 4.1, damage: 7, range: 2.1, radius: .52, xp: 24, souls: 1,
    attackWindup: .42, attackCd: 1.35, color: 0xb45cff, build: () => buildShade(), scale: 1
  },
  brute: {
    hp: 175, speed: 1.85, damage: 17, range: 2.7, radius: .9, xp: 70, souls: 2,
    attackWindup: .82, attackCd: 2.0, color: 0x9a4dff, build: () => buildBrute(), scale: 1
  }
};

export class Enemy {
  constructor(scene, type, pos, game) {
    const cfg = ENEMY_TYPES[type];
    this.cfg = cfg; this.type = type;
    this.model = cfg.build();
    this.group = this.model.root;
    this.group.position.copy(pos);
    this.group.rotation.order = 'YXZ';
    scene.add(this.group);
    this.pos = this.group.position;
    this.hp = cfg.hp; this.maxHp = cfg.hp;
    this.radius = cfg.radius; this.speed = cfg.speed;
    this.damage = cfg.damage; this.range = cfg.range;
    this.alive = true; this.deadT = 0;
    this.state = 'spawn'; this.stateT = 0;
    this.spawnT = 0;
    this.attackCd = .5 + Math.random() * .9;
    this.windup = cfg.attackWindup;
    this.stagger = 0;
    this.knock = V();
    this.yaw = Math.random() * Math.PI * 2;
    this.group.rotation.y = this.yaw;
    this.walkPhase = Math.random() * 10;
    this.flashT = 0;
    this.bobOff = Math.random() * 10;
    this.group.scale.setScalar(.001);
    this.fx = game.fx;

    // floating health bar
    this.hpBar = new THREE.Group();
    const bgMat = new THREE.MeshBasicMaterial({ color: 0x05070d, transparent: true, opacity: .82, depthWrite: false, depthTest: false });
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(1.02, .13), bgMat);
    bg.renderOrder = 8; this.hpBar.add(bg);
    const fillGeo = new THREE.PlaneGeometry(.94, .06);
    fillGeo.translate(.47, 0, 0);
    this.hpFillMat = new THREE.MeshBasicMaterial({ color: type === 'brute' ? 0xffb45c : 0xff4a68, transparent: true, opacity: .95, depthWrite: false, depthTest: false });
    this.hpFill = new THREE.Mesh(fillGeo, this.hpFillMat);
    this.hpFill.position.set(-.47, 0, .002);
    this.hpFill.renderOrder = 9; this.hpBar.add(this.hpFill);
    for (const s2 of [-1, 1]) {
      const cap = new THREE.Mesh(new THREE.PlaneGeometry(.025, .13), new THREE.MeshBasicMaterial({ color: 0x86c8ff, transparent: true, opacity: .55, depthWrite: false, depthTest: false }));
      cap.position.set(s2 * .52, 0, .003); cap.renderOrder = 9; this.hpBar.add(cap);
    }
    this.hpBar.position.y = type === 'brute' ? 3.15 : type === 'shade' ? 1.75 : 2.15;
    this.hpBar.visible = false;
    this.group.add(this.hpBar);
  }

  update(dt, game) {
    if (!this.alive) {
      this.deadT += dt;
      const k = Math.max(0, 1 - this.deadT / .95);
      this.model.rig.position.y = -this.deadT * 1.5;
      this.model.rig.rotation.z = this.deadT * .8;
      this.model.rig.scale.setScalar(Math.max(.001, k));
      return;
    }
    const player = game.player;
    const fx = game.fx;
    this.flashT = Math.max(0, this.flashT - dt);

    // spawn rise
    if (this.state === 'spawn') {
      this.spawnT += dt;
      const p = clamp(this.spawnT / .75, 0, 1);
      this.group.scale.setScalar(.15 + easeOut(p) * .85);
      this.model.rig.position.y = -(1 - easeOut(p)) * .8;
      fx.ring(this.pos, this.cfg.color, .5, 2.2, .1, .05, .6);
      if (p >= 1) { this.state = 'chase'; this.model.rig.position.y = 0; this.group.scale.setScalar(1); }
      return;
    }

    this.walkPhase += dt * (5.5 + this.speed);
    const toP = V(player.pos.x - this.pos.x, 0, player.pos.z - this.pos.z);
    const dist = toP.length();

    if (this.stagger > 0) {
      this.stagger -= dt;
      this.pos.addScaledVector(this.knock, dt);
      this.knock.multiplyScalar(1 - Math.min(1, dt * 9));
      this.pos.x = clamp(this.pos.x, -15.5, 15.5); this.pos.z = clamp(this.pos.z, -15.5, 15.5);
      this.animate(dt, 0);
      return;
    }

    // face player
    if (dist > .01) {
      const desired = Math.atan2(toP.x, toP.z);
      this.yaw += angDiff(desired, this.yaw) * Math.min(1, dt * 8);
      this.group.rotation.y = this.yaw;
    }
    this.attackCd -= dt;

    if (this.state === 'chase') {
      if (dist > this.range * .92) {
        const dir = toP.clone().normalize();
        // separation
        for (const o of game.enemies) {
          if (o === this || !o.alive) continue;
          const d = this.pos.distanceTo(o.pos);
          const min = this.radius + o.radius + .12;
          if (d < min && d > .001) dir.add(V(this.pos.x - o.pos.x, 0, this.pos.z - o.pos.z).multiplyScalar((min - d) / d * 1.5));
        }
        dir.y = 0; dir.normalize();
        this.pos.addScaledVector(dir, this.speed * dt);
        this.pos.x = clamp(this.pos.x, -15.5, 15.5); this.pos.z = clamp(this.pos.z, -15.5, 15.5);
      }
      if (dist < this.range + .25 && this.attackCd <= 0) {
        this.state = 'windup'; this.stateT = this.windup;
        fx.telegraph(this.pos, this.range + 1.1, this.windup, 0xff3b5c);
        this.audioWindup = true;
      }
    } else if (this.state === 'windup') {
      this.stateT -= dt;
      // lunge slightly
      if (dist > 1) this.pos.addScaledVector(toP.normalize(), dt * .4);
      if (this.stateT <= 0) {
        this.state = 'strike'; this.stateT = .18;
        const forward = V(Math.sin(this.yaw), 0, Math.cos(this.yaw));
        const pdir = V(player.pos.x - this.pos.x, 0, player.pos.z - this.pos.z);
        const reach = dist < this.range + 1.4;
        const angle = pdir.length() ? Math.acos(clamp(forward.dot(pdir.normalize()), -1, 1)) : 0;
        if (reach && angle < 1.15 && player.alive) {
          if (this.type === 'brute') {
            game.damagePlayer(this.damage, this);
            fx.ring(this.pos, 0xff5c7a, .4, 3.2, .35, .08, .8);
            game.shake(.5, .3);
          } else {
            game.damagePlayer(this.damage, this);
          }
        }
        if (this.type === 'shade') fx.slash(V(this.pos.x, .2, this.pos.z), this.yaw, 0xff7590, 1.0, .2);
        else if (this.type === 'brute') fx.shock(this.pos, 0xff6a84, 3.4);
        else fx.slash(V(this.pos.x, .2, this.pos.z), this.yaw, 0xff7590, .9, .18);
        this.attackCd = this.cfg.attackCd + Math.random() * .5;
      }
    } else if (this.state === 'strike') {
      this.stateT -= dt;
      if (this.stateT <= 0) this.state = 'chase';
    }

    // health bar
    const showBar = this.hp < this.maxHp || this.state === 'windup';
    this.hpBar.visible = showBar;
    if (showBar) {
      this.hpBar.lookAt(game.world.camera.position);
      this.hpFill.scale.x = Math.max(.001, this.hp / this.maxHp);
      this.hpFillMat.color.setHex(this.hp / this.maxHp < .35 ? 0xffb45c : (this.type === 'brute' ? 0xffb45c : 0xff4a68));
    }

    // knock drift
    this.pos.addScaledVector(this.knock, dt);
    this.knock.multiplyScalar(1 - Math.min(1, dt * 8));
    this.animate(dt, dist);
  }

  animate(dt, dist = 5) {
    const P = this.model.parts;
    const ph = this.walkPhase;
    const wind = this.state === 'windup' ? 1 - clamp(this.stateT / this.windup, 0, 1) : 0;
    const striking = this.state === 'strike' ? clamp(this.stateT / .18, 0, 1) : 0;
    if (this.type === 'shade') {
      const sp = this.state === 'chase' ? 1 : .2;
      P.legs[0].rotation.x = Math.sin(ph) * .7 * sp;
      P.legs[1].rotation.x = Math.sin(ph + Math.PI) * .7 * sp;
      P.legs[2].rotation.x = Math.sin(ph + Math.PI) * .7 * sp;
      P.legs[3].rotation.x = Math.sin(ph) * .7 * sp;
      this.model.rig.position.y = Math.abs(Math.sin(ph * 2)) * .04 * sp;
      P.head.rotation.x = striking ? .4 : wind * .2 + Math.sin(ph * .5) * .03;
      P.head.rotation.z = Math.sin(ph) * .04;
      if (P.tail) P.tail.rotation.z = Math.sin(ph * .6) * .12;
    } else if (this.type === 'brute') {
      const sp = this.state === 'chase' ? 1 : 0;
      P.legL.rotation.x = Math.sin(ph) * .45 * sp;
      P.legR.rotation.x = -Math.sin(ph) * .45 * sp;
      P.armL.rotation.x = -Math.sin(ph) * .35 * sp - wind * 1.5 + striking * 1.8;
      P.armR.rotation.x = Math.sin(ph) * .35 * sp - wind * 1.5 + striking * 1.8;
      P.body.rotation.x = wind * -.08 + striking * .18;
      this.model.rig.position.y = Math.abs(Math.sin(ph)) * .035 * sp;
    } else {
      const sp = this.state === 'chase' ? 1 : 0;
      P.legL.rotation.x = Math.sin(ph) * .7 * sp;
      P.legR.rotation.x = -Math.sin(ph) * .7 * sp;
      P.legL.userData.knee.rotation.x = Math.max(0, -Math.sin(ph)) * .5 * sp;
      P.legR.userData.knee.rotation.x = Math.max(0, Math.sin(ph)) * .5 * sp;
      P.armL.rotation.x = -Math.sin(ph) * .5 * sp - wind * 1.2 + striking * 1.7;
      P.armR.rotation.x = Math.sin(ph) * .5 * sp - wind * 1.2 + striking * 1.7;
      P.armL.rotation.z = -.25 - wind * .3 + striking * .2;
      P.armR.rotation.z = .25 + wind * .3 - striking * .2;
      P.body.rotation.x = .25 + wind * -.18 + striking * .15;
      P.head.rotation.x = wind * .25 - striking * .25;
      P.jaw.position.y = -.06 - Math.sin(ph * 2) * .015 - striking * .05;
      this.model.rig.position.y = Math.abs(Math.sin(ph)) * .045 * sp;
    }
    // flash material
    const k = this.flashT > 0 ? this.flashT / .12 : 0;
    if (k > 0) {
      this.model.mats.forEach((m, i) => {
        if (m.emissive) m.emissiveIntensity = this.model.baseEmissive[i] + k * 4;
      });
    } else {
      this.model.mats.forEach((m, i) => { if (m.emissive) m.emissiveIntensity = this.model.baseEmissive[i]; });
    }
    if (P.eyeGlow) P.eyeGlow.material.opacity = .45 + wind * .5 + Math.sin(performance.now() * .004) * .1;
    if (P.aura) P.aura.material.opacity = .28 + wind * .2;
  }

  takeDamage(amount, fromPos, game, opts = {}) {
    if (!this.alive) return;
    this.hp -= amount;
    this.flashT = .12;
    game.player.stats.damage += amount;
    const color = opts.crit ? '#ffd479' : '#b9ecff';
    game.fx.damage(V(this.pos.x, 1.45, this.pos.z), Math.round(amount), color, opts.crit ? 1.25 : .95);
    game.fx.spark(V(this.pos.x, 1.1, this.pos.z), opts.color || 0x9fe6ff, opts.crit ? 12 : 6, 4.5, .18);
    if (!opts.noKnock) {
      const dir = V(this.pos.x - fromPos.x, 0, this.pos.z - fromPos.z).normalize().multiplyScalar(this.type === 'brute' ? .8 : 2.2);
      this.knock.add(dir);
    }
    this.stagger = opts.crit ? .26 : .14;
    game.audio.hit(opts.crit);
    if (this.hp <= 0) this.die(game);
  }

  die(game) {
    if (!this.alive) return;
    this.alive = false;
    this.state = 'dead'; this.deadT = 0;
    this.model.parts.aura.visible = false;
    this.hpBar.visible = false;
    game.fx.dissolve(V(this.pos.x, .9, this.pos.z), this.cfg.color, 20, 1.1);
    game.fx.ring(this.pos, this.cfg.color, .4, 3.2, .5, .06, .7);
    game.audio.enemyDie();
    game.onEnemyKilled(this);
  }
}

/* =====================================================================
   BOSS — VESPER
   ===================================================================== */
export class Boss {
  constructor(scene, pos, game) {
    this.model = buildBoss();
    this.group = this.model.root;
    this.group.position.copy(pos);
    this.group.rotation.order = 'YXZ';
    scene.add(this.group);
    this.pos = this.group.position;
    this.maxHp = 1250; this.hp = 1250;
    this.radius = 1.15;
    this.alive = true; this.deadT = 0;
    this.type = 'boss';
    this.state = 'intro'; this.stateT = 0;
    this.attackCd = 1.5;
    this.phase = 1;
    this.yaw = Math.PI; this.group.rotation.y = this.yaw;
    this.walkPhase = 0;
    this.flashT = 0;
    this.introT = 0;
    this.summonCd = 12;
    this.chargeHit = false;
    this.attack = null;
    this.fx = game.fx;
    this.name = 'VESPER';
  }

  update(dt, game) {
    if (!this.alive) {
      this.deadT += dt;
      this.model.rig.rotation.z = Math.min(1.4, this.deadT * .8);
      this.model.rig.position.y = -this.deadT * .25;
      this.model.rig.scale.setScalar(Math.max(.01, 1 - this.deadT * .35));
      this.model.parts.fireGlow.material.opacity = Math.max(0, .3 - this.deadT * .2);
      return;
    }
    this.flashT = Math.max(0, this.flashT - dt);
    const player = game.player;
    const fx = game.fx;
    this.walkPhase += dt * 3;
    const toP = V(player.pos.x - this.pos.x, 0, player.pos.z - this.pos.z);
    const dist = toP.length();
    const playerYaw = Math.atan2(toP.x, toP.z);
    this.playerPos = player.pos;

    // phase 2
    if (this.phase === 1 && this.hp <= this.maxHp * .5) {
      this.phase = 2;
      this.attackCd = 1.2;
      this.attack = null; this.state = 'roar'; this.stateT = 1.3;
      this.model.parts.aura.material.color.setHex(0xff3b5c);
      this.model.parts.fireGlow.material.color.setHex(0xff3355);
      this.model.parts.light.color.setHex(0xff3555);
      game.audio.bossRoar();
      game.shake(1.2, .8);
      fx.shock(this.pos, 0xff4361, 9);
      fx.ring(this.pos, 0x9a3cff, .4, 10, .9, .08, .8);
      game.ui.bossPhase(2);
      game.ui.toast('red', 'FASE II — CINZAS DESPERTAS', 'Vesper libera o poder do Portão. Cuidado com a investida.', 3200);
      game.spawnEnemyAt('shade', V(this.pos.x - 3, 0, this.pos.z - 1));
      game.spawnEnemyAt('shade', V(this.pos.x + 3, 0, this.pos.z - 1));
    }

    if (this.state === 'intro') {
      this.introT += dt;
      const p = clamp(this.introT / 1.8, 0, 1);
      this.group.scale.setScalar(.6 + easeOut(p) * .4);
      if (p >= 1) { this.state = 'chase'; this.stateT = 0; this.attackCd = .9; }
      this.animate(dt, dist, 0);
      return;
    }

    // facing
    this.yaw += angDiff(playerYaw, this.yaw) * Math.min(1, dt * 3.2);
    this.group.rotation.y = this.yaw;

    if (this.state === 'roar') {
      this.stateT -= dt;
      fx.ring(this.pos, 0xff4361, .6, 4 + Math.sin(this.introT * 9) * .8, .1, .05, .4);
      this.animate(dt, dist, 0);
      if (this.stateT <= 0) this.state = 'chase';
      return;
    }

    if (this.attack) {
      this.updateAttack(dt, game, player, dist, fx);
      this.animate(dt, dist, this.attack ? 1 : 0);
      return;
    }

    this.attackCd -= dt;
    this.summonCd -= dt;
    // movement
    if (dist > 4.6) {
      const spd = this.phase === 2 ? 3.4 : 2.6;
      this.pos.addScaledVector(toP.normalize(), spd * dt);
      this.pos.x = clamp(this.pos.x, -14, 14); this.pos.z = clamp(this.pos.z, -14, 14);
    }

    if (this.attackCd <= 0) {
      if (this.phase === 2 && this.summonCd <= 0) {
        this.startSummon();
      } else if (dist < 5.6) {
        this.startSweep();
      } else if (dist > 8.5) {
        this.startCharge();
      } else {
        Math.random() < .55 ? this.startSlam() : this.startCharge();
      }
    }
    this.animate(dt, dist, 0);
  }

  startSweep() {
    this.attack = { type: 'sweep', t: 0, dur: .95, hit: false };
    this.fx.cone(this.pos, this.yaw, 5.8, Math.PI * 1.15, .95, 0xff3b5c);
  }
  startSlam() {
    const target = V(this.playerPos?.x ?? this.pos.x, 0, this.playerPos?.z ?? this.pos.z);
    this.slamTarget = target;
    this.attack = { type: 'slam', t: 0, dur: 1.35, hit: false };
    this.fx.telegraph(target, 4.1, 1.35, 0xff3454);
  }
  startCharge() {
    this.chargeDir = V(Math.sin(this.yaw), 0, Math.cos(this.yaw));
    this.attack = { type: 'charge', t: 0, dur: 1.55, hit: false, dashed: false };
    this.fx.line(this.pos, this.yaw, 16, 2.7, 1.0, 0xff3454);
  }
  startSummon() {
    this.attack = { type: 'summon', t: 0, dur: 1.35, hit: false };
    this.summonCd = 16;
    this.fx.telegraph(this.pos, 5.2, 1.1, 0x9a5cff);
  }

  updateAttack(dt, game, player, dist, fx) {
    const a = this.attack;
    a.t += dt;
    const t = a.t;
    this.playerPos = player.pos;

    if (a.type === 'sweep') {
      if (!a.hit && t > .62) {
        a.hit = true;
        this.yaw = Math.atan2(player.pos.x - this.pos.x, player.pos.z - this.pos.z);
        this.group.rotation.y = this.yaw;
        const forward = V(Math.sin(this.yaw), 0, Math.cos(this.yaw));
        const pdir = V(player.pos.x - this.pos.x, 0, player.pos.z - this.pos.z);
        const ang = pdir.length() ? Math.acos(clamp(forward.dot(pdir.normalize()), -1, 1)) : 0;
        fx.slash(V(this.pos.x, .9, this.pos.z), this.yaw, 0xff8a9d, 2.3, .38);
        fx.ring(this.pos, 0xff5c7a, .5, 5.8, .4, .09, .8);
        game.audio.hit(true);
        game.shake(.75, .32);
        if (dist < 6.2 && ang < 1.15) game.damagePlayer(this.phase === 2 ? 32 : 25, this);
      }
      if (t >= a.dur) this.endAttack(1.0);
    } else if (a.type === 'slam') {
      // boss leaps up a bit
      this.model.rig.position.y = Math.sin(clamp(t / 1.0, 0, 1) * Math.PI) * .45;
      if (!a.hit && t > 1.1) {
        a.hit = true;
        const d = player.pos.distanceTo(this.slamTarget);
        fx.shock(this.slamTarget, 0xff6a84, 6.5);
        fx.spark(V(this.slamTarget.x, .3, this.slamTarget.z), 0xff8a6a, 30, 9, .3);
        game.shake(1.1, .5);
        game.audio.hit(true);
        this.model.rig.position.y = 0;
        if (d < 4.4) game.damagePlayer(this.phase === 2 ? 38 : 30, this);
      }
      if (t >= a.dur) { this.model.rig.position.y = 0; this.endAttack(1.1); }
    } else if (a.type === 'charge') {
      if (t < 1.0) {
        this.model.rig.rotation.x = -.12;
        this.chargeDir = V(Math.sin(this.yaw), 0, Math.cos(this.yaw));
      } else if (t < 1.55) {
        if (!a.dashed) { a.dashed = true; game.audio.dash(); fx.shock(this.pos, 0xff4361, 3); }
        this.pos.addScaledVector(this.chargeDir, 23 * dt);
        this.pos.x = clamp(this.pos.x, -14.5, 14.5); this.pos.z = clamp(this.pos.z, -14.5, 14.5);
        fx.trail(V(this.pos.x, 1.3, this.pos.z), 0xb056ff, 2.1, .34);
        fx.trail(V(this.pos.x, .4, this.pos.z), 0xff4361, 1.6, .3);
        if (!a.hit && player.pos.distanceTo(this.pos) < 2.5) {
          a.hit = true;
          game.damagePlayer(this.phase === 2 ? 30 : 24, this);
          game.shake(.7, .35);
        }
        this.model.rig.rotation.x = .2;
      } else {
        this.model.rig.rotation.x *= .8;
      }
      if (t >= a.dur) this.endAttack(1.2);
    } else if (a.type === 'summon') {
      if (!a.hit && t > .7) {
        a.hit = true;
        for (let i = 0; i < 2; i++) {
          const ang = this.yaw + (i ? .8 : -.8);
          game.spawnEnemyAt('ghoul', V(this.pos.x + Math.sin(ang) * 4, 0, this.pos.z + Math.cos(ang) * 4));
        }
        fx.shock(this.pos, 0x9a5cff, 5.5);
        game.audio.bossRoar();
      }
      if (t >= a.dur) this.endAttack(1.3);
    }
    this.animate(dt, dist, 1);
  }

  endAttack(cd) {
    this.attack = null;
    this.attackCd = cd;
    this.model.rig.rotation.x = 0;
    this.model.rig.position.y = 0;
  }

  animate(dt, dist, attacking) {
    const P = this.model.parts;
    const ph = this.walkPhase;
    P.legL.rotation.x = Math.sin(ph) * .2;
    P.legR.rotation.x = -Math.sin(ph) * .2;
    this.model.rig.position.y = Math.abs(Math.sin(ph)) * .024;
    P.cape.rotation.x = .16 + Math.sin(performance.now() * .0015) * .05 + Math.min(1, dist / 10) * .12;
    P.cape.rotation.z = Math.sin(performance.now() * .0011) * .035;
    P.head.rotation.y = Math.sin(performance.now() * .0007) * .08;
    let armX = -.05 + Math.sin(ph) * .04;
    let armZ = .03;

    if (this.attack) {
      const a = this.attack;
      if (a.type === 'sweep') {
        const p = clamp(a.t / a.dur, 0, 1);
        armX = p < .55 ? -2.4 * (p / .55) : -2.4 + ((p - .55) / .25) * 3.5;
        armZ = p < .55 ? -.4 : -.4 + ((p - .55) / .25) * .6;
      } else if (a.type === 'slam') {
        const p = clamp(a.t / a.dur, 0, 1);
        armX = p < .8 ? -2.7 * (p / .8) : -2.7 + ((p - .8) / .2) * 3.4;
      } else if (a.type === 'charge') {
        armX = -1.6;
      } else if (a.type === 'summon') {
        armX = -1.9;
        armZ = -.5 + Math.sin(a.t * 12) * .15;
      }
    }
    P.armR.rotation.x += (armX - P.armR.rotation.x) * Math.min(1, dt * 14);
    P.armR.rotation.z += (armZ - P.armR.rotation.z) * Math.min(1, dt * 14);
    P.armL.rotation.x = -.1 + Math.sin(ph) * .05;
    P.armL.rotation.z = .06;
    P.fireGlow.material.opacity = .24 + Math.sin(performance.now() * .004) * .08 + (this.phase === 2 ? .12 : 0);
    P.flame.material.opacity = .45 + Math.sin(performance.now() * .006) * .15;
    P.aura.material.opacity = .32 + Math.sin(performance.now() * .002) * .08;
    if (this.flashT > 0) {
      const k = this.flashT / .12;
      this.model.mats.forEach((m, i) => { if (m.emissive) m.emissiveIntensity = this.model.baseEmissive[i] + k * 3; });
    } else {
      this.model.mats.forEach((m, i) => { if (m.emissive) m.emissiveIntensity = this.model.baseEmissive[i]; });
    }
  }

  takeDamage(amount, fromPos, game, opts = {}) {
    if (!this.alive) return;
    this.hp = Math.max(0, this.hp - amount);
    this.flashT = .12;
    game.player.stats.damage += amount;
    game.fx.damage(V(this.pos.x, 3.0, this.pos.z), Math.round(amount), opts.crit ? '#ffd479' : '#d8c4ff', 1.35);
    game.fx.spark(V(this.pos.x, 2, this.pos.z), 0xc09cff, opts.crit ? 16 : 8, 6, .22);
    game.audio.hit(true);
    this.stagger = .06;
    if (this.hp <= 0) {
      this.alive = false; this.deadT = 0;
      game.onBossKilled(this);
    }
  }
}

/* =====================================================================
   SHADOW ALLY
   ===================================================================== */
export class ShadowAlly {
  constructor(scene, pos, game) {
    this.model = buildShadowSoldier();
    this.group = this.model.root;
    this.group.position.copy(pos);
    scene.add(this.group);
    this.pos = this.group.position;
    this.life = 34;
    this.alive = true;
    this.attackCd = .4 + Math.random() * .6;
    this.attackT = 0;
    this.target = null;
    this.offset = V((Math.random() - .5) * 4, 0, (Math.random() - .5) * 4);
    this.spawnT = 0;
    this.yaw = 0;
    this.group.scale.setScalar(.01);
    this.phase = Math.random() * 10;
    this.fx = game.fx;
  }

  update(dt, game) {
    if (!this.alive) return;
    this.life -= dt;
    this.spawnT += dt;
    this.phase += dt;
    this.attackCd -= dt;
    const rise = clamp(this.spawnT / .6, 0, 1);
    this.group.scale.setScalar(easeOut(rise));
    this.model.rig.position.y = (1 - easeOut(rise)) * -1.2;

    if (this.life <= 3.2) this.group.visible = Math.sin(this.life * 18) > -.35;
    if (this.life <= 0) {
      this.alive = false;
      game.fx.dissolve(V(this.pos.x, 1, this.pos.z), 0x4f8dff, 14, .8);
      game.audio.soul();
      return;
    }

    // choose target
    let best = null, bestD = 22;
    for (const e of game.enemies) {
      if (!e.alive) continue;
      const d = this.pos.distanceTo(e.pos);
      if (d < bestD) { bestD = d; best = e; }
    }
    if (game.boss?.alive && (!best || this.pos.distanceTo(game.boss.pos) < bestD)) { best = game.boss; bestD = this.pos.distanceTo(game.boss.pos); }
    this.target = best;

    let move = V();
    if (best && bestD < 20) {
      const to = V(best.pos.x - this.pos.x, 0, best.pos.z - this.pos.z);
      if (bestD > 2.15) {
        move.copy(to).normalize().multiplyScalar(Math.min(6.2, bestD * 2.4));
      } else if (this.attackCd <= 0 && this.attackT <= 0) {
        this.attackT = .34;
        this.attackCd = .95 + Math.random() * .4;
        this.faceTo(to);
        const target = best;
        setTimeout(() => {
          if (!this.alive || !target.alive) return;
          if (this.pos.distanceTo(target.pos) < 3.1) {
            const dmg = 14 + game.player.level * 1.6;
            target.takeDamage(dmg, this.pos, game, { color: 0x6fc8ff, noKnock: false });
            game.fx.slash(V(target.pos.x, .2, target.pos.z), this.yaw, 0x7fd4ff, .8, .18);
            game.fx.spark(V(target.pos.x, 1.1, target.pos.z), 0x8fd8ff, 5, 3.2, .15);
            game.audio.hit(false);
          }
        }, 170);
      }
      this.faceTo(to);
    } else {
      const anchor = V(game.player.pos.x + this.offset.x, 0, game.player.pos.z + this.offset.z);
      const to = V(anchor.x - this.pos.x, 0, anchor.z - this.pos.z);
      if (to.length() > 1.1) move.copy(to).normalize().multiplyScalar(Math.min(5.5, to.length() * 2.2));
      if (to.length() > .2) this.faceTo(to);
    }
    this.pos.addScaledVector(move, dt);
    this.pos.x = clamp(this.pos.x, -15.5, 15.5); this.pos.z = clamp(this.pos.z, -15.5, 15.5);

    // animation
    this.group.rotation.y += angDiff(this.yaw, this.group.rotation.y) * Math.min(1, dt * 9);
    const float = Math.sin(this.phase * 3.2) * .09;
    this.model.rig.position.y = float + (1 - easeOut(rise)) * -1.2;
    this.model.parts.armL.rotation.x = Math.sin(this.phase * 3) * .18 - (this.attackT > 0 ? 1.8 : 0);
    this.model.parts.armR.rotation.x = -Math.sin(this.phase * 3) * .18 - (this.attackT > 0 ? 1.2 : 0);
    this.model.parts.tail.rotation.z = Math.sin(this.phase * 2.2) * .1;
    this.model.parts.head.rotation.y = Math.sin(this.phase * .8) * .15;
    if (this.attackT > 0) this.attackT -= dt;
    this.model.parts.glowSprite.material.opacity = .22 + Math.sin(this.phase * 4) * .08;
  }

  faceTo(v) { this.yaw = Math.atan2(v.x, v.z); }
}

/* =====================================================================
   SHADOW PROJECTILE
   ===================================================================== */
export class ShadowWave {
  constructor(scene, fx, pos, yaw) {
    this.fx = fx;
    this.pos = pos.clone();
    this.dir = V(Math.sin(yaw), 0, Math.cos(yaw));
    this.life = 1.35;
    this.pierce = 5;
    this.hitSet = new Set();
    this.group = new THREE.Group();
    const m = new THREE.SpriteMaterial({ map: slashTexture(), color: 0x7fdcff, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false });
    this.sprite = new THREE.Sprite(m);
    this.sprite.scale.set(3.4, 2.0, 1);
    this.group.add(this.sprite);
    const core = makeGlowSprite(0x3fd0ff, 1.7, .9);
    this.group.add(core);
    this.group.position.copy(this.pos);
    this.group.rotation.y = yaw;
    scene.add(this.group);
    this.mat = m;
    this.trailT = 0;
  }

  update(dt, game) {
    this.life -= dt;
    this.pos.addScaledVector(this.dir, 20 * dt);
    this.group.position.copy(this.pos);
    this.group.position.y = 1.0;
    this.mat.opacity = Math.min(1, this.life * 3);
    this.trailT -= dt;
    if (this.trailT <= 0) {
      this.trailT = .03;
      this.fx.trail(V(this.pos.x, 1.0, this.pos.z), 0x54c8ff, 1.1, .22);
      this.fx.trail(V(this.pos.x, .9, this.pos.z), 0x8a6bff, .8, .2);
    }
    const targets = [...game.enemies];
    if (game.boss?.alive) targets.push(game.boss);
    for (const e of targets) {
      if (!e.alive || this.hitSet.has(e)) continue;
      if (e.pos.distanceTo(this.pos) < 1.75 + (e.radius || 0)) {
        this.hitSet.add(e);
        const crit = Math.random() < .15;
        e.takeDamage((44 + game.player.level * 2) * (crit ? 1.6 : 1), this.pos, game, { crit, color: 0x6fd8ff });
        this.fx.spark(V(e.pos.x, 1.2, e.pos.z), 0x7fdcff, 9, 4.5, .2);
        this.fx.ring(V(e.pos.x, 0, e.pos.z), 0x7fdcff, .3, 2, .3, .1, .7);
        this.pierce--;
        if (this.pierce <= 0) this.life = 0;
      }
    }
    if (this.life <= 0 || Math.hypot(this.pos.x, this.pos.z) > 24) this.destroy(game);
    return this.life > 0;
  }

  destroy(game) {
    if (this.destroyed) return;
    this.destroyed = true;
    if (this.group.parent) this.group.parent.remove(this.group);
    this.group.traverse(o => { o.material?.dispose?.(); });
  }
}

/* =====================================================================
   PICKUPS
   ===================================================================== */
export class SoulOrb {
  constructor(scene, pos, fx, audio, amount = 1) {
    this.scene = scene; this.fx = fx; this.audio = audio; this.amount = amount;
    this.pos = pos.clone(); this.pos.y = .55;
    this.age = 0; this.done = false;
    const mat = new THREE.SpriteMaterial({ map: glowTexture(), color: 0xb487ff, transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false });
    this.sprite = new THREE.Sprite(mat);
    this.sprite.scale.setScalar(1.1);
    this.sprite.position.copy(this.pos);
    this.mat = mat;
    const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: 0xffffff, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false }));
    core.scale.setScalar(.25); this.core = core; this.sprite.add(core);
    scene.add(this.sprite);
    this.vy = 2.2;
  }

  update(dt, game) {
    if (this.done) return false;
    this.age += dt;
    if (this.age < .35) {
      this.pos.y += this.vy * dt; this.vy -= 4 * dt;
      this.sprite.scale.setScalar(1.1 + Math.sin(this.age * 25) * .1);
    } else {
      const to = V(game.player.pos.x, .65, game.player.pos.z).sub(this.pos);
      const d = to.length();
      if (d < .5) {
        this.done = true;
        game.player.gainSoul(this.amount);
        game.audio.soul();
        game.fx.spark(V(this.pos.x, 1, this.pos.z), 0xb487ff, 8, 2.5, .15);
        this.dispose();
        return false;
      }
      this.pos.addScaledVector(to.normalize(), Math.min(16, 3 + this.age * 15) * dt);
    }
    this.sprite.position.copy(this.pos);
    this.mat.opacity = .7 + Math.sin(this.age * 12) * .2;
    return true;
  }

  dispose() {
    this.scene.remove(this.sprite);
    this.mat.dispose();
    this.core.material.dispose();
  }
}

export class HealOrb {
  constructor(scene, pos, fx, audio) {
    this.scene = scene; this.fx = fx; this.audio = audio;
    this.pos = pos.clone(); this.pos.y = .55;
    this.age = 0; this.done = false;
    const mat = new THREE.SpriteMaterial({ map: glowTexture(), color: 0x6dffc0, transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false });
    this.sprite = new THREE.Sprite(mat);
    this.sprite.scale.setScalar(1.0);
    this.sprite.position.copy(this.pos);
    this.mat = mat;
    scene.add(this.sprite);
  }

  update(dt, game) {
    if (this.done) return false;
    this.age += dt;
    const to = V(game.player.pos.x, .65, game.player.pos.z).sub(this.pos);
    const d = to.length();
    if (d < .55 && this.age > .3) {
      this.done = true;
      game.player.heal(16, game);
      this.dispose();
      return false;
    }
    if (this.age < .4) this.pos.y += 1.5 * dt;
    else this.pos.addScaledVector(to.normalize(), Math.min(14, 3 + this.age * 12) * dt);
    this.sprite.position.copy(this.pos);
    this.mat.opacity = .65 + Math.sin(this.age * 10) * .25;
    return true;
  }

  dispose() {
    this.scene.remove(this.sprite);
    this.mat.dispose();
  }
}
