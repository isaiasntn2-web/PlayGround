import * as THREE from '../vendor/three.module.js';
import {
  floorTexture, runeTexture, portalTexture, glowTexture, smokeTexture
} from './textures.js';
import { buildCrystal, buildPillar, makeGlowSprite } from './models.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export class World {
  constructor(renderer) {
    this.renderer = renderer;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x04060d);
    this.scene.fog = new THREE.FogExp2(0x08101d, 0.018);

    this.camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 220);
    this.camera.position.set(7, 4, 14);

    this.yaw = Math.PI;
    this.pitch = 0.21;
    this.dist = 7.6;
    this.shakeTrauma = 0;
    this.shakeTime = 0;
    this.time = 0;
    this.bossMode = false;
    this.bossBlend = 0;
    this.menuMode = true;
    this.tmp = new THREE.Vector3();

    this.buildLights();
    this.buildFloor();
    this.buildArena();
    this.buildWalls();
    this.buildGate();
    this.buildPillars();
    this.buildProps();
    this.buildAtmosphere();
  }

  buildLights() {
    const hemi = new THREE.HemisphereLight(0x5484bc, 0x0a1220, 1.9);
    this.scene.add(hemi);
    const amb = new THREE.AmbientLight(0x2d4d70, 0.38);
    this.scene.add(amb);
    const key = new THREE.DirectionalLight(0xb9d8ff, 2.7);
    key.position.set(10, 18, 7);
    this.scene.add(key);
    const rim = new THREE.DirectionalLight(0x9b73ff, 2.5);
    rim.position.set(-12, 8, -14);
    this.scene.add(rim);

    this.crystalLights = [];
    const spots = [[-13, 4, 8], [13, 4, 8], [-13, 4, -8], [13, 4, -8]];
    for (const [x, y, z] of spots) {
      const l = new THREE.PointLight(0x55c6ff, 210, 30, 2);
      l.position.set(x, y, z);
      this.scene.add(l);
      this.crystalLights.push(l);
      const s = makeGlowSprite(0x4fc3ff, 2.4, 0.35);
      s.position.set(x, y, z); this.scene.add(s);
    }
    this.portalLight = new THREE.PointLight(0x8a5cff, 420, 42, 2);
    this.portalLight.position.set(0, 6, -24);
    this.scene.add(this.portalLight);
    this.ambientLight = new THREE.PointLight(0x62c6ff, 190, 36, 2);
    this.ambientLight.position.set(0, 6, 1);
    this.scene.add(this.ambientLight);
    this.cameraLight = new THREE.PointLight(0x9fd4ff, 62, 20, 2);
    this.cameraLight.position.set(0, 1.0, 0);
    this.camera.add(this.cameraLight);
    this.scene.add(this.camera);
  }

  buildFloor() {
    const g = new THREE.PlaneGeometry(110, 110);
    const m = new THREE.MeshStandardMaterial({
      map: floorTexture(), color: 0xb9cede, roughness: 0.62, metalness: 0.38,
      emissive: 0x0e1a2b, emissiveIntensity: 0.55
    });
    this.floor = new THREE.Mesh(g, m);
    this.floor.rotation.x = -Math.PI / 2;
    this.scene.add(this.floor);
    // dark outer floor tint
    const ring = new THREE.Mesh(new THREE.RingGeometry(18.4, 52, 64), new THREE.MeshBasicMaterial({ color: 0x02040a, transparent: true, opacity: 0.72, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.01; this.scene.add(ring);
  }

  buildArena() {
    // arena disk
    const arena = new THREE.Mesh(
      new THREE.CircleGeometry(18.2, 72),
      new THREE.MeshStandardMaterial({ map: floorTexture(), color: 0xc6d8e6, roughness: .58, metalness: .4, emissive: 0x112238, emissiveIntensity: .6 })
    );
    arena.rotation.x = -Math.PI / 2; arena.position.y = 0.012; this.scene.add(arena);

    // glowing rim
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x16354a, emissive: 0x3fb7ff, emissiveIntensity: 1.8, roughness: .35, metalness: .7 });
    const rim = new THREE.Mesh(new THREE.TorusGeometry(18.25, 0.22, 6, 96), rimMat);
    rim.rotation.x = -Math.PI / 2; rim.position.y = 0.06; this.scene.add(rim);
    this.rim = rim;
    const rim2 = new THREE.Mesh(new THREE.TorusGeometry(17.5, 0.05, 4, 96), rimMat);
    rim2.rotation.x = -Math.PI / 2; rim2.position.y = 0.05; this.scene.add(rim2);

    // central rune circle
    const runeMat = new THREE.MeshBasicMaterial({ map: runeTexture(), color: 0x4fc3ff, transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    this.rune = new THREE.Mesh(new THREE.PlaneGeometry(27, 27), runeMat);
    this.rune.rotation.x = -Math.PI / 2; this.rune.position.y = 0.035; this.scene.add(this.rune);
    const runeMat2 = new THREE.MeshBasicMaterial({ map: runeTexture(), color: 0x8a5cff, transparent: true, opacity: .18, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    this.rune2 = new THREE.Mesh(new THREE.PlaneGeometry(13, 13), runeMat2);
    this.rune2.rotation.x = -Math.PI / 2; this.rune2.position.y = 0.045; this.scene.add(this.rune2);

    // cardinal glowing marks
    for (let i = 0; i < 4; i++) {
      const a = i / 4 * Math.PI * 2 + Math.PI / 4;
      const mark = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 5.8), new THREE.MeshBasicMaterial({ map: glowTexture(), color: 0x2f8fca, transparent: true, opacity: .18, blending: THREE.AdditiveBlending, depthWrite: false }));
      mark.position.set(Math.sin(a) * 14.5, .04, Math.cos(a) * 14.5);
      mark.rotation.x = -Math.PI / 2; mark.rotation.z = -a;
      this.scene.add(mark);
    }
    // broken central seal
    const seal = new THREE.Mesh(new THREE.RingGeometry(2.9, 3.4, 8), new THREE.MeshStandardMaterial({ color: 0x131c2a, roughness: .6, metalness: .6, emissive: 0x1e4e70, emissiveIntensity: .7 }));
    seal.rotation.x = -Math.PI / 2; seal.position.y = .05; this.scene.add(seal);

    // radial channels in the floor
    const channelMat = new THREE.MeshBasicMaterial({ map: glowTexture(), color: 0x2f9fd4, transparent: true, opacity: .22, blending: THREE.AdditiveBlending, depthWrite: false });
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2;
      const line = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 14), channelMat);
      line.position.set(Math.sin(a) * 10, .04, Math.cos(a) * 10);
      line.rotation.x = -Math.PI / 2; line.rotation.z = -a;
      this.scene.add(line);
    }

    // low ring wall enclosing the arena
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x1c2534, roughness: .8, metalness: .4, emissive: 0x0c1a2c, emissiveIntensity: .6 });
    const ringWall = new THREE.Mesh(new THREE.CylinderGeometry(19.1, 19.4, 1.15, 48, 1, true), wallMat);
    ringWall.position.y = .58; this.scene.add(ringWall);
    const ringCap = new THREE.Mesh(new THREE.TorusGeometry(19.1, .16, 6, 64), new THREE.MeshStandardMaterial({ color: 0x1c405c, emissive: 0x3fb7ff, emissiveIntensity: 1.8, roughness: .4, metalness: .7 }));
    ringCap.rotation.x = -Math.PI / 2; ringCap.position.y = 1.16; this.scene.add(ringCap);
    this.ringCap = ringCap;

    // obelisks with blue flames around the rim
    this.obelisks = [];
    const obMat = new THREE.MeshStandardMaterial({ color: 0x202b3c, roughness: .65, metalness: .5, emissive: 0x122238, emissiveIntensity: .7 });
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2 + Math.PI / 8;
      const ob = new THREE.Mesh(new THREE.ConeGeometry(.46, 2.8, 4), obMat);
      ob.position.set(Math.sin(a) * 17.6, 1.4, Math.cos(a) * 17.6);
      ob.rotation.y = a; this.scene.add(ob);
      const flame = makeGlowSprite(0x69d6ff, 1.6, .55);
      flame.position.set(Math.sin(a) * 17.6, 3.1, Math.cos(a) * 17.6);
      this.scene.add(flame);
      this.obelisks.push(flame);
    }
  }

  buildWalls() {
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x0a111c, roughness: .88, metalness: .38, side: THREE.BackSide, emissive: 0x060c16, emissiveIntensity: .4 });
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(36, 36, 30, 40, 1, true), wallMat);
    wall.position.y = 15; this.scene.add(wall);

    // wall ribs + glowing seams
    const ribMat = new THREE.MeshStandardMaterial({ color: 0x141d2b, roughness: .7, metalness: .5 });
    const seamMat = new THREE.MeshBasicMaterial({ color: 0x2f7fb0, transparent: true, opacity: .16, blending: THREE.AdditiveBlending, depthWrite: false });
    for (let i = 0; i < 20; i++) {
      const a = i / 20 * Math.PI * 2;
      const rib = new THREE.Mesh(new THREE.BoxGeometry(1.0, 26, 1.4), ribMat);
      rib.position.set(Math.sin(a) * 35, 13, Math.cos(a) * 35);
      rib.rotation.y = a; this.scene.add(rib);
      const seam = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 21), seamMat);
      seam.position.set(Math.sin(a + .157) * 34.4, 12, Math.cos(a + .157) * 34.4);
      seam.rotation.y = a + Math.PI; this.scene.add(seam);
    }
    // gallery ledge
    const ledge = new THREE.Mesh(new THREE.CylinderGeometry(35, 35, 1.2, 40), new THREE.MeshStandardMaterial({ color: 0x101927, roughness: .8, metalness: .4 }));
    ledge.position.y = 14; this.scene.add(ledge);
  }

  buildGate() {
    const g = new THREE.Group(); g.position.set(0, 0, -27); this.scene.add(g);
    const mat = new THREE.MeshStandardMaterial({ color: 0x141d2b, roughness: .65, metalness: .55, emissive: 0x0a1424, emissiveIntensity: .5 });
    const trim = new THREE.MeshStandardMaterial({ color: 0x1f3d55, emissive: 0x4fc3ff, emissiveIntensity: 1.7, roughness: .4 });
    for (const s of [-1, 1]) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(2.6, 15, 2.6), mat);
      p.position.set(s * 7, 7.5, 0); g.add(p);
      const band = new THREE.Mesh(new THREE.BoxGeometry(2.8, .22, 2.8), trim);
      band.position.set(s * 7, 12.2, 0); g.add(band);
      const band2 = band.clone(); band2.position.y = 2.4; g.add(band2);
      const spike = new THREE.Mesh(new THREE.ConeGeometry(.5, 3, 4), trim);
      spike.position.set(s * 7, 16.4, 0); g.add(spike);
    }
    const top = new THREE.Mesh(new THREE.BoxGeometry(17, 2.2, 3.2), mat);
    top.position.y = 14.8; g.add(top);
    const topTrim = new THREE.Mesh(new THREE.BoxGeometry(17.4, .2, 3.4), trim);
    topTrim.position.y = 13.65; g.add(topTrim);

    // gate portal
    const portalMat = new THREE.MeshBasicMaterial({ map: portalTexture(), color: 0x8d7cff, transparent: true, opacity: .82, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    this.portal = new THREE.Mesh(new THREE.PlaneGeometry(11, 11), portalMat);
    this.portal.position.set(0, 7.2, .2); g.add(this.portal);
    const portalCore = new THREE.Mesh(new THREE.CircleGeometry(3.4, 48), new THREE.MeshBasicMaterial({ color: 0x0a0718, transparent: true, opacity: .9, depthWrite: false }));
    portalCore.position.set(0, 7.2, .3); g.add(portalCore);
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(9, 26), new THREE.MeshBasicMaterial({ map: glowTexture(), color: 0x6a55ff, transparent: true, opacity: .12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    beam.position.set(0, 12, 1.2); g.add(beam);
    this.portalBeam = beam;
    // bright inner swirl
    const swirl = makeGlowSprite(0x8a5cff, 13, .5); swirl.position.set(0, 7.2, .4); g.add(swirl);
    const swirl2 = makeGlowSprite(0x4fc3ff, 7, .4); swirl2.position.set(0, 7.2, .5); g.add(swirl2);
    const pr = new THREE.Mesh(new THREE.PlaneGeometry(12.5, 12.5), new THREE.MeshBasicMaterial({ map: runeTexture(), color: 0x9a6bff, transparent: true, opacity: .32, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    pr.position.set(0, 7.2, .45); g.add(pr);
    this.portalRune = pr;
    const pr2 = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 8.4), new THREE.MeshBasicMaterial({ map: runeTexture(), color: 0x5fd0ff, transparent: true, opacity: .3, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    pr2.position.set(0, 7.2, .5); g.add(pr2);
    this.portalRune2 = pr2;
    const core = new THREE.Mesh(new THREE.CircleGeometry(2.5, 40), new THREE.MeshBasicMaterial({ color: 0x8a5cff, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false }));
    core.position.set(0, 7.2, .6); g.add(core);
    this.portalCore = core;
    this.gate = g;

    // statues flanking
    for (const s of [-1, 1]) {
      const statue = new THREE.Group();
      const m = new THREE.MeshStandardMaterial({ color: 0x0e1420, roughness: .8, metalness: .5, emissive: 0x0a0f1c, emissiveIntensity: .5 });
      const base = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, 1.2, 6), m); base.position.y = .6; statue.add(base);
      const body = new THREE.Mesh(new THREE.ConeGeometry(.8, 4.4, 6), m); body.position.y = 3.3; statue.add(body);
      const head = new THREE.Mesh(new THREE.DodecahedronGeometry(.48, 0), m); head.position.y = 5.7; statue.add(head);
      const glow = makeGlowSprite(0x4fc3ff, 1.5, .4); glow.position.set(0, 5.7, .5); statue.add(glow);
      statue.position.set(s * 12.5, 0, -22.5); statue.rotation.y = s * .4;
      this.scene.add(statue);
    }
  }

  buildPillars() {
    this.pillars = [];
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2 + Math.PI / 12;
      const p = buildPillar(9.5 + (i % 2) * 1.2);
      p.position.set(Math.sin(a) * 20.5, 0, Math.cos(a) * 20.5);
      p.rotation.y = a;
      this.scene.add(p);
      this.pillars.push(p);
    }
    // crystals clustered near pillars
    const positions = [[-16, 0, 12], [16, 0, 12], [-18, 0, -10], [18, 0, -10], [-8, 0, -17], [8, 0, -17]];
    this.crystals = [];
    for (const [x, , z] of positions) {
      const c = buildCrystal(Math.random() > .5 ? 0x4fc3ff : 0x9a6bff, .85 + Math.random() * .5);
      c.position.set(x, 0, z); c.rotation.y = Math.random() * Math.PI;
      this.scene.add(c); this.crystals.push(c);
    }
  }

  buildProps() {
    // rubble
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x101722, roughness: .9, metalness: .3, flatShading: true });
    for (let i = 0; i < 26; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 19 + Math.random() * 8;
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(.5 + Math.random() * 1.4, 0), rockMat);
      rock.position.set(Math.sin(a) * r, Math.random() * .5, Math.cos(a) * r);
      rock.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
      rock.scale.set(1, .5 + Math.random() * .6, 1);
      this.scene.add(rock);
    }
    // brazier flames framing the arena
    this.braziers = [];
    const brazierPos = [[-10.5, 0, -1], [10.5, 0, -1], [-14.5, 0, -11], [14.5, 0, -11]];
    for (const [x, y, z] of brazierPos) {
      const grp = new THREE.Group();
      const metal = new THREE.MeshStandardMaterial({ color: 0x2b3444, roughness: .5, metalness: .8, emissive: 0x0e2030, emissiveIntensity: .5 });
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(.09, .16, 2.6, 6), metal); pole.position.y = 1.3; grp.add(pole);
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(.55, .3, .5, 8, 1, true), metal); bowl.position.y = 2.7; grp.add(bowl);
      const ember = new THREE.Mesh(new THREE.SphereGeometry(.32, 8, 6), new THREE.MeshBasicMaterial({ color: 0x9a6bff }));
      ember.position.y = 2.8; grp.add(ember);
      const flame = makeGlowSprite(0x9a6bff, 3.2, .6); flame.position.y = 3.0; grp.add(flame);
      const flame2 = makeGlowSprite(0x5fd0ff, 1.5, .55); flame2.position.y = 3.05; grp.add(flame2);
      const light = new THREE.PointLight(0x8a5cff, 95, 12, 2); light.position.y = 3; grp.add(light);
      grp.position.set(x, y, z);
      this.scene.add(grp); this.braziers.push({ grp, flame, flame2, light });
    }
    // floating shards near gate
    this.shards = [];
    const shardMat = new THREE.MeshStandardMaterial({ color: 0x161c2c, emissive: 0x2a6da0, emissiveIntensity: .8, roughness: .4, metalness: .5 });
    for (let i = 0; i < 11; i++) {
      const sh = new THREE.Mesh(new THREE.OctahedronGeometry(.35 + Math.random() * .8, 0), shardMat);
      sh.position.set((Math.random() - .5) * 28, 3 + Math.random() * 9, (Math.random() - .5) * 28);
      sh.userData.base = sh.position.y; sh.userData.phase = Math.random() * 9;
      this.scene.add(sh); this.shards.push(sh);
    }
    // distant moon / eye
    const moon = makeGlowSprite(0x3d6aa8, 24, .2);
    moon.position.set(0, 21, -58); this.scene.add(moon);
    const moonCore = new THREE.Mesh(new THREE.SphereGeometry(4.2, 20, 16), new THREE.MeshBasicMaterial({ color: 0xa8d4f2, transparent: true, opacity: .55 }));
    moonCore.position.set(0, 21, -58); this.scene.add(moonCore);
    const halo = new THREE.Mesh(new THREE.RingGeometry(4.5, 6.2, 40), new THREE.MeshBasicMaterial({ color: 0x7fb6e0, transparent: true, opacity: .12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    halo.position.set(0, 21, -58); halo.lookAt(0, 3, 0); this.scene.add(halo);
  }

  buildAtmosphere() {
    // embers
    const makeMotes = (count, color, size, height) => {
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(count * 3);
      const seeds = [];
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2, r = 3 + Math.random() * 25;
        pos[i * 3] = Math.sin(a) * r;
        pos[i * 3 + 1] = Math.random() * height;
        pos[i * 3 + 2] = Math.cos(a) * r;
        seeds.push({ speed: .15 + Math.random() * .5, phase: Math.random() * 10, r, angle: a });
      }
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const mat = new THREE.PointsMaterial({ map: glowTexture(), color, size, transparent: true, opacity: .75, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true });
      const points = new THREE.Points(geo, mat);
      this.scene.add(points);
      return { points, seeds, count, height, geo };
    };
    this.motes = makeMotes(190, 0x5ab8ff, .11, 13);
    this.motes2 = makeMotes(90, 0xa06bff, .16, 10);

    // ground mist
    this.mists = [];
    for (let i = 0; i < 4; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(46, 46), new THREE.MeshBasicMaterial({ map: smokeTexture(), color: 0x1d4a73, transparent: true, opacity: .1, depthWrite: false, side: THREE.DoubleSide }));
      m.rotation.x = -Math.PI / 2; m.position.y = .25 + i * .09;
      m.rotation.z = Math.random() * Math.PI;
      this.scene.add(m); this.mists.push(m);
    }
    // god rays from portal
    for (let i = -1; i <= 1; i++) {
      const ray = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 30), new THREE.MeshBasicMaterial({ map: glowTexture(), color: 0x6a55ff, transparent: true, opacity: .07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      ray.position.set(i * 4.6, 13, -25.6); ray.rotation.z = i * .07; this.scene.add(ray);
    }
  }

  addShake(amount, duration = .3) {
    this.shakeTrauma = Math.min(1.4, this.shakeTrauma + amount);
    this.shakeTime = Math.max(this.shakeTime, duration);
  }

  setBossMode(on) {
    this.bossMode = on;
  }

  update(dt) {
    this.time += dt;
    const t = this.time;
    this.rune.rotation.z += dt * .035;
    this.rune2.rotation.z -= dt * .06;
    this.rune.material.opacity = .55 + Math.sin(t * .7) * .1;
    this.rune2.material.opacity = .14 + Math.sin(t * 1.1 + 2) * .05;
    this.portal.rotation.z += dt * .12;
    this.portalRune.rotation.z -= dt * .09;
    this.portalRune2.rotation.z += dt * .17;
    this.portalCore.material.opacity = .38 + Math.sin(t * 2.4) * .18;
    this.portal.material.opacity = .68 + Math.sin(t * 1.2) * .14;
    this.portalBeam.material.opacity = .09 + Math.sin(t * .8) * .04;
    this.portalLight.intensity = 22 + Math.sin(t * 1.4) * 7;

    for (let i = 0; i < this.crystals.length; i++) {
      const c = this.crystals[i];
      c.rotation.y += dt * .1;
      c.children.forEach((ch, j) => { if (ch.isMesh) ch.position.y = Math.sin(t * .8 + i + j) * .04; });
    }
    for (const sh of this.shards) {
      sh.rotation.x += dt * .25; sh.rotation.y += dt * .18;
      sh.position.y = sh.userData.base + Math.sin(t * .55 + sh.userData.phase) * .7;
    }
    for (let i = 0; i < this.obelisks.length; i++) this.obelisks[i].material.opacity = .38 + Math.sin(t * 3.2 + i) * .13;
    if (this.ringCap) this.ringCap.material.emissiveIntensity = 1.8 + Math.sin(t * 1.3) * .4;
    for (const m of this.mists) { m.rotation.z += dt * .006; m.material.opacity = .075 + Math.sin(t * .3 + m.rotation.z) * .025; }
    for (let i = 0; i < this.braziers.length; i++) {
      const b = this.braziers[i];
      b.flame.material.opacity = .45 + Math.sin(t * 7 + i) * .14;
      b.flame2.material.opacity = .4 + Math.sin(t * 9 + i * 2) * .16;
      b.light.intensity = 95 + Math.sin(t * 8 + i) * 22;
    }

    this.animateMotes(this.motes, dt, t);
    this.animateMotes(this.motes2, dt, t);

    // camera shake decay
    if (this.shakeTime > 0) this.shakeTime -= dt;
    this.shakeTrauma = Math.max(0, this.shakeTrauma - dt * 2.6);
    const tr = Math.min(1, this.shakeTrauma);
    const amp = tr * tr * .5;
    this.shakeOffset = new THREE.Vector3(
      (Math.random() - .5) * amp,
      (Math.random() - .5) * amp * .7,
      (Math.random() - .5) * amp
    );
    this.shakeRoll = (Math.random() - .5) * amp * .05;

    // boss ambience blend
    const target = this.bossMode ? 1 : 0;
    this.bossBlend += (target - this.bossBlend) * Math.min(1, dt * .6);
    const fogColor = new THREE.Color(0x050812).lerp(new THREE.Color(0x120510), this.bossBlend);
    this.scene.fog.color.copy(fogColor);
    this.scene.fog.density = .024 + this.bossBlend * .004;
    this.scene.background.copy(fogColor);
    this.crystalLights.forEach((l, i) => { l.intensity = 210 + Math.sin(t * 1.6 + i) * 40 - this.bossBlend * 70; });
    this.cameraLight.intensity = 62 + Math.sin(t * 2.1) * 6;
    this.rim.material.emissive.setHex(0x3fb7ff).lerp(new THREE.Color(0xff3b5c), this.bossBlend * .65);
  }

  animateMotes(sys, dt, t) {
    const pos = sys.geo.attributes.position.array;
    const { seeds, count, height } = sys;
    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      pos[i * 3 + 1] += s.speed * dt;
      pos[i * 3] += Math.sin(t * .4 + s.phase) * .06 * dt;
      pos[i * 3 + 2] += Math.cos(t * .35 + s.phase) * .06 * dt;
      if (pos[i * 3 + 1] > height) pos[i * 3 + 1] = .2;
    }
    sys.geo.attributes.position.needsUpdate = true;
  }

  /* Camera helpers */
  followCamera(player, dt, menuBlend = 0) {
    const targetY = 1.45;
    const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
    const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
    const desired = new THREE.Vector3(
      player.pos.x - fx * this.dist * cp,
      player.pos.y + targetY + sp * this.dist,
      player.pos.z - fz * this.dist * cp
    );
    // keep camera above floor
    if (desired.y < .7) desired.y = .7;
    this.camera.position.lerp(desired, 1 - Math.pow(0.00005, dt));
    this.camera.position.add(this.shakeOffset || new THREE.Vector3());
    const look = new THREE.Vector3(player.pos.x, player.pos.y + targetY + .15, player.pos.z);
    this.camera.lookAt(look);
    this.camera.rotation.z += this.shakeRoll || 0;
  }

  menuCamera(t) {
    const a = Math.sin(t * .08) * .35;
    const px = 4.2, pz = 3.4;
    this.camera.position.set(px + Math.sin(a + .55) * 9.2, 3.2 + Math.sin(t * .13) * .35, pz + Math.cos(a + .55) * 9.2);
    this.camera.lookAt(px - .6, 1.35, pz - .4);
    this.camera.rotation.z = Math.sin(t * .07) * .01;
  }

  resize(w, h) {
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }
}
