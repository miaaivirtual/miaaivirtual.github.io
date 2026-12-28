/* ==========================================================================
 * OCEAN FRONTIER (v6.3 AAA POLISH) · PLAY/BOSS_ARENA.JS
 * DEDICATED OBSIDIAN CALDERA BOSS ARENA & 3-PHASE OBSIDIAN TITAN WARDEN!
 * - Monumental 22m volcanic caldera ring around Obsidian Summit (0, vy, -58)
 * - Arena Challenge Obelisk at South Gate (0, y, -37) -> engage anytime!
 * - 3 Distinct Combat Phases:
 *     Phase I   (100% -> 66%): Spread Plasma Volleys + Telegraphed Seismic Shockwave Ring (jump/jetpack!)
 *     Phase II  ( 66% -> 33%): Aegis Invulnerability Dome (85% DR) + 4 Destructible Shield Pylons
 *                              + Laser Tethers + Drone Reinforcements -> shatter all 4 to STUN Boss 4.5s!
 *     Phase III ( 33% ->  0%): Skyforge Overdrive — Orbital Plasma Strike Zones + Rapid Slams!
 * ========================================================================== */
import * as THREE from 'three';

export const ARENA_CENTER = new THREE.Vector3(0, 0, -58);
export const ARENA_RADIUS = 23.0;

export class ObsidianBossArena {
  constructor(scene, heightAtFn, worldColliders, assets = null) {
    this.scene = scene;
    this.heightAt = heightAtFn;
    this.worldColliders = worldColliders;
    this.assets = assets;
    this.group = new THREE.Group();
    scene.add(this.group);

    this.centerY = heightAtFn(ARENA_CENTER.x, ARENA_CENTER.z);
    this.center = new THREE.Vector3(ARENA_CENTER.x, this.centerY, ARENA_CENTER.z);
    this.obeliskPos = new THREE.Vector3(0, heightAtFn(0, -37), -37);

    this.pylons = [];
    this.hazards = [];       // Active telegraphed shockwave rings & orbital strike zones!
    this.phase2Triggered = false;
    this.phase3Triggered = false;
    this.shieldActive = false;
    this.stunTimer = 0;
    this.slamCd = 5.5;
    this.barrageCd = 4.2;

    this.aegisDome = null;
    this.ringMat = null;
    this.obeliskOrb = null;

    this.buildArena();
  }

  buildArena() {
    const cx = this.center.x, cy = this.center.y, cz = this.center.z;

    // 1) Monumental Volcanic Perimeter Boundary Ring (glowing magma energy rim!)
    this.ringMat = new THREE.MeshBasicMaterial({
      color: 0xf43f5e, transparent: true, opacity: 0.42,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
    });
    const arenaRim = new THREE.Mesh(new THREE.RingGeometry(ARENA_RADIUS - 0.85, ARENA_RADIUS + 0.35, 64), this.ringMat);
    arenaRim.rotation.x = -Math.PI / 2;
    arenaRim.position.set(cx, cy + 0.42, cz);
    this.group.add(arenaRim);

    // 8 Textured Obsidian Monolith Perimeter Spires framing the caldera battlefield
    const tl = new THREE.TextureLoader();
    const tRockA = tl.load('/play/textures/rock_albedo.jpg?v=3.0'); tRockA.wrapS = tRockA.wrapT = THREE.RepeatWrapping; tRockA.colorSpace = THREE.SRGBColorSpace;
    const tRockN = tl.load('/play/textures/rock_normal.jpg?v=3.0'); tRockN.wrapS = tRockN.wrapT = THREE.RepeatWrapping;
    const tPadA  = tl.load('/play/textures/pad_albedo.jpg?v=3.0');  tPadA.wrapS = tPadA.wrapT = THREE.RepeatWrapping;  tPadA.colorSpace = THREE.SRGBColorSpace;
    const tPadN  = tl.load('/play/textures/pad_normal.jpg?v=3.0');  tPadN.wrapS = tPadN.wrapT = THREE.RepeatWrapping;
    const obsMat = new THREE.MeshStandardMaterial({ map: tRockA, normalMap: tRockN, color: 0x3b4458, metalness: 0.35, roughness: 0.62 });
    const veinMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, toneMapped: false });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      // Leave South entrance open cleanly for approach!
      if (Math.sin(a) > 0.75) continue;
      const sx = cx + Math.cos(a) * (ARENA_RADIUS + 1.2);
      const sz = cz + Math.sin(a) * (ARENA_RADIUS + 1.2);
      const sy = this.heightAt(sx, sz);
      const spire = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.45, 9.5, 6), obsMat);
      body.position.y = 4.4;
      const vein = new THREE.Mesh(new THREE.BoxGeometry(0.18, 7.2, 0.18), veinMat);
      vein.position.set(0, 4.6, 0.92);
      spire.add(body, vein);
      spire.position.set(sx, sy - 0.8, sz);
      spire.lookAt(cx, sy, cz);
      this.group.add(spire);
      if (this.worldColliders) {
        this.worldColliders.push({
          id: `arena_spire_${i}`, kind: 'cyl', cx: sx, cz: sz, x: sx, z: sz,
          r: 1.4, yMin: sy - 1.0, yMax: sy + 9.2, walkableTop: false,
        });
      }
    }

    // 2) 4 Destructible Phase-2 Energy Shield Pylons (Textured Armored Hex Pedestal + 1024px PBR Crystal Crown + Solid Colliders!)
    const pylonAngles = [-Math.PI * 0.75, -Math.PI * 0.25, Math.PI * 0.25, Math.PI * 0.75];
    const pylonBaseMat = new THREE.MeshStandardMaterial({ map: tPadA, normalMap: tPadN, color: 0x475569, metalness: 0.78, roughness: 0.34 });
    const pylonTrimMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.90, roughness: 0.22 });
    pylonAngles.forEach((a, idx) => {
      const px = cx + Math.cos(a) * 14.8;
      const pz = cz + Math.sin(a) * 14.8;
      const py = this.heightAt(px, pz);
      const pg = new THREE.Group();
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.65, 0.75, 6), pylonBaseMat);
      plinth.position.y = 0.38;
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 1.18, 2.85, 6), pylonBaseMat);
      base.position.y = 2.05;
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.10, 8, 6), pylonTrimMat);
      collar.rotation.x = Math.PI / 2; collar.position.y = 3.42;
      const crystalMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, toneMapped: false });
      const crystal = new THREE.Group();
      crystal.position.y = 3.65;
      if (this.assets) {
        const cr = this.assets.clone('crystal_cluster', 0.72);
        crystal.add(cr);
      }
      const coreOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.58, 0), crystalMat);
      coreOrb.position.y = 1.15;
      crystal.add(coreOrb);
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(1.18, 0.08, 8, 24),
        new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.0, toneMapped: false })
      );
      halo.rotation.x = Math.PI / 2;
      halo.position.y = 4.75;
      pg.add(plinth, base, collar, crystal, halo);
      pg.position.set(px, py - 0.15, pz);
      this.group.add(pg);
      if (this.worldColliders) {
        this.worldColliders.push({
          id: `arena_pylon_${idx}`, kind: 'cyl', active: true,
          cx: px, cz: pz, x: px, z: pz, r: 1.55, yMin: py - 0.5, yMax: py + 4.8, walkableTop: false,
        });
      }

      // Tether beam linking pylon -> Obsidian Titan during Phase 2!
      const beamMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8, transparent: true, opacity: 0.0,
        blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
      });
      const beamGeo = new THREE.CylinderGeometry(0.14, 0.14, 1.0, 8, 1, true);
      beamGeo.rotateX(Math.PI / 2);
      beamGeo.translate(0, 0, 0.5);
      const beam = new THREE.Mesh(beamGeo, beamMat);
      beam.visible = false;
      this.group.add(beam);

      this.pylons.push({
        id: `pylon_${idx}`, index: idx, mesh: pg, crystal, crystalMat, halo, beam, beamMat,
        pos: new THREE.Vector3(px, py + 4.5, pz),
        groundPos: new THREE.Vector3(px, py, pz),
        active: false, alive: false, hp: 110, maxHp: 110,
      });
    });

    // 3) Boss Phase-2 Aegis Energy Barrier Dome (Sleek Fresnel Hex-Energy Shader — ZERO 1995 wireframe!)
    this.aegisMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: `varying vec3 vN; varying vec3 vV; varying vec3 vP;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vP = position;
          vN = normalize(mat3(modelMatrix) * normal);
          vV = normalize(cameraPosition - wp.xyz);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }`,
      fragmentShader: `uniform float uTime; varying vec3 vN; varying vec3 vV; varying vec3 vP;
        void main() {
          float fres = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2);
          float hex = smoothstep(0.55, 0.95, sin(vP.x * 4.5 + uTime * 2.0) * sin(vP.y * 4.5 - uTime * 2.4) * sin(vP.z * 4.5));
          float scan = sin(vP.y * 8.0 - uTime * 4.2) * 0.5 + 0.5;
          vec3 col = mix(vec3(0.08, 0.58, 0.92), vec3(0.55, 0.94, 1.0), fres + hex * 0.45);
          float alpha = clamp(0.08 + fres * 0.52 + hex * 0.16 + scan * 0.06, 0.0, 0.72);
          gl_FragColor = vec4(col, alpha);
        }`,
    });
    this.aegisDome = new THREE.Mesh(new THREE.SphereGeometry(5.1, 32, 24), this.aegisMat);
    this.aegisDome.visible = false;
    this.group.add(this.aegisDome);

    // 4) South Gate Challenge Obelisk (Textured Obsidian Pedestal + Solid Collider!)
    const obG = new THREE.Group();
    const obPed = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.15, 2.8, 6), pylonBaseMat);
    obPed.position.y = 1.4;
    this.obeliskOrb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.55, 0),
      new THREE.MeshBasicMaterial({ color: 0xf43f5e, toneMapped: false })
    );
    this.obeliskOrb.position.y = 3.55;
    const obRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.9, 0.06, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0xf43f5e, toneMapped: false })
    );
    obRing.position.y = 3.55;
    obG.add(obPed, this.obeliskOrb, obRing);
    obG.position.copy(this.obeliskPos);
    this.group.add(obG);
    if (this.worldColliders) {
      this.worldColliders.push({
        id: 'arena_obelisk', kind: 'cyl', active: true,
        cx: this.obeliskPos.x, cz: this.obeliskPos.z, x: this.obeliskPos.x, z: this.obeliskPos.z,
        r: 1.25, yMin: this.obeliskPos.y - 0.5, yMax: this.obeliskPos.y + 3.6, walkableTop: false,
      });
    }
  }

  resetArena() {
    this.phase2Triggered = false;
    this.phase3Triggered = false;
    this.shieldActive = false;
    this.stunTimer = 0;
    this.slamCd = 4.5;
    this.barrageCd = 4.0;
    if (this.aegisDome) this.aegisDome.visible = false;
    for (const p of this.pylons) {
      p.active = false; p.alive = false; p.hp = p.maxHp;
      p.beam.visible = false;
      p.crystal.visible = true;
      p.crystalMat.color.setHex(0x38bdf8);
      p.halo.material.opacity = 0.0;
    }
    for (const h of this.hazards) this.group.remove(h.mesh);
    this.hazards = [];
  }

  activatePhase2Pylons() {
    this.phase2Triggered = true;
    this.shieldActive = true;
    for (const p of this.pylons) {
      p.active = true; p.alive = true; p.hp = p.maxHp;
      p.crystal.visible = true;
      p.crystalMat.color.setHex(0xf43f5e);
      p.halo.material.opacity = 0.85;
      p.beam.visible = true;
      p.beamMat.opacity = 0.75;
    }
  }

  damagePylon(pylon, dmg, onAllDestroyed) {
    if (!pylon || !pylon.active || !pylon.alive) return null;
    pylon.hp -= dmg;
    if (pylon.hp <= 0) {
      pylon.alive = false;
      pylon.active = false;
      pylon.crystal.visible = false;
      pylon.beam.visible = false;
      pylon.halo.material.opacity = 0.0;
      const remaining = this.pylons.filter((x) => x.active && x.alive).length;
      if (remaining === 0) {
        this.shieldActive = false;
        this.stunTimer = 4.8;
        if (this.aegisDome) this.aegisDome.visible = false;
        if (onAllDestroyed) onAllDestroyed();
      }
      return { destroyed: true, remaining, pos: pylon.pos.clone() };
    }
    return { destroyed: false, hp: pylon.hp, maxHp: pylon.maxHp };
  }

  getActivePylons() {
    return this.pylons.filter((p) => p.active && p.alive);
  }

  spawnSeismicSlam(origin) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xf43f5e, transparent: true, opacity: 0.88,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
    });
    const mesh = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.35, 40), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(origin.x, origin.y + 0.35, origin.z);
    this.group.add(mesh);
    this.hazards.push({
      kind: 'shockwave', mesh, mat,
      origin: origin.clone(), radius: 1.5, maxRadius: 21.0, speed: 13.5, hitPlayer: false,
    });
  }

  spawnOrbitalStrike(targetPos) {
    const ty = this.heightAt(targetPos.x, targetPos.z);
    const g = new THREE.Group();
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xf97316, transparent: true, opacity: 0.72,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(3.2, 3.8, 32), ringMat);
    ring.rotation.x = -Math.PI / 2;
    const fillMat = new THREE.MeshBasicMaterial({
      color: 0xf43f5e, transparent: true, opacity: 0.20,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
    });
    const fill = new THREE.Mesh(new THREE.CircleGeometry(3.4, 28), fillMat);
    fill.rotation.x = -Math.PI / 2;
    fill.scale.setScalar(0.1);
    const colMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a, transparent: true, opacity: 0.0,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.8, 42, 14, 1, true), colMat);
    beam.position.y = 21;
    g.add(ring, fill, beam);
    g.position.set(targetPos.x, ty + 0.32, targetPos.z);
    this.group.add(g);
    this.hazards.push({
      kind: 'orbital', mesh: g, fill, fillMat, ringMat, colMat,
      pos: new THREE.Vector3(targetPos.x, ty, targetPos.z),
      radius: 3.85, timer: 1.45, maxTimer: 1.45, detonated: false, afterT: 0.35,
    });
  }

  getObeliskPrompt(playerPos, bossSpawned, bossDefeated) {
    if (bossSpawned || bossDefeated) return '';
    if (playerPos.distanceTo(this.obeliskPos) < 5.5) {
      return '⚔️ [E] AWAKEN OBSIDIAN TITAN WARDEN (Enter 3-Phase Boss Arena!)';
    }
    return '';
  }

  update(dt, t, boss, playerPos, playerOnGround, hideAll, callbacks = {}) {
    this.group.visible = !hideAll;
    if (hideAll) return;

    if (this.obeliskOrb) {
      this.obeliskOrb.rotation.y = t * 1.9;
      this.obeliskOrb.position.y = 3.55 + Math.sin(t * 2.6) * 0.22;
    }

    // Update arena perimeter glow & active pylons
    const phase = boss ? boss.phase : 1;
    if (this.ringMat) {
      this.ringMat.color.setHex(this.shieldActive ? 0x38bdf8 : (phase === 3 ? 0xf97316 : 0xf43f5e));
      this.ringMat.opacity = boss ? (0.48 + Math.sin(t * 4.5) * 0.16) : 0.22;
    }

    for (const p of this.pylons) {
      p.crystal.rotation.y = t * (p.active ? 3.2 : 0.8) + p.index;
      if (p.active && p.alive && boss) {
        const target = boss.pos.clone().add(new THREE.Vector3(0, 4.0, 0));
        p.beam.position.copy(p.pos);
        p.beam.lookAt(target);
        p.beam.scale.set(1, 1, p.pos.distanceTo(target));
        p.beamMat.opacity = 0.62 + Math.sin(t * 14 + p.index) * 0.25;
      }
    }

    if (this.aegisDome) {
      if (boss && this.shieldActive) {
        this.aegisDome.visible = true;
        this.aegisDome.position.set(boss.pos.x, boss.pos.y + 3.8, boss.pos.z);
        this.aegisDome.rotation.y = t * 0.45;
        if (this.aegisMat) this.aegisMat.uniforms.uTime.value = t;
      } else {
        this.aegisDome.visible = false;
      }
    }

    if (this.stunTimer > 0) this.stunTimer = Math.max(0, this.stunTimer - dt);

    // Boss Arena Phase Transitions & Special Mechanics!
    if (boss && boss.hp > 0) {
      const pct = boss.hp / boss.maxHp;
      if (pct <= 0.66 && !this.phase2Triggered) {
        boss.phase = 2;
        this.activatePhase2Pylons();
        if (callbacks.onPhase2) callbacks.onPhase2();
      } else if (pct <= 0.33 && !this.phase3Triggered) {
        boss.phase = 3;
        this.phase3Triggered = true;
        if (callbacks.onPhase3) callbacks.onPhase3();
      }

      const distP = boss.pos.distanceTo(playerPos);
      if (distP < 58 && this.stunTimer <= 0) {
        // Phase 1/2/3 Telegraphed Seismic Shockwave Slam!
        this.slamCd -= dt;
        if (this.slamCd <= 0) {
          this.slamCd = boss.phase === 3 ? 4.4 : 6.5;
          this.spawnSeismicSlam(boss.pos);
          if (callbacks.onSlam) callbacks.onSlam(boss.pos);
        }

        // Phase 3 Skyforge Overdrive — Orbital Plasma Strike Barrage!
        if (boss.phase === 3) {
          this.barrageCd -= dt;
          if (this.barrageCd <= 0) {
            this.barrageCd = 4.6;
            // Drop 1 target on player + 2 flanking rings
            this.spawnOrbitalStrike(playerPos);
            for (let k = 0; k < 2; k++) {
              const a = Math.random() * Math.PI * 2;
              this.spawnOrbitalStrike(new THREE.Vector3(playerPos.x + Math.cos(a) * 8.5, playerPos.y, playerPos.z + Math.sin(a) * 8.5));
            }
          }
        }
      }
    }

    // Step active telegraphed ground hazards!
    for (let i = this.hazards.length - 1; i >= 0; i--) {
      const h = this.hazards[i];
      if (h.kind === 'shockwave') {
        h.radius += h.speed * dt;
        h.mesh.scale.setScalar(h.radius);
        h.mat.opacity = Math.max(0, 0.85 * (1 - h.radius / h.maxRadius));
        // Player can JUMP or JETPACK over the shockwave ring!
        const horizD = Math.hypot(playerPos.x - h.origin.x, playerPos.z - h.origin.z);
        const hDiff = Math.abs(playerPos.y - h.origin.y);
        if (!h.hitPlayer && Math.abs(horizD - h.radius) < 1.35 && hDiff < 1.35 && playerOnGround) {
          h.hitPlayer = true;
          if (callbacks.onHazardHit) callbacks.onHazardHit(24, '💥 SEISMIC SHOCKWAVE -24 (Jump/Jetpack!)');
        }
        if (h.radius >= h.maxRadius) {
          this.group.remove(h.mesh);
          this.hazards.splice(i, 1);
        }
      } else if (h.kind === 'orbital') {
        if (!h.detonated) {
          h.timer -= dt;
          const prog = 1 - Math.max(0, h.timer / h.maxTimer);
          h.fill.scale.setScalar(0.1 + prog * 0.9);
          h.fillMat.opacity = 0.18 + prog * 0.48;
          if (h.timer <= 0) {
            h.detonated = true;
            h.colMat.opacity = 0.92;
            const d = Math.hypot(playerPos.x - h.pos.x, playerPos.z - h.pos.z);
            if (d < h.radius && callbacks.onHazardHit) {
              callbacks.onHazardHit(28, '🔥 ORBITAL STRIKE -28');
            }
            if (callbacks.onOrbitalBoom) callbacks.onOrbitalBoom(h.pos);
          }
        } else {
          h.afterT -= dt;
          h.colMat.opacity = Math.max(0, h.afterT / 0.35);
          h.ringMat.opacity = Math.max(0, h.afterT / 0.35);
          h.fillMat.opacity = Math.max(0, h.afterT / 0.35);
          if (h.afterT <= 0) {
            this.group.remove(h.mesh);
            this.hazards.splice(i, 1);
          }
        }
      }
    }
  }
}
