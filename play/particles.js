/* ==========================================================================
 * AETHER-9 STUDIO · PLAY/PARTICLES.JS — ZERO-ALLOCATION GPU PARTICLE ENGINE
 * - 2 Single-Draw-Call Pooled Points Systems (Additive Glow + Soft Alpha Dust)
 * - Soft Radial Bokeh/Smoke Procedural Sprite (ZERO raw square pixels!)
 * - Jetpack Dual-Nozzle Plasma Exhaust + Trailing Sparks + Heat Smoke
 * - Footstep Sand Puffs, Hard-Landing Dust Ring, Weapon Sparks & Harvest Debris
 * - Ambient Golden Coastal Sun-Motes & Underwater Bioluminescent Plankton
 * ========================================================================== */
import * as THREE from 'three';

function createSoftParticleTex(innerStop = 0.25, outerExp = 2.0) {
  const sz = 64;
  const c = document.createElement('canvas');
  c.width = sz; c.height = sz;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(sz, sz);
  const d = img.data;
  const half = sz * 0.5;
  for (let y = 0; y < sz; y++) {
    for (let x = 0; x < sz; x++) {
      const dx = (x + 0.5 - half) / half;
      const dy = (y + 0.5 - half) / half;
      const r = Math.min(1, Math.hypot(dx, dy));
      let a = 0;
      if (r < 1) {
        const t = r <= innerStop ? 1.0 : Math.max(0, 1.0 - (r - innerStop) / (1.0 - innerStop));
        a = Math.pow(t, outerExp);
      }
      const idx = (y * sz + x) * 4;
      d[idx] = 255; d[idx + 1] = 255; d[idx + 2] = 255;
      d[idx + 3] = Math.round(a * 255);
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

class PooledPointsLayer {
  constructor(scene, maxCount, blending, tex, maxPx = 46) {
    this.maxCount = maxCount;
    this.cursor = 0;
    this.positions = new Float32Array(maxCount * 3);
    this.colors    = new Float32Array(maxCount * 3);
    this.sizes     = new Float32Array(maxCount);
    this.alphas    = new Float32Array(maxCount);

    // Pre-allocated simulation arrays (0 runtime GC!)
    this.vx   = new Float32Array(maxCount);
    this.vy   = new Float32Array(maxCount);
    this.vz   = new Float32Array(maxCount);
    this.life = new Float32Array(maxCount);
    this.maxL = new Float32Array(maxCount);
    this.grav = new Float32Array(maxCount);
    this.drag = new Float32Array(maxCount);
    this.s0   = new Float32Array(maxCount);
    this.s1   = new Float32Array(maxCount);
    this.a0   = new Float32Array(maxCount);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    geo.setAttribute('aColor',   new THREE.BufferAttribute(this.colors, 3));
    geo.setAttribute('aSize',    new THREE.BufferAttribute(this.sizes, 1));
    geo.setAttribute('aAlpha',   new THREE.BufferAttribute(this.alphas, 1));

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTex:   { value: tex },
        uMaxPx: { value: maxPx },
      },
      transparent: true,
      depthWrite: false,
      blending,
      vertexShader: /* glsl */`
        attribute vec3 aColor;
        attribute float aSize;
        attribute float aAlpha;
        uniform float uMaxPx;
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          vColor = aColor;
          vAlpha = aAlpha;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          float px = aSize * (270.0 / max(0.8, -mv.z));
          gl_PointSize = clamp(px, 0.0, uMaxPx);
        }
      `,
      fragmentShader: /* glsl */`
        uniform sampler2D uTex;
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          if (vAlpha <= 0.004) discard;
          vec4 t = texture2D(uTex, gl_PointCoord);
          float a = t.a * vAlpha;
          if (a <= 0.004) discard;
          gl_FragColor = vec4(vColor, a);
        }
      `,
    });

    this.points = new THREE.Points(geo, mat);
    this.points.frustumCulled = false;
    this.points.renderOrder = 6;
    scene.add(this.points);
    this.geo = geo;
    this.activeCount = 0;
  }

  spawn(x, y, z, vx, vy, vz, r, g, b, life, s0, s1, alpha, grav = -9.8, drag = 1.2) {
    const i = this.cursor;
    this.cursor = (this.cursor + 1) % this.maxCount;
    const i3 = i * 3;
    this.positions[i3] = x; this.positions[i3 + 1] = y; this.positions[i3 + 2] = z;
    this.colors[i3] = r; this.colors[i3 + 1] = g; this.colors[i3 + 2] = b;
    this.vx[i] = vx; this.vy[i] = vy; this.vz[i] = vz;
    this.life[i] = life; this.maxL[i] = life;
    this.grav[i] = grav; this.drag[i] = drag;
    this.s0[i] = s0; this.s1[i] = s1; this.a0[i] = alpha;
    this.sizes[i] = s0;
    this.alphas[i] = alpha;
  }

  update(dt) {
    let anyAlive = false;
    const pos = this.positions, vx = this.vx, vy = this.vy, vz = this.vz;
    const life = this.life, maxL = this.maxL, grav = this.grav, drag = this.drag;
    const s0 = this.s0, s1 = this.s1, a0 = this.a0, sizes = this.sizes, alphas = this.alphas;

    for (let i = 0; i < this.maxCount; i++) {
      const l = life[i];
      if (l <= 0) {
        if (alphas[i] !== 0) { alphas[i] = 0; sizes[i] = 0; anyAlive = true; }
        continue;
      }
      anyAlive = true;
      const nl = l - dt;
      life[i] = nl;
      if (nl <= 0) {
        alphas[i] = 0; sizes[i] = 0;
        continue;
      }
      const damp = Math.max(0.0, 1.0 - drag[i] * dt);
      vx[i] *= damp;
      vy[i] = (vy[i] + grav[i] * dt) * damp;
      vz[i] *= damp;
      const i3 = i * 3;
      pos[i3]     += vx[i] * dt;
      pos[i3 + 1] += vy[i] * dt;
      pos[i3 + 2] += vz[i] * dt;

      const u = 1.0 - (nl / maxL[i]);
      sizes[i] = s0[i] + (s1[i] - s0[i]) * u;
      // Smooth fade-in (first 12%) and smooth fade-out (last 55%)
      const fadeIn = Math.min(1.0, u / 0.12);
      const fadeOut = 1.0 - Math.max(0, (u - 0.35) / 0.65);
      alphas[i] = a0[i] * fadeIn * fadeOut * fadeOut;
    }

    if (anyAlive) {
      this.geo.attributes.position.needsUpdate = true;
      this.geo.attributes.aColor.needsUpdate = true;
      this.geo.attributes.aSize.needsUpdate = true;
      this.geo.attributes.aAlpha.needsUpdate = true;
    }
  }
}

export class StudioParticleSystem {
  constructor(scene) {
    this.glowTex = createSoftParticleTex(0.18, 2.3);
    this.dustTex = createSoftParticleTex(0.10, 1.7);
    this.glowPool = new PooledPointsLayer(scene, 512, THREE.AdditiveBlending, this.glowTex, 44);
    this.dustPool = new PooledPointsLayer(scene, 384, THREE.NormalBlending,   this.dustTex, 56);
    this._tmpCol = new THREE.Color();
    this.ambientAcc = 0;
    this.jetAcc = 0;
    this.quality = 'ultra';
  }

  setQuality(q) {
    this.quality = q;
  }

  emitSparks(pos, colorHex = 0x38bdf8, count = 12) {
    const n = this.quality === 'eco' ? Math.max(3, Math.round(count * 0.45)) : count;
    this._tmpCol.setHex(colorHex);
    const r = this._tmpCol.r, g = this._tmpCol.g, b = this._tmpCol.b;
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 2.4 + Math.random() * 7.8;
      this.glowPool.spawn(
        pos.x + (Math.random() - 0.5) * 0.25,
        pos.y + (Math.random() - 0.5) * 0.25,
        pos.z + (Math.random() - 0.5) * 0.25,
        Math.cos(ang) * spd, 1.8 + Math.random() * 5.8, Math.sin(ang) * spd,
        Math.min(1, r * 1.25), Math.min(1, g * 1.25), Math.min(1, b * 1.25),
        0.34 + Math.random() * 0.30,
        0.34 + Math.random() * 0.24, 0.05, 0.95, -14.5, 1.4
      );
    }
    // Add 2 subtle impact smoke puffs for grounded tactile weight!
    for (let k = 0; k < 2; k++) {
      this.dustPool.spawn(
        pos.x + (Math.random() - 0.5) * 0.3, pos.y + 0.08, pos.z + (Math.random() - 0.5) * 0.3,
        (Math.random() - 0.5) * 1.6, 0.7 + Math.random() * 1.1, (Math.random() - 0.5) * 1.6,
        0.72, 0.68, 0.62, 0.48 + Math.random() * 0.25, 0.42, 1.15, 0.36, -0.4, 2.2
      );
    }
  }

  emitJetpackExhaust(nozzlePos, backDir, boosting = true, dt = 0.016) {
    this.jetAcc += dt;
    const rate = boosting ? 0.018 : 0.045;
    if (this.jetAcc < rate) return;
    this.jetAcc = 0;

    // Bright cyan-white plasma core + trailing warm amber sparks
    const spd = boosting ? (6.8 + Math.random() * 3.5) : 3.6;
    const jx = (Math.random() - 0.5) * 0.85;
    const jz = (Math.random() - 0.5) * 0.85;
    this.glowPool.spawn(
      nozzlePos.x, nozzlePos.y, nozzlePos.z,
      backDir.x * spd + jx, backDir.y * spd - 1.5, backDir.z * spd + jz,
      0.32, 0.88, 1.0,
      boosting ? 0.28 : 0.18,
      boosting ? 0.52 : 0.30, 0.12, 0.88, -1.5, 2.4
    );
    if (boosting && Math.random() < 0.75) {
      this.glowPool.spawn(
        nozzlePos.x, nozzlePos.y - 0.12, nozzlePos.z,
        backDir.x * (spd * 1.25) + (Math.random() - 0.5) * 1.9,
        backDir.y * (spd * 1.25) - 2.2,
        backDir.z * (spd * 1.25) + (Math.random() - 0.5) * 1.9,
        1.0, 0.72, 0.32,
        0.38 + Math.random() * 0.22,
        0.24, 0.04, 0.92, -6.5, 1.1
      );
      // Warm soft expanding jet heat-haze puff
      this.dustPool.spawn(
        nozzlePos.x, nozzlePos.y - 0.18, nozzlePos.z,
        backDir.x * 2.2 + (Math.random() - 0.5) * 0.9,
        -1.2,
        backDir.z * 2.2 + (Math.random() - 0.5) * 0.9,
        0.82, 0.85, 0.90,
        0.55, 0.38, 1.35, 0.24, 0.6, 2.0
      );
    }
  }

  emitFootstepDust(pos, onSand = true, sprint = false) {
    const cnt = sprint ? 4 : 2;
    const r = onSand ? 0.82 : 0.58;
    const g = onSand ? 0.74 : 0.54;
    const b = onSand ? 0.58 : 0.44;
    for (let i = 0; i < cnt; i++) {
      this.dustPool.spawn(
        pos.x + (Math.random() - 0.5) * 0.35, pos.y + 0.08, pos.z + (Math.random() - 0.5) * 0.35,
        (Math.random() - 0.5) * (sprint ? 2.0 : 1.1),
        0.55 + Math.random() * (sprint ? 1.1 : 0.6),
        (Math.random() - 0.5) * (sprint ? 2.0 : 1.1),
        r, g, b,
        0.48 + Math.random() * 0.28,
        0.32, sprint ? 1.05 : 0.72, sprint ? 0.38 : 0.24, -1.2, 2.6
      );
    }
  }

  emitLandingDust(pos, impactStrength = 1.0) {
    const cnt = Math.min(18, Math.max(8, Math.round(12 * impactStrength)));
    for (let i = 0; i < cnt; i++) {
      const a = (i / cnt) * Math.PI * 2 + Math.random() * 0.3;
      const spd = (2.2 + Math.random() * 2.6) * Math.min(1.5, impactStrength);
      this.dustPool.spawn(
        pos.x + Math.cos(a) * 0.28, pos.y + 0.12, pos.z + Math.sin(a) * 0.28,
        Math.cos(a) * spd, 0.5 + Math.random() * 1.1, Math.sin(a) * spd,
        0.80, 0.72, 0.58,
        0.65 + Math.random() * 0.35,
        0.48, 1.55, 0.44, -1.0, 2.8
      );
    }
  }

  emitWaterSplash(pos, strength = 1.0) {
    const cnt = Math.min(18, Math.round(12 * strength));
    for (let i = 0; i < cnt; i++) {
      const a = (i / cnt) * Math.PI * 2 + Math.random() * 0.4;
      const spd = 1.8 + Math.random() * 3.4;
      this.dustPool.spawn(
        pos.x + Math.cos(a) * 0.3, pos.y + 0.1, pos.z + Math.sin(a) * 0.3,
        Math.cos(a) * spd, 2.2 + Math.random() * 3.2, Math.sin(a) * spd,
        0.78, 0.94, 0.98,
        0.55 + Math.random() * 0.25,
        0.35, 1.10, 0.52, -9.8, 1.5
      );
    }
  }

  emitAmbientMotes(playerPos, isUnderwater, dt) {
    if (this.quality === 'eco') return;
    this.ambientAcc += dt;
    const step = isUnderwater ? 0.08 : 0.14;
    if (this.ambientAcc < step) return;
    this.ambientAcc = 0;

    const r = 14.0;
    const x = playerPos.x + (Math.random() - 0.5) * r * 2;
    const y = playerPos.y + (isUnderwater ? ((Math.random() - 0.4) * 8) : (0.6 + Math.random() * 5.5));
    const z = playerPos.z + (Math.random() - 0.5) * r * 2;
    if (isUnderwater) {
      // Soft glowing bioluminescent marine snow / bubbles
      this.glowPool.spawn(
        x, y, z,
        (Math.random() - 0.5) * 0.22, 0.25 + Math.random() * 0.35, (Math.random() - 0.5) * 0.22,
        0.35, 0.92, 0.98,
        2.8 + Math.random() * 1.8,
        0.16, 0.22, 0.48, 0.0, 0.25
      );
    } else {
      // Subtle golden coastal sunlight motes drifting in sea breeze
      this.glowPool.spawn(
        x, y, z,
        0.35 + (Math.random() - 0.5) * 0.35, 0.12 + (Math.random() - 0.5) * 0.18, (Math.random() - 0.5) * 0.35,
        1.0, 0.86, 0.58,
        3.2 + Math.random() * 2.0,
        0.14, 0.18, 0.34, 0.0, 0.15
      );
    }
  }

  update(dt, playerPos, isUnderwater) {
    if (playerPos) this.emitAmbientMotes(playerPos, isUnderwater, dt);
    this.glowPool.update(dt);
    this.dustPool.update(dt);
  }
}
