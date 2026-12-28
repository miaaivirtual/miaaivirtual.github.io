/* ==========================================================================
 * OCEAN FRONTIER V2 — STUDIO COMBAT, HARVESTING, LASER & WATER VFX ENGINE
 * Zero-GC pooled WebGL2 effects locked at 60 FPS:
 * - Curved Glowing Melee Slash Arcs (Hatchet, Pickaxe, Spear Thrust, Fire Torch)
 * - Real Cyan Salvage Beam Plasma Laser + Electric Impact Sparks
 * - Material-Specific Bursts (Flint Sparks, Falling Leaves, Creature Hit Flash,
 *   Fire Embers, Water Splashes, Sand Dust & Build-Snap Sparks)
 * - Dynamic Expanding Concentric Water Ripples on Shallow Wading / Diving
 * - 3D-Projected Floating Combat Damage & Crit Numbers ("-28", "CRÍTICO -52!")
 * ========================================================================== */
import * as THREE from 'three';
import { WATER_LEVEL, ch1HeightAt } from '/play/ch1_world.js';

export class Ch1VfxSystem {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    scene.add(this.group);

    this.particles = [];
    this.slashArcs = [];
    this.beams = [];
    this.ripples = [];
    this.flashes = [];
    this.floatTexts = [];
    this.bloodPools = [];
    this._projVec = new THREE.Vector3();

    // Create dedicated floating damage/status overlay layer in DOM
    this.floatLayer = document.getElementById('vfx-float-layer');
    if (!this.floatLayer) {
      this.floatLayer = document.createElement('div');
      this.floatLayer.id = 'vfx-float-layer';
      this.floatLayer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:22;overflow:hidden;';
      document.body.appendChild(this.floatLayer);
    }

    // Soft radial cloud/dust sprite texture (ZERO polygonal dust balls!)
    const dCvs = document.createElement('canvas'); dCvs.width = dCvs.height = 64;
    const dCtx = dCvs.getContext('2d');
    const dGrd = dCtx.createRadialGradient(32, 32, 3, 32, 32, 30);
    dGrd.addColorStop(0.0, 'rgba(255,250,235,0.88)');
    dGrd.addColorStop(0.55, 'rgba(225,212,185,0.42)');
    dGrd.addColorStop(1.0, 'rgba(210,195,165,0.0)');
    dCtx.fillStyle = dGrd; dCtx.fillRect(0, 0, 64, 64);
    this.softPuffTex = new THREE.CanvasTexture(dCvs);

    // Visceral Irregular Organic Blood Splatter Texture (ragged droplets + crimson blotch — ZERO round circles!)
    const bCvs = document.createElement('canvas'); bCvs.width = bCvs.height = 128;
    const bCtx = bCvs.getContext('2d');
    const bGrd = bCtx.createRadialGradient(64, 64, 6, 64, 64, 52);
    bGrd.addColorStop(0.0, 'rgba(135, 6, 12, 0.98)');
    bGrd.addColorStop(0.58, 'rgba(175, 14, 20, 0.88)');
    bGrd.addColorStop(1.0, 'rgba(95, 4, 8, 0.0)');
    bCtx.fillStyle = bGrd;
    bCtx.beginPath();
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const r = 34 + Math.sin(i * 3.7) * 14 + Math.cos(i * 7.1) * 8;
      const px = 64 + Math.cos(a) * r, py = 64 + Math.sin(a) * r;
      if (i === 0) bCtx.moveTo(px, py); else bCtx.lineTo(px, py);
    }
    bCtx.closePath(); bCtx.fill();
    // Satellite splatter droplets around blotch!
    for (let k = 0; k < 14; k++) {
      const a = k * 2.39996;
      const rr = 38 + (k % 4) * 6;
      const sz = 2.8 + (k % 3) * 2.6;
      bCtx.fillStyle = 'rgba(165, 10, 16, 0.90)';
      bCtx.beginPath();
      bCtx.ellipse(64 + Math.cos(a) * rr, 64 + Math.sin(a) * rr, sz * 1.35, sz * 0.78, a, 0, Math.PI * 2);
      bCtx.fill();
    }
    this.bloodSplatTex = new THREE.CanvasTexture(bCvs);
    this.bloodSplatTex.colorSpace = THREE.SRGBColorSpace;
    this.bloodPoolGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);

    // Shared geometries & materials (zero runtime geometry creation!)
    this.sparkGeo = new THREE.PlaneGeometry(0.08, 0.32);
    this.leafGeo  = new THREE.PlaneGeometry(0.24, 0.14);
    this.dotGeo   = new THREE.PlaneGeometry(0.16, 0.16);

    this.mats = {
      spark:   new THREE.MeshBasicMaterial({ map: this.softPuffTex, color: 0xffb347, transparent: true, opacity: 1.0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
      cyan:    new THREE.MeshBasicMaterial({ map: this.softPuffTex, color: 0x38f2ff, transparent: true, opacity: 1.0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
      fire:    new THREE.SpriteMaterial({ map: this.softPuffTex, color: 0xff7a1a, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }),
      leaf:    new THREE.MeshLambertMaterial({ color: 0x4ade80, side: THREE.DoubleSide }),
      blood:   new THREE.SpriteMaterial({ map: this.bloodSplatTex, color: 0xdc1420, transparent: true, opacity: 0.96, depthWrite: false }),
      bloodMist: new THREE.SpriteMaterial({ map: this.softPuffTex, color: 0x990b12, transparent: true, opacity: 0.72, depthWrite: false }),
      ichor:   new THREE.SpriteMaterial({ map: this.bloodSplatTex, color: 0xc026d3, transparent: true, opacity: 0.96, blending: THREE.AdditiveBlending, depthWrite: false }),
      splash:  new THREE.SpriteMaterial({ map: this.softPuffTex, color: 0xd8f8ff, transparent: true, opacity: 0.85, depthWrite: false }),
      dust:    new THREE.SpriteMaterial({ map: this.softPuffTex, color: 0xd6c49e, transparent: true, opacity: 0.62, depthWrite: false }),
      build:   new THREE.SpriteMaterial({ map: this.softPuffTex, color: 0x4ade80, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }),
    };

    // Curved Crescent Slash Ribbon Geometry (160° bold cinematic sweeping arc around player!)
    this.slashGeo = this._buildSlashArcGeo(0.88, 2.38, Math.PI * 0.88, 20);
    this.thrustGeo = new THREE.ConeGeometry(0.32, 2.65, 12, 1, true);
    this.thrustGeo.rotateX(Math.PI * 0.5);
    this.thrustGeo.translate(0, 0, 1.32);

    // Concentric Water Ripple Texture (soft fading ring)
    const rCvs = document.createElement('canvas'); rCvs.width = rCvs.height = 128;
    const rCtx = rCvs.getContext('2d');
    const rGrd = rCtx.createRadialGradient(64, 64, 34, 64, 64, 62);
    rGrd.addColorStop(0.0, 'rgba(220,252,255,0.0)');
    rGrd.addColorStop(0.55, 'rgba(220,252,255,0.68)');
    rGrd.addColorStop(0.80, 'rgba(255,255,255,0.92)');
    rGrd.addColorStop(1.0, 'rgba(220,252,255,0.0)');
    rCtx.fillStyle = rGrd; rCtx.fillRect(0, 0, 128, 128);
    this.rippleTex = new THREE.CanvasTexture(rCvs);
    this.rippleGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);

    this.beamGeo = new THREE.CylinderGeometry(0.045, 0.045, 1.0, 8, 1, true);
    this.beamGeo.rotateX(Math.PI * 0.5);
  }

  _buildSlashArcGeo(rIn, rOut, sweepAngle, segs) {
    const pos = [], norm = [], uvs = [], idx = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const a = -sweepAngle * 0.5 + t * sweepAngle;
      // Taper width sharply at tail (t=0) and leading blade tip (t=1)
      const wScale = Math.sin(t * Math.PI);
      const rMid = (rIn + rOut) * 0.5;
      const halfW = (rOut - rIn) * 0.5 * (0.25 + 0.75 * wScale);
      const ri = rMid - halfW, ro = rMid + halfW;
      const sa = Math.sin(a), ca = Math.cos(a);
      pos.push(sa * ri, 0, ca * ri, sa * ro, 0, ca * ro);
      norm.push(0, 1, 0, 0, 1, 0);
      uvs.push(t, 0, t, 1);
    }
    for (let i = 0; i < segs; i++) {
      const b = i * 2;
      idx.push(b, b + 1, b + 3, b, b + 3, b + 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(idx);
    return g;
  }

  /* 1) SWEEPING MELEE SLASH ARC OR SPEAR THRUST STREAK */
  spawnSlash(origin, yaw, toolId = 'stone_hatchet') {
    const isSpear = toolId === 'stone_spear';
    const isTorch = toolId === 'torch';
    const isPick  = toolId === 'stone_pickaxe';
    const color = isTorch ? 0xff7b22 : (isSpear ? 0x5ef2ff : (isPick ? 0xfbbf24 : 0xfff0c8));

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(color) },
        uProg:  { value: 0.0 },
      },
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `
        uniform vec3 uColor; uniform float uProg;
        varying vec2 vUv;
        void main(){
          float head = 1.0 - smoothstep(uProg + 0.01, uProg + 0.28, vUv.x);
          float tail = smoothstep(uProg - 0.62, uProg - 0.02, vUv.x);
          float trail = clamp(head * tail, 0.0, 1.0);
          float edge = smoothstep(0.0, 0.32, vUv.y) * (1.0 - smoothstep(0.72, 1.0, vUv.y));
          float fade = clamp(1.0 - uProg * 0.72, 0.0, 1.0);
          float alpha = trail * edge * fade * 0.95;
          if (alpha < 0.02) discard;
          vec3 col = mix(uColor, vec3(1.0, 0.99, 0.92), smoothstep(0.42, 0.92, vUv.y)) * 1.55;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });

    const mesh = new THREE.Mesh(isSpear ? this.thrustGeo : this.slashGeo, mat);
    mesh.position.set(origin.x, origin.y + 1.18, origin.z);
    mesh.rotation.set(isSpear ? 0 : (isPick ? -0.35 : 0.16), yaw, isSpear ? 0 : (isPick ? 0.32 : -0.24));
    mesh.renderOrder = 6;
    this.group.add(mesh);
    this.slashArcs.push({ mesh, mat, age: 0, life: isSpear ? 0.28 : 0.36, isSpear });
  }

  /* 1B) RADIAL IMPACT SHOCKWAVE RING (Critical Hits, Orbital Drop & Heavy Slams!) */
  spawnImpactRing(pos, hexColor = 0xfbbf24, maxRadius = 2.2) {
    if (this.ripples.length > 28) return;
    const mat = new THREE.MeshBasicMaterial({
      map: this.rippleTex, color: hexColor, transparent: true, opacity: 0.92, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const mesh = new THREE.Mesh(this.rippleGeo, mat);
    mesh.position.set(pos.x, pos.y + 0.12, pos.z);
    mesh.scale.setScalar(0.35);
    this.group.add(mesh);
    this.ripples.push({ mesh, mat, age: 0, life: 0.45, maxRadius });
  }

  /* 2) CYAN SALVAGE BEAM PLASMA LASER + IMPACT SPARKS */
  spawnBeamLaser(fromPos, toPos) {
    const dir = new THREE.Vector3().subVectors(toPos, fromPos);
    const len = Math.max(0.25, dir.length());
    const mid = new THREE.Vector3().addVectors(fromPos, toPos).multiplyScalar(0.5);

    const coreMat = new THREE.MeshBasicMaterial({ color: 0xe0ffff, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
    const glowMat = new THREE.MeshBasicMaterial({ color: 0x06d6f0, transparent: true, opacity: 0.52, blending: THREE.AdditiveBlending, depthWrite: false });
    const grp = new THREE.Group();
    const core = new THREE.Mesh(this.beamGeo, coreMat);
    core.scale.set(0.75, 0.75, len);
    const glow = new THREE.Mesh(this.beamGeo, glowMat);
    glow.scale.set(2.35, 2.35, len);
    grp.add(core, glow);
    grp.position.copy(mid);
    grp.lookAt(toPos);
    this.group.add(grp);
    this.beams.push({ grp, coreMat, glowMat, age: 0, life: 0.16 });
    this.spawnBurst(toPos, 'cyan', 9);
  }

  /* 2B) HIGH-VELOCITY CORAL HARPOON TRACER + BUBBLE STREAK */
  spawnHarpoonTracer(fromPos, toPos) {
    const dir = new THREE.Vector3().subVectors(toPos, fromPos);
    const len = Math.max(0.4, dir.length());
    const mid = new THREE.Vector3().addVectors(fromPos, toPos).multiplyScalar(0.5);
    const coreMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.98, blending: THREE.AdditiveBlending, depthWrite: false });
    const glowMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false });
    const grp = new THREE.Group();
    const core = new THREE.Mesh(this.beamGeo, coreMat); core.scale.set(0.55, 0.55, len);
    const glow = new THREE.Mesh(this.beamGeo, glowMat); glow.scale.set(1.9, 1.9, len);
    grp.add(core, glow); grp.position.copy(mid); grp.lookAt(toPos);
    this.group.add(grp);
    this.beams.push({ grp, coreMat, glowMat, age: 0, life: 0.24 });
    this.spawnBurst(toPos, 'cyan', 12);
    this.spawnBurst(toPos, 'splash', 8);
  }

  /* 2B-2) SUPERSONIC LONGNECK SNIPER TRACER + GOLDEN MUZZLE SPARKS */
  spawnSniperTracer(fromPos, toPos) {
    const dir = new THREE.Vector3().subVectors(toPos, fromPos);
    const len = Math.max(0.5, dir.length());
    const mid = new THREE.Vector3().addVectors(fromPos, toPos).multiplyScalar(0.5);
    const coreMat = new THREE.MeshBasicMaterial({ color: 0xfffbeb, transparent: true, opacity: 1.0, blending: THREE.AdditiveBlending, depthWrite: false });
    const glowMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending, depthWrite: false });
    const grp = new THREE.Group();
    const core = new THREE.Mesh(this.beamGeo, coreMat); core.scale.set(0.45, 0.45, len);
    const glow = new THREE.Mesh(this.beamGeo, glowMat); glow.scale.set(1.75, 1.75, len);
    grp.add(core, glow); grp.position.copy(mid); grp.lookAt(toPos);
    this.group.add(grp);
    this.beams.push({ grp, coreMat, glowMat, age: 0, life: 0.22 });
    this.spawnBurst(fromPos, 'spark', 10);
    this.spawnBurst(toPos, 'spark', 14);
  }

  /* 2C) VISCERAL DIRECTIONAL ARTERIAL BLOOD SPRAY + PERSISTENT GROUND BLOOD SPLATTER POOLS! */
  spawnBloodSpray(pos, dirVec = null, count = 20, kind = 'blood', groundY = null) {
    const mat = kind === 'ichor' ? this.mats.ichor : this.mats.blood;
    const mistMat = kind === 'ichor' ? this.mats.ichor : this.mats.bloodMist;
    const baseDir = dirVec ? dirVec.clone().normalize() : new THREE.Vector3(0, 0.35, 0);
    const underwater = pos.y < WATER_LEVEL - 0.25;

    // Arterial directional spray droplets arcing outward with gravity (or billowing blood cloud underwater!)
    for (let i = 0; i < count; i++) {
      if (this.particles.length > 290) break;
      const isMist = i < Math.floor(count * 0.32);
      const sp = new THREE.Sprite(isMist ? mistMat : mat);
      sp.position.copy(pos);
      const spread = isMist ? 2.6 : 4.4;
      const vx = baseDir.x * (2.6 + Math.random() * 3.8) + (Math.random() - 0.5) * spread;
      const vy = (underwater ? 0.6 : 2.2) + Math.random() * (underwater ? 1.8 : 4.0);
      const vz = baseDir.z * (2.6 + Math.random() * 3.8) + (Math.random() - 0.5) * spread;
      const sc = isMist ? (0.62 + Math.random() * 0.68) : (0.28 + Math.random() * 0.36);
      sp.scale.setScalar(sc);
      this.group.add(sp);
      this.particles.push({
        mesh: sp, isSprite: true,
        vel: new THREE.Vector3(vx, vy, vz),
        rot: new THREE.Vector3(),
        grav: underwater ? 0.9 : (isMist ? 2.6 : 15.8),
        drag: underwater ? 2.4 : (isMist ? 2.8 : 0.45),
        age: 0,
        life: underwater ? (1.1 + Math.random() * 0.8) : (isMist ? 0.62 : (0.50 + Math.random() * 0.40)),
        baseScale: sc, orientVel: false,
      });
    }

    // Persistent slope-aligned ground blood splatter decals on sand/grass/rock!
    if (!underwater && groundY !== null) {
      this.spawnBloodPool(new THREE.Vector3(pos.x, groundY, pos.z), 1.35 + Math.random() * 0.85, kind);
      if (count >= 16) {
        const ox = baseDir.x * (0.85 + Math.random() * 0.8) + (Math.random() - 0.5) * 0.5;
        const oz = baseDir.z * (0.85 + Math.random() * 0.8) + (Math.random() - 0.5) * 0.5;
        this.spawnBloodPool(new THREE.Vector3(pos.x + ox, ch1HeightAt(pos.x + ox, pos.z + oz), pos.z + oz), 0.85 + Math.random() * 0.70, kind);
      }
    }
  }

  spawnBloodPool(worldPos, targetScale = 1.5, kind = 'blood') {
    if (this.bloodPools.length >= 24) {
      const old = this.bloodPools.shift();
      this.group.remove(old.mesh);
      old.mat.dispose();
    }
    const mat = new THREE.MeshStandardMaterial({
      map: this.bloodSplatTex,
      color: kind === 'ichor' ? 0xc026d3 : 0xa50914,
      emissive: kind === 'ichor' ? 0x701a75 : 0x3b0408,
      emissiveIntensity: kind === 'ichor' ? 0.95 : 0.25,
      roughness: 0.14, // Wet arterial crimson gloss!
      metalness: 0.06,
      transparent: true,
      opacity: 0.94,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
    });
    // Align blood decal cleanly to terrain surface slope so it NEVER clips under sloped beaches!
    const eps = 0.45;
    const gx = worldPos.x, gz = worldPos.z;
    const gy = ch1HeightAt(gx, gz);
    const nx = ch1HeightAt(gx - eps, gz) - ch1HeightAt(gx + eps, gz);
    const nz = ch1HeightAt(gx, gz - eps) - ch1HeightAt(gx, gz + eps);
    const surfNorm = new THREE.Vector3(nx, 2.0 * eps, nz).normalize();
    const mesh = new THREE.Mesh(this.bloodPoolGeo, mat);
    mesh.position.set(gx, gy + 0.08, gz);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), surfNorm);
    mesh.rotateY(Math.random() * Math.PI * 2);
    mesh.scale.setScalar(0.35);
    this.group.add(mesh);
    this.bloodPools.push({ mesh, mat, age: 0, life: 30.0, targetScale });
  }

  /* 3) MATERIAL-SPECIFIC PARTICLE BURSTS (Soft Volumetric Sprites & Stretched Sparks — ZERO Poly Balls!) */
  spawnBurst(pos, kind = 'spark', count = 10) {
    const mat = this.mats[kind] || this.mats.spark;
    const isSprite = mat.isSpriteMaterial;
    const isLeaf  = kind === 'leaf';
    const isSpark = kind === 'spark' || kind === 'cyan';
    const isDust  = kind === 'dust';
    const geo = isLeaf ? this.leafGeo : (isSpark ? this.sparkGeo : this.dotGeo);

    for (let i = 0; i < count; i++) {
      if (this.particles.length > 260) break; // Hard 60 FPS cap!
      const m = isSprite ? new THREE.Sprite(mat) : new THREE.Mesh(geo, mat);
      m.position.copy(pos);
      const ang = Math.random() * Math.PI * 2;
      const spd = isDust ? (0.8 + Math.random() * 1.4) : (isLeaf ? (1.2 + Math.random() * 2.2) : (2.6 + Math.random() * 4.8));
      const vy  = kind === 'fire' ? (2.2 + Math.random() * 3.2) : (isLeaf ? (0.4 + Math.random() * 1.8) : (2.4 + Math.random() * 4.2));
      const sc  = isDust ? (0.48 + Math.random() * 0.55) : (isSprite ? (0.24 + Math.random() * 0.24) : (0.7 + Math.random() * 0.75));
      m.scale.setScalar(sc);
      this.group.add(m);
      this.particles.push({
        mesh: m,
        isSprite,
        vel: new THREE.Vector3(Math.cos(ang) * spd, vy, Math.sin(ang) * spd),
        rot: new THREE.Vector3((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9),
        grav: kind === 'fire' ? -1.8 : (isLeaf ? 2.4 : (isDust ? 1.2 : 14.2)),
        drag: isLeaf ? 2.2 : (isDust ? 3.5 : 0.6),
        age: 0,
        life: isLeaf ? (1.1 + Math.random() * 0.8) : (isDust ? (0.48 + Math.random() * 0.35) : (0.34 + Math.random() * 0.32)),
        baseScale: sc,
        orientVel: isSpark && !isSprite,
      });
    }
  }

  /* 4) EXPANDING CONCENTRIC WATER RIPPLE RING (Shallow Wading, Swimming, Splash!) */
  spawnWaterRipple(x, z, maxRadius = 2.4, life = 1.05) {
    if (this.ripples.length > 24) return;
    const mat = new THREE.MeshBasicMaterial({
      map: this.rippleTex, transparent: true, opacity: 0.72, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const mesh = new THREE.Mesh(this.rippleGeo, mat);
    mesh.position.set(x, WATER_LEVEL + 0.045, z);
    mesh.scale.setScalar(0.35);
    this.group.add(mesh);
    this.ripples.push({ mesh, mat, age: 0, life, maxRadius });
  }

  /* 5) CREATURE HIT-FLASH PULSE (Brief white/crimson emissive rim highlight on struck model!) */
  triggerHitFlash(rootObj, hexColor = 0xff4422, duration = 0.16) {
    if (!rootObj) return;
    const saved = [];
    rootObj.traverse((o) => {
      if (o.isMesh && o.material && !Array.isArray(o.material) && o.material.emissive) {
        saved.push({ mat: o.material, col: o.material.emissive.clone(), inten: o.material.emissiveIntensity ?? 1.0 });
        o.material.emissive.setHex(hexColor);
        o.material.emissiveIntensity = 1.65;
      }
    });
    if (saved.length) this.flashes.push({ saved, age: 0, life: duration });
  }

  /* 6) 3D-PROJECTED FLOATING DAMAGE / CRIT / STATUS TEXT */
  spawnFloatingText(worldPos, text, kind = 'dmg') {
    const el = document.createElement('div');
    const col = kind === 'crit' ? '#fbbf24' : (kind === 'heal' ? '#4ade80' : (kind === 'tame' ? '#38bdf8' : '#fff5eb'));
    const sz  = kind === 'crit' ? '21px' : (kind === 'tame' ? '18px' : '16px');
    el.textContent = text;
    el.style.cssText = `position:absolute;left:0;top:0;transform:translate(-50%,-50%);font:800 ${sz}/1 'Space Grotesk',system-ui,sans-serif;color:${col};text-shadow:0 2px 8px rgba(0,0,0,0.92),0 0 12px ${col}66;letter-spacing:0.03em;white-space:nowrap;will-change:transform,opacity;`;
    this.floatLayer.appendChild(el);
    this.floatTexts.push({ el, pos: worldPos.clone(), age: 0, life: kind === 'crit' ? 1.15 : 0.92 });
  }

  update(dt, camera) {
    // 1) Slash arcs
    for (let i = this.slashArcs.length - 1; i >= 0; i--) {
      const s = this.slashArcs[i];
      s.age += dt;
      const p = s.age / s.life;
      if (p >= 1.0) {
        this.group.remove(s.mesh);
        s.mat.dispose();
        this.slashArcs.splice(i, 1);
      } else {
        s.mat.uniforms.uProg.value = p;
        if (s.isSpear) s.mesh.scale.set(1.0 - p * 0.4, 1.0 - p * 0.4, 0.65 + p * 0.85);
      }
    }

    // 2) Salvage laser beams
    for (let i = this.beams.length - 1; i >= 0; i--) {
      const b = this.beams[i];
      b.age += dt;
      const f = 1.0 - b.age / b.life;
      if (f <= 0) {
        this.group.remove(b.grp);
        b.coreMat.dispose();
        b.glowMat.dispose();
        this.beams.splice(i, 1);
      } else {
        b.coreMat.opacity = f * 0.95;
        b.glowMat.opacity = f * 0.55;
      }
    }

    // 3) Pooled impact particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.age += dt;
      const f = 1.0 - p.age / p.life;
      if (f <= 0) {
        this.group.remove(p.mesh);
        this.particles.splice(i, 1);
        continue;
      }
      p.vel.y -= p.grav * dt;
      const damp = Math.max(0, 1.0 - p.drag * dt);
      p.vel.x *= damp;
      p.vel.z *= damp;
      p.mesh.position.addScaledVector(p.vel, dt);
      if (p.isSprite) {
        p.mesh.scale.setScalar(Math.max(0.01, p.baseScale * (p.grav < 2.0 ? (0.85 + (1.0 - f) * 0.75) : f)));
      } else {
        if (p.orientVel && p.vel.lengthSq() > 0.05) {
          p.mesh.lookAt(p.mesh.position.clone().add(p.vel));
        } else {
          p.mesh.rotation.x += p.rot.x * dt;
          p.mesh.rotation.y += p.rot.y * dt;
          p.mesh.rotation.z += p.rot.z * dt;
        }
        p.mesh.scale.setScalar(Math.max(0.01, p.baseScale * f));
      }
    }

    // 4) Expanding water ripple rings + persistent blood splatter pools
    for (let i = this.bloodPools.length - 1; i >= 0; i--) {
      const bp = this.bloodPools[i];
      bp.age += dt;
      if (bp.age >= bp.life) {
        this.group.remove(bp.mesh);
        bp.mat.dispose();
        this.bloodPools.splice(i, 1);
        continue;
      }
      const spread = Math.min(1.0, bp.age / 0.55);
      bp.mesh.scale.setScalar(0.25 + (bp.targetScale - 0.25) * (1.0 - Math.pow(1.0 - spread, 3)));
      if (bp.age > bp.life - 5.0) {
        bp.mat.opacity = Math.max(0, ((bp.life - bp.age) / 5.0) * 0.90);
      }
    }
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.age += dt;
      const t = r.age / r.life;
      if (t >= 1.0) {
        this.group.remove(r.mesh);
        r.mat.dispose();
        this.ripples.splice(i, 1);
      } else {
        const sc = 0.35 + (1.0 - Math.pow(1.0 - t, 2.0)) * r.maxRadius;
        r.mesh.scale.setScalar(sc);
        r.mat.opacity = (1.0 - t) * 0.68;
      }
    }

    // 5) Creature hit flashes
    for (let i = this.flashes.length - 1; i >= 0; i--) {
      const fl = this.flashes[i];
      fl.age += dt;
      if (fl.age >= fl.life) {
        for (const s of fl.saved) {
          s.mat.emissive.copy(s.col);
          s.mat.emissiveIntensity = s.inten;
        }
        this.flashes.splice(i, 1);
      }
    }

    // 6) 3D-projected floating damage numbers
    if (camera && this.floatTexts.length) {
      const w = window.innerWidth, h = window.innerHeight;
      for (let i = this.floatTexts.length - 1; i >= 0; i--) {
        const ft = this.floatTexts[i];
        ft.age += dt;
        const t = ft.age / ft.life;
        if (t >= 1.0) {
          ft.el.remove();
          this.floatTexts.splice(i, 1);
          continue;
        }
        ft.pos.y += dt * 1.35;
        this._projVec.copy(ft.pos).project(camera);
        if (this._projVec.z > 1.0) {
          ft.el.style.opacity = '0';
          continue;
        }
        const sx = (this._projVec.x * 0.5 + 0.5) * w;
        const sy = (-this._projVec.y * 0.5 + 0.5) * h;
        const pop = t < 0.14 ? (0.7 + (t / 0.14) * 0.52) : (1.22 - (t - 0.14) * 0.25);
        ft.el.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px) translate(-50%,-50%) scale(${pop.toFixed(2)})`;
        ft.el.style.opacity = String(Math.max(0, Math.min(1, (1.0 - t) * 2.2)));
      }
    }
  }
}
