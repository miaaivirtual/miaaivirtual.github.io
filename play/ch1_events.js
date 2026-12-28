/* ==========================================================================
 * OCEAN FRONTIER V2 — DYNAMIC WEATHER, ORBITAL DROPS, REEF VENTS/CRATES & ECHO SONAR [Q]
 * Emergent AAA Survival Mechanics @ locked 60 FPS:
 * 1. Dynamic Tropical Squall Weather (Clear -> Breeze -> Heavy 3D Rain + Lightning + Thunder!)
 *    - Rain refills canteen water & cools pilot, while unroofed campfires sputter in downpours!
 * 2. Orbital Supply Pod Drop Event (flaming meteoric descent -> shockwave -> cyan recovery beacon!)
 * 3. Subnautica Reef Breathable O2 Bubble Vents & Sunken Vésper Treasure Crates!
 * 4. ECHO Active 3D Holographic Sonar Pulse [Q] (expanding terrain wave + world resource/threat pings!)
 * ========================================================================== */
import * as THREE from 'three';
import { ch1HeightAt, WATER_LEVEL, REEF_ARCH_POS, VESPER_POS, CAVE_POS } from '/play/ch1_world.js';

export class Ch1EventsSystem {
  constructor(scene, assets, audio, world, harvest, survival, vfx, callbacks = {}) {
    this.scene = scene;
    this.assets = assets;
    this.audio = audio;
    this.world = world;
    this.harvest = harvest;
    this.survival = survival;
    this.vfx = vfx;
    this.onToast = callbacks.onToast || (() => {});
    this.onShake = callbacks.onShake || (() => {});
    this.onEchoAlert = callbacks.onEchoAlert || (() => {});

    this.group = new THREE.Group();
    scene.add(this.group);

    // 1) Dynamic Tropical Weather State
    this.weatherMode = 'clear'; // 'clear' | 'storm'
    this.stormIntensity = 0.0;  // Smooth 0..1 ramp
    this.weatherTimer = 195.0;  // First natural tropical squall rolls in ~3.2 min after wake-up!
    this.lightningTimer = 7.0;
    this.lightningFlash = 0.0;
    this.lightningLight = new THREE.DirectionalLight(0xc8e4ff, 0.0);
    this.lightningLight.position.set(40, 120, 30);
    scene.add(this.lightningLight);

    // 900 Slanted 3D Rain Streaks (Single LineSegments draw call!)
    this._initRainSystem();

    // 2) Emergent Orbital Supply Drop State
    this.orbitalTimer = 140.0;
    this.activeDrops = [];
    this.meteorDrop = null;

    // 3) Subnautica Reef Thermal Air Vents (O2 recharge!) + Sunken Supply Crates!
    this.airVents = [];
    this.sunkenCrates = [];
    this._initReefEvents();

    // 4) ECHO Active 3D Holographic Sonar Wave [Q]!
    this.sonarCooldown = 0.0;
    this.sonarActive = false;
    this.sonarRadius = 0.0;
    this.sonarMaxRadius = 68.0;
    this.sonarOrigin = new THREE.Vector3();
    this.sonarPings = [];
    this._initSonarDome();
  }

  _initRainSystem() {
    const N = 1100;
    const pos = new Float32Array(N * 6);
    this._rainBase = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const rx = (Math.random() - 0.5) * 34;
      const ry = Math.random() * 18;
      const rz = (Math.random() - 0.5) * 34;
      this._rainBase[i * 3] = rx;
      this._rainBase[i * 3 + 1] = ry;
      this._rainBase[i * 3 + 2] = rz;
      pos[i * 6] = rx; pos[i * 6 + 1] = ry; pos[i * 6 + 2] = rz;
      pos[i * 6 + 3] = rx - 0.14; pos[i * 6 + 4] = ry - 0.95; pos[i * 6 + 5] = rz - 0.08;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.rainMat = new THREE.LineBasicMaterial({
      color: 0xcbe8ff, transparent: true, opacity: 0.0, depthWrite: false,
    });
    this.rainLines = new THREE.LineSegments(geo, this.rainMat);
    this.rainLines.visible = false;
    this.rainLines.frustumCulled = false;
    this.group.add(this.rainLines);
  }

  _initReefEvents() {
    // A) 3 Underwater Breathable O2 Hydrothermal Vents (AAA Tripo volcanic vents + specular round bubble sprites — ZERO cylinders/icosahedrons!)
    const ventCoords = [
      [14.0, 86.0],
      [22.5, 97.0],
      [-6.0, 92.0],
    ];
    const bCvs = document.createElement('canvas'); bCvs.width = bCvs.height = 64;
    const bCtx = bCvs.getContext('2d');
    const bGrd = bCtx.createRadialGradient(32, 32, 4, 32, 32, 28);
    bGrd.addColorStop(0.0, 'rgba(220,252,255,0.14)');
    bGrd.addColorStop(0.66, 'rgba(135,238,255,0.52)');
    bGrd.addColorStop(0.86, 'rgba(245,255,255,0.95)');
    bGrd.addColorStop(1.0, 'rgba(180,245,255,0.0)');
    bCtx.fillStyle = bGrd; bCtx.beginPath(); bCtx.arc(32, 32, 29, 0, Math.PI * 2); bCtx.fill();
    bCtx.fillStyle = 'rgba(255,255,255,0.95)'; bCtx.beginPath(); bCtx.arc(22, 21, 5.5, 0, Math.PI * 2); bCtx.fill();
    const bTex = new THREE.CanvasTexture(bCvs);
    const bMat = new THREE.SpriteMaterial({
      map: bTex, color: 0xb8f8ff, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false,
    });
    for (let i = 0; i < ventCoords.length; i++) {
      const [vx, vz] = ventCoords[i];
      const vy = ch1HeightAt(vx, vz);
      const base = this.assets.clone('ch1_hydro_vent', 0.92);
      base.position.set(vx, vy - 0.15, vz);
      base.rotation.y = i * 2.1;
      this.group.add(base);
      const bubbles = [];
      for (let k = 0; k < 12; k++) {
        const bm = new THREE.Sprite(bMat);
        bm.position.set(vx, vy + 1.2 + k * 0.65, vz);
        bm.scale.setScalar(0.32);
        this.group.add(bm);
        bubbles.push({ mesh: bm, phase: (k / 12) * 1.0, ox: (Math.random() - 0.5) * 0.55, oz: (Math.random() - 0.5) * 0.55 });
      }
      this.airVents.push({ x: vx, y: vy, z: vz, bubbles });
    }

    // B) 3 Sunken Waterproof Vésper Supply Crates across the turquoise reef!
    const crateCoords = [
      [REEF_ARCH_POS.x + 2.5, REEF_ARCH_POS.z + 1.5, 0.6],
      [VESPER_POS.x + 12.0, VESPER_POS.z - 12.0, -0.8],
      [-4.0, 82.0, 1.4],
    ];
    for (let i = 0; i < crateCoords.length; i++) {
      const [cx, cz, rot] = crateCoords[i];
      const cy = ch1HeightAt(cx, cz);
      const mesh = this.assets.clone('ch1_sunken_crate', 1.15);
      mesh.position.set(cx, cy - 0.05, cz);
      mesh.rotation.set(0.08, rot, -0.06);
      this.group.add(mesh);
      this.sunkenCrates.push({ id: `crate_${i}`, x: cx, y: cy, z: cz, mesh, opened: false });
    }
  }

  _initSonarDome() {
    // Glowing Expanding 3D Holographic Fresnel Sonar Sphere!
    const sGeo = new THREE.SphereGeometry(1.0, 32, 20);
    this.sonarMat = new THREE.ShaderMaterial({
      uniforms: {
        uColor:   { value: new THREE.Color(0x22f3ff) },
        uOpacity: { value: 0.0 },
      },
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: `
        varying vec3 vN; varying vec3 vV; varying vec3 vLocal;
        void main() {
          vLocal = position;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vN = normalize(mat3(modelMatrix) * normal);
          vV = normalize(cameraPosition - wp.xyz);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor; uniform float uOpacity;
        varying vec3 vN; varying vec3 vV; varying vec3 vLocal;
        void main() {
          float rim = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.6);
          float grid = smoothstep(0.92, 0.99, abs(sin(vLocal.y * 28.0))) * 0.45;
          float a = (rim + grid) * uOpacity;
          if (a < 0.01) discard;
          gl_FragColor = vec4(uColor * (1.2 + grid), clamp(a, 0.0, 0.85));
        }
      `,
    });
    this.sonarMesh = new THREE.Mesh(sGeo, this.sonarMat);
    this.sonarMesh.visible = false;
    this.group.add(this.sonarMesh);
  }

  /* PUBLIC: Trigger Tropical Storm or Clear Weather immediately (also callable from QA/Ep2!) */
  setWeather(mode) {
    this.weatherMode = mode === 'storm' ? 'storm' : 'clear';
    this.weatherTimer = this.weatherMode === 'storm' ? 95.0 : 210.0;
    if (this.weatherMode === 'storm') {
      this.onToast('events.storm_incoming', true);
    } else {
      this.onToast('events.storm_clearing', false);
    }
  }

  /* PUBLIC: Launch an Emergent Flaming Orbital Supply Pod right onto the beach/meadow! */
  triggerOrbitalDrop(instantLand = false) {
    if (this.activeDrops.length >= 2) return false;
    const spots = [
      [-16.0, 44.0],
      [14.0, 32.0],
      [-10.0, 26.0],
      [8.0, 48.0],
    ];
    const [tx, tz] = spots[this.activeDrops.length % spots.length];
    const ty = ch1HeightAt(tx, tz);
    const targetPos = new THREE.Vector3(tx, ty, tz);

    if (instantLand) {
      this._spawnLandedPod(targetPos);
      return true;
    }

    // Flaming Orbital Entry Meteor Capsule!
    const podMesh = this.assets.clone('ch1_orbital_pod', 1.15);
    const trailGeo = new THREE.ConeGeometry(1.1, 14.0, 10, 1, true);
    trailGeo.translate(0, 7.0, 0);
    const trailMat = new THREE.MeshBasicMaterial({
      color: 0xff7b22, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    });
    const trail = new THREE.Mesh(trailGeo, trailMat);
    podMesh.add(trail);

    const startPos = new THREE.Vector3(tx - 48, ty + 88, tz + 36);
    podMesh.position.copy(startPos);
    this.group.add(podMesh);

    this.meteorDrop = {
      mesh: podMesh, trail, trailMat, startPos, targetPos, prog: 0.0, dur: 4.2,
    };
    this.onToast('events.orbital_incoming', false);
    this.onEchoAlert('events.echo_orbital_alert');
    this.audio?.thunder?.();
    return true;
  }

  _spawnLandedPod(pos) {
    const mesh = this.assets.clone('ch1_orbital_pod', 1.15);
    mesh.position.set(pos.x, pos.y - 0.14, pos.z);
    mesh.rotation.set(0.10, Math.random() * 6.28, -0.08);
    this.group.add(mesh);

    // Tall Translucent Cyan Holographic Recovery Beacon Pillar!
    const beamGeo = new THREE.CylinderGeometry(0.22, 0.55, 38.0, 12, 1, true);
    beamGeo.translate(0, 19.0, 0);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    });
    const beacon = new THREE.Mesh(beamGeo, beamMat);
    beacon.position.set(pos.x, pos.y, pos.z);
    this.group.add(beacon);

    this.activeDrops.push({ x: pos.x, y: pos.y, z: pos.z, mesh, beacon, beamMat, looted: false });
    this.vfx?.spawnBurst?.(new THREE.Vector3(pos.x, pos.y + 0.5, pos.z), 'dust', 18);
    this.vfx?.spawnBurst?.(new THREE.Vector3(pos.x, pos.y + 0.8, pos.z), 'spark', 16);
    this.onShake(0.45);
  }

  /* PUBLIC: ECHO Active 3D Holographic Sonar Pulse [Q]! */
  triggerSonar(origin, echoRepaired = false) {
    if (this.sonarCooldown > 0) return false;
    this.sonarCooldown = 6.5;
    this.sonarActive = true;
    this.sonarRadius = 0.8;
    this.sonarMaxRadius = echoRepaired ? 82.0 : 42.0;
    this.sonarOrigin.copy(origin);
    this.sonarMesh.position.set(origin.x, origin.y + 1.0, origin.z);
    this.sonarMesh.visible = true;

    this.audio?.sonarPing?.();
    this.onToast('events.sonar_pulse', false);

    // Spawn luminous 3D ping diamonds over nearby treasures, orbital pods, cave crystals & threats!
    this._clearSonarPings();
    const candidates = [];
    for (const cr of this.sunkenCrates) if (!cr.opened) candidates.push({ pos: new THREE.Vector3(cr.x, cr.y + 1.2, cr.z), col: 0x38bdf8 });
    for (const dr of this.activeDrops)  if (!dr.looted) candidates.push({ pos: new THREE.Vector3(dr.x, dr.y + 2.2, dr.z), col: 0xfacc15 });
    candidates.push({ pos: new THREE.Vector3(CAVE_POS.x, ch1HeightAt(CAVE_POS.x, CAVE_POS.z) + 3.2, CAVE_POS.z), col: 0x22d3ee });
    for (const a of (this.survival?.fauna || [])) {
      if (a.state !== 'dead' && a.mesh.visible && a.species === 'night_prowler') {
        candidates.push({ pos: new THREE.Vector3(a.pos.x, a.pos.y + 1.8, a.pos.z), col: 0xef4444 });
      }
    }
    const pGeo = new THREE.OctahedronGeometry(0.45, 0);
    for (const c of candidates) {
      if (c.pos.distanceTo(origin) > this.sonarMaxRadius + 15) continue;
      const mat = new THREE.MeshBasicMaterial({ color: c.col, transparent: true, opacity: 0.92, depthTest: false });
      const m = new THREE.Mesh(pGeo, mat);
      m.position.copy(c.pos);
      m.renderOrder = 15;
      this.group.add(m);
      this.sonarPings.push({ mesh: m, mat, baseY: c.pos.y, age: 0, life: 6.0 });
    }
    return true;
  }

  _clearSonarPings() {
    for (const p of this.sonarPings) {
      this.group.remove(p.mesh);
      p.mat.dispose();
    }
    this.sonarPings = [];
  }

  /* Context-sensitive [E] interaction for Orbital Drops & Sunken Reef Supply Crates! */
  getNearestInteractable(pos) {
    for (const dr of this.activeDrops) {
      if (!dr.looted && Math.hypot(dr.x - pos.x, dr.z - pos.z) < 3.8) {
        return { kind: 'orbital_pod', target: dr, key: 'interact.salvage_pod' };
      }
    }
    for (const cr of this.sunkenCrates) {
      if (!cr.opened && Math.hypot(cr.x - pos.x, cr.z - pos.z) < 3.5 && Math.abs(cr.y - pos.y) < 3.2) {
        return { kind: 'sunken_crate', target: cr, key: 'interact.open_crate' };
      }
    }
    return null;
  }

  interact(item, playerPos) {
    if (!item) return false;
    if (item.kind === 'orbital_pod' && !item.target.looted) {
      const dr = item.target;
      dr.looted = true;
      dr.beacon.visible = false;
      this.audio?.buildComplete?.();
      this.vfx?.spawnBurst?.(new THREE.Vector3(dr.x, dr.y + 1.0, dr.z), 'cyan', 18);
      this.vfx?.spawnFloatingText?.(new THREE.Vector3(dr.x, dr.y + 2.2, dr.z), '+SUPPLY CACHE!', 'tame');
      const p = new THREE.Vector3(dr.x, dr.y + 1.1, dr.z);
      this.harvest.spawnDrop('wood', 4, p.clone(), true);
      this.harvest.spawnDrop('stone', 4, p.clone(), true);
      this.harvest.spawnDrop('meat_cooked', 2, p.clone(), true);
      this.harvest.spawnDrop('fiber', 4, p.clone(), true);
      this.onToast('events.orbital_looted', false);
      return true;
    }
    if (item.kind === 'sunken_crate' && !item.target.opened) {
      const cr = item.target;
      cr.opened = true;
      cr.mesh.scale.multiplyScalar(0.88);
      this.audio?.orbPickup?.();
      this.vfx?.spawnBurst?.(new THREE.Vector3(cr.x, cr.y + 0.6, cr.z), 'splash', 16);
      this.vfx?.spawnFloatingText?.(new THREE.Vector3(cr.x, cr.y + 1.4, cr.z), '+REEF SALVAGE!', 'tame');
      this.survival.addItem('stone', 4);
      this.survival.addItem('fiber', 4);
      this.survival.addItem('coconut', 2);
      this.onToast('events.crate_opened', false);
      return true;
    }
    return false;
  }

  update(dt, elapsed, dayNight, playerPos, underwater) {
    // 1) Dynamic Tropical Weather Cycle + 3D Rain + Lightning Flashes!
    this.weatherTimer -= dt;
    if (this.weatherTimer <= 0) {
      this.setWeather(this.weatherMode === 'clear' ? 'storm' : 'clear');
    }
    const targetStorm = this.weatherMode === 'storm' ? 1.0 : 0.0;
    this.stormIntensity = THREE.MathUtils.lerp(this.stormIntensity, targetStorm, Math.min(1, dt * 0.45));

    if (this.stormIntensity > 0.03 && !underwater) {
      this.rainLines.visible = true;
      this.rainMat.opacity = this.stormIntensity * 0.62;
      const arr = this.rainLines.geometry.attributes.position.array;
      const N = this._rainBase.length / 3;
      const fallSpd = 21.0 + this.stormIntensity * 8.0;
      const windX = -3.8 * this.stormIntensity;
      for (let i = 0; i < N; i++) {
        let rx = this._rainBase[i * 3] + windX * dt;
        let ry = this._rainBase[i * 3 + 1] - fallSpd * dt;
        let rz = this._rainBase[i * 3 + 2] - 1.2 * dt;
        if (ry < -1.0) { ry += 18.0; rx = (Math.random() - 0.5) * 34; rz = (Math.random() - 0.5) * 34; }
        this._rainBase[i * 3] = rx; this._rainBase[i * 3 + 1] = ry; this._rainBase[i * 3 + 2] = rz;
        const wx = playerPos.x + rx, wy = playerPos.y + ry, wz = playerPos.z + rz;
        arr[i * 6] = wx; arr[i * 6 + 1] = wy; arr[i * 6 + 2] = wz;
        arr[i * 6 + 3] = wx - 0.22; arr[i * 6 + 4] = wy - 1.05; arr[i * 6 + 5] = wz - 0.08;
      }
      this.rainLines.geometry.attributes.position.needsUpdate = true;

      // Atmospheric storm darkening & periodic dramatic lightning flash + thunder!
      this.scene.fog.density = Math.max(this.scene.fog.density, 0.0032 + this.stormIntensity * 0.0052);
      this.lightningTimer -= dt;
      if (this.lightningTimer <= 0 && this.stormIntensity > 0.55) {
        this.lightningTimer = 7.5 + Math.random() * 10.0;
        this.lightningFlash = 1.0;
        this.audio?.thunder?.();
        this.onShake(0.18);
      }

      // Real survival gameplay hooks during Tropical Storm!
      if (this.stormIntensity > 0.65 && this.survival) {
        // Rain gently hydrates & cools pilot!
        this.survival.vitals.thirst = Math.min(100, this.survival.vitals.thirst + dt * 1.4);
        // Heavy downpour douses UNROOFED campfires (gives real purpose to building a roofed shelter!)
        for (const cf of this.survival.campfires) {
          if (cf.lit && !this.survival.isInsideShelter(new THREE.Vector3(cf.x, cf.y, cf.z))) {
            cf.fuel = Math.max(0, cf.fuel - dt * 16.0);
          }
        }
      }
    } else {
      this.rainLines.visible = false;
    }

    if (this.lightningFlash > 0) {
      this.lightningFlash = Math.max(0, this.lightningFlash - dt * 4.8);
      const pulse = this.lightningFlash > 0.5 ? 1.0 : (this.lightningFlash > 0.25 ? 0.25 : this.lightningFlash * 3.0);
      this.lightningLight.intensity = pulse * 6.5;
    } else {
      this.lightningLight.intensity = 0.0;
    }

    // 2) Emergent Orbital Supply Drop descent & beacon pulse
    this.orbitalTimer -= dt;
    if (this.orbitalTimer <= 0 && this.activeDrops.length === 0 && !this.meteorDrop) {
      this.orbitalTimer = 320.0;
      this.triggerOrbitalDrop(false);
    }
    if (this.meteorDrop) {
      const m = this.meteorDrop;
      m.prog += dt / m.dur;
      const t = Math.min(1.0, m.prog);
      const ease = t * t;
      m.mesh.position.lerpVectors(m.startPos, m.targetPos, ease);
      m.mesh.lookAt(m.targetPos);
      m.mesh.rotateX(-Math.PI * 0.5);
      if (Math.random() < 0.6) this.vfx?.spawnBurst?.(m.mesh.position, 'fire', 2);
      if (t >= 1.0) {
        this.group.remove(m.mesh);
        m.trailMat.dispose();
        this.meteorDrop = null;
        this._spawnLandedPod(m.targetPos);
      }
    }
    for (const dr of this.activeDrops) {
      if (!dr.looted && dr.beacon.visible) {
        dr.beamMat.opacity = 0.20 + 0.14 * Math.sin(elapsed * 3.8);
      }
    }

    // 3) Underwater Reef Thermal O2 Bubble Vents (Subnautica dive recharge!)
    for (const v of this.airVents) {
      for (const b of v.bubbles) {
        b.phase += dt * 0.28;
        if (b.phase >= 1.0) b.phase -= 1.0;
        const h = b.phase * 7.5;
        b.mesh.position.set(
          v.x + b.ox + Math.sin(elapsed * 2.5 + h) * 0.22,
          Math.min(WATER_LEVEL - 0.25, v.y + 0.35 + h),
          v.z + b.oz + Math.cos(elapsed * 2.1 + h) * 0.22
        );
        b.mesh.scale.setScalar(0.22 + b.phase * 0.28);
      }
      if (underwater && this.survival && Math.hypot(playerPos.x - v.x, playerPos.z - v.z) < 2.8) {
        this.survival.vitals.oxygen = Math.min(100, this.survival.vitals.oxygen + dt * 26.0);
      }
    }

    // 4) ECHO Active 3D Holographic Sonar Wave [Q]
    if (this.sonarCooldown > 0) this.sonarCooldown = Math.max(0, this.sonarCooldown - dt);
    if (this.sonarActive) {
      this.sonarRadius += dt * 36.0;
      const frac = this.sonarRadius / this.sonarMaxRadius;
      if (frac >= 1.0) {
        this.sonarActive = false;
        this.sonarMesh.visible = false;
        if (this.world?.terrainUniforms?.uSonarStrength) this.world.terrainUniforms.uSonarStrength.value = 0.0;
      } else {
        this.sonarMesh.scale.setScalar(this.sonarRadius);
        this.sonarMat.uniforms.uOpacity.value = (1.0 - frac) * 0.58;
        if (this.world?.terrainUniforms?.uSonarCenter) {
          this.world.terrainUniforms.uSonarCenter.value.copy(this.sonarOrigin);
          this.world.terrainUniforms.uSonarRadius.value = this.sonarRadius;
          this.world.terrainUniforms.uSonarStrength.value = (1.0 - frac);
        }
      }
    }
    for (let i = this.sonarPings.length - 1; i >= 0; i--) {
      const p = this.sonarPings[i];
      p.age += dt;
      if (p.age >= p.life) {
        this.group.remove(p.mesh);
        p.mat.dispose();
        this.sonarPings.splice(i, 1);
      } else {
        p.mesh.rotation.y += dt * 2.6;
        p.mesh.position.y = p.baseY + Math.sin(elapsed * 4.5 + i) * 0.25;
        p.mat.opacity = Math.min(0.95, (1.0 - p.age / p.life) * 2.2);
      }
    }
  }
}
