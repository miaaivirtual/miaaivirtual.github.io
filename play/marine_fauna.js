/* ==========================================================================
 * OCEAN FRONTIER (STAGE B) · PLAY/MARINE_FAUNA.JS
 * HYBRID REALISTIC + ALIEN MARINE ECOSYSTEM & XENOBIOLOGY DATABASE
 * - 100% Data-Driven from play/data/marine_fauna.json
 * - 6 Distinct Behavioral Marine Species (NOT just mindless attackers!):
 *     1) 2 Peaceful Migrating Ocean Whales (18m gentle giants + whale songs!)
 *     2) 5 Graceful Reef Sea Turtles (curious shallow coral lagoon gliders)
 *     3) 3 Living Fish Schools (90 animated InstancedMesh fish that scatter!)
 *     4) 14 Bioluminescent Alien Medusae (pulsing cave/kelp drifters w/ mild shock)
 *     5) 4 Territorial Reef Sharks (circle intruders, lunge if close, flee briefly if hit)
 *     6) 1 APEX ABYSSAL SERPENT LEVIATHAN (26m articulated multi-segment predator!)
 *        -> True Subnautica Stealth AI: Reacts strongly to Helmet Dive Lamp [N] & speed!
 *        -> Turn OFF Lamp [N] to shrink detection from 46m -> 16m & slip past in stealth!
 * - Scientific Bio-Scanner [E] + Xenobiology Research Milestones:
 *     * 2 scans -> Bio-Insulated Swim Fins (+30% underwater swim speed)
 *     * 4 scans -> Acoustic Stealth Cloak (-35% Leviathan & Shark detection range)
 *     * 6 scans -> Xenobiology Mastery (+40 Max O2 & +250 XP)
 * - 100% Backward-Compatible v:5 Local + Google Cloud Save persistence!
 * ========================================================================== */
import * as THREE from 'three';

export class MarineFaunaSystem {
  constructor(scene, assets, heightAtFn) {
    this.scene = scene;
    this.assets = assets;
    this.heightAt = heightAtFn;
    this.spec = null;
    this.group = new THREE.Group();
    scene.add(this.group);

    this.whales = [];
    this.turtles = [];
    this.sharks = [];
    this.jellies = [];
    this.schools = [];
    this.leviathan = null;

    this.scanned = new Set();  // species IDs cataloged in Xenobiology Database
    this.unlocks = new Set();  // 'bio_fins', 'acoustic_cloak', 'abyss_master'

    this.whaleSongCd = 8.0;
    this.levAlertState = 'patrol'; // 'patrol' | 'stalking' | 'charging'
    this.levDist = 999;

    this.onWhaleSong = null;
    this.onLeviathanRoar = null;
    this.onScanDone = null;
    this.onMilestoneUnlock = null;
  }

  async init() {
    const res = await fetch('/play/data/marine_fauna.json?v=6.1');
    this.spec = await res.json();
    this.buildWhales();
    this.buildTurtles();
    this.buildSharks();
    this.buildJellyfish();
    this.buildFishSchools();
    this.buildAbyssalLeviathan();
    return this.spec;
  }

  hasUnlock(id) { return this.unlocks.has(id); }
  get swimSpeedMult() { return this.unlocks.has('bio_fins') ? 1.30 : 1.0; }
  get stealthMult()   { return this.unlocks.has('acoustic_cloak') ? 0.65 : 1.0; }
  get bonusMaxO2()    { return this.unlocks.has('abyss_master') ? 40 : 0; }

  /* -------------------- 1) 2 PEACEFUL MIGRATING OCEAN WHALES (18m!) -------------------- */
  buildWhales() {
    for (const w of this.spec.spawns.whales || []) {
      const mesh = this.assets.clone('abyss_whale', w.scale || 2.6);
      const wx = w.cx + Math.cos(w.angle) * w.radius;
      const wz = w.cz + Math.sin(w.angle) * w.radius;
      mesh.position.set(wx, w.depth, wz);
      this.group.add(mesh);
      this.whales.push({
        ...w, speciesId: 'abyss_whale', mesh,
        pos: new THREE.Vector3(wx, w.depth, wz),
        ang: w.angle,
      });
    }
  }

  /* -------------------- 2) 5 GRACEFUL REEF SEA TURTLES -------------------- */
  buildTurtles() {
    for (let i = 0; i < (this.spec.spawns.turtles || []).length; i++) {
      const t = this.spec.spawns.turtles[i];
      const mesh = this.assets.clone('sea_turtle', t.scale || 0.9);
      const ang = i * 1.3;
      const tx = t.cx + Math.cos(ang) * t.radius;
      const tz = t.cz + Math.sin(ang) * t.radius;
      mesh.position.set(tx, t.depth, tz);
      this.group.add(mesh);
      this.turtles.push({
        ...t, speciesId: 'sea_turtle', mesh,
        pos: new THREE.Vector3(tx, t.depth, tz),
        ang, phase: i * 1.7,
      });
    }
  }

  /* -------------------- 3) 4 TERRITORIAL REEF SHARKS -------------------- */
  buildSharks() {
    for (let i = 0; i < (this.spec.spawns.sharks || []).length; i++) {
      const s = this.spec.spawns.sharks[i];
      const mesh = this.assets.clone('reef_shark', s.scale || 1.15);
      const ang = i * 1.57;
      const sx = s.cx + Math.cos(ang) * s.radius;
      const sz = s.cz + Math.sin(ang) * s.radius;
      mesh.position.set(sx, s.depth, sz);
      this.group.add(mesh);
      this.sharks.push({
        ...s, speciesId: 'reef_shark', mesh,
        home: new THREE.Vector3(s.cx, s.depth, s.cz),
        pos: new THREE.Vector3(sx, s.depth, sz),
        ang, attackCd: 1.5, fleeT: 0,
      });
    }
  }

  /* -------------------- 4) 14 BIOLUMINESCENT ALIEN MEDUSAE -------------------- */
  buildJellyfish() {
    for (let i = 0; i < (this.spec.spawns.jellyfish || []).length; i++) {
      const j = this.spec.spawns.jellyfish[i];
      const mesh = this.assets.clone('glow_jellyfish', j.scale || 1.2);
      mesh.position.set(j.x, j.y, j.z);
      this.group.add(mesh);
      this.jellies.push({
        ...j, speciesId: 'glow_jellyfish', mesh,
        baseY: j.y, pos: new THREE.Vector3(j.x, j.y, j.z),
        phase: i * 0.92, shockCd: 0,
      });
    }
  }

  /* -------------------- 5) 3 DYNAMIC SCATTERING FISH SCHOOLS (90 FISH!) -------------------- */
  buildFishSchools() {
    const fGeo = new THREE.ConeGeometry(0.11, 0.56, 5);
    fGeo.rotateX(Math.PI / 2);
    const dummy = new THREE.Object3D();

    for (let si = 0; si < (this.spec.spawns.schools || []).length; si++) {
      const sc = this.spec.spawns.schools[si];
      const mat = new THREE.MeshStandardMaterial({
        color: sc.color, emissive: sc.color, emissiveIntensity: 0.55, roughness: 0.25, metalness: 0.2,
      });
      const inst = new THREE.InstancedMesh(fGeo, mat, sc.count);
      const boids = [];
      for (let i = 0; i < sc.count; i++) {
        const a = (i / sc.count) * Math.PI * 2;
        const r = 1.2 + (i % 5) * 0.85;
        const off = new THREE.Vector3(Math.cos(a) * r, ((i % 3) - 1) * 0.65, Math.sin(a) * r);
        boids.push({ off, scatter: new THREE.Vector3(), phase: i * 0.7 });
        dummy.position.set(sc.cx + off.x, sc.depth + off.y, sc.cz + off.z);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
      this.group.add(inst);
      this.schools.push({
        ...sc, speciesId: 'fish_school', inst, boids,
        center: new THREE.Vector3(sc.cx, sc.depth, sc.cz),
        ang: si * 2.1, dummy,
      });
    }
  }

  /* -------------------- 6) 26m ARTICULATED APEX ABYSSAL SERPENT LEVIATHAN! -------------------- */
  buildAbyssalLeviathan() {
    const lv = this.spec.spawns.leviathan;
    if (!lv) return;
    const headMesh = this.assets.clone('abyss_leviathan', lv.scale || 1.95);
    const startX = lv.cx + lv.patrolR;
    const startZ = lv.cz;
    headMesh.position.set(startX, lv.depth, startZ);
    this.group.add(headMesh);

    // Build 6 trailing undulating articulated dorsal segments + tail fin behind the sculpted head!
    const segMat = new THREE.MeshStandardMaterial({ color: 0x0a1322, metalness: 0.42, roughness: 0.30 });
    const spineMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 1.6, roughness: 0.22 });
    const alertMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xe11d48, emissiveIntensity: 2.2, roughness: 0.22 });

    const segments = [];
    const segCount = lv.segments || 6;
    for (let i = 0; i < segCount; i++) {
      const frac = i / segCount;
      const rad = (1.55 - frac * 1.05);
      const sg = new THREE.Group();
      const body = new THREE.Mesh(new THREE.SphereGeometry(rad, 12, 10), segMat);
      body.scale.set(0.88, 0.78, 1.55);
      const fin = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.28, rad * 1.45, 5), spineMat);
      fin.position.set(0, rad * 0.95, 0);
      fin.rotation.x = -0.35;
      sg.add(body, fin);
      if (i === segCount - 1) {
        // Swept serpent tail fin
        const tailBlade = new THREE.Mesh(new THREE.ConeGeometry(0.42, 4.4, 5), alertMat);
        tailBlade.scale.set(0.18, 1.0, 1.0);
        tailBlade.rotation.x = -Math.PI * 0.5;
        tailBlade.position.set(0, 0, -2.5);
        sg.add(tailBlade);
      }
      sg.position.set(startX, lv.depth, startZ + (i + 1) * 3.1);
      this.group.add(sg);
      segments.push({ mesh: sg, fin, pos: sg.position.clone() });
    }

    this.leviathan = {
      ...lv, speciesId: 'abyss_leviathan',
      head: headMesh, segments, spineMat, alertMat,
      pos: new THREE.Vector3(startX, lv.depth, startZ),
      vel: new THREE.Vector3(0, 0, -lv.speedPatrol),
      ang: 0, roarCd: 0, attackCd: 0, state: 'patrol',
    };
  }

  /* -------------------- BIO-SCAN INTERACTION [E] (ALL 6 MARINE SPECIES!) -------------------- */
  findNearestScannable(playerPos) {
    let best = null, bestD = 999;
    const check = (speciesId, pos, maxR) => {
      const d = playerPos.distanceTo(pos);
      if (d < maxR && d < bestD) { bestD = d; best = { speciesId, pos, dist: d }; }
    };
    for (const w of this.whales)  check('abyss_whale',     w.pos, 24.0);
    for (const t of this.turtles) check('sea_turtle',      t.pos, 9.5);
    for (const j of this.jellies) check('glow_jellyfish',  j.pos, 9.5);
    for (const s of this.sharks)  check('reef_shark',      s.pos, 12.0);
    for (const sc of this.schools) check('fish_school',    sc.center, 11.0);
    if (this.leviathan)           check('abyss_leviathan', this.leviathan.pos, 26.0);
    return best;
  }

  getPrompt(playerPos, isUnderwater) {
    if (!isUnderwater || !this.spec) return '';
    const hit = this.findNearestScannable(playerPos);
    if (!hit) return '';
    const sp = this.spec.species.find((x) => x.id === hit.speciesId);
    if (!sp) return '';
    if (this.scanned.has(sp.id)) return '';
    return `🧬 [E] BIO-SCAN ${sp.name.toUpperCase()} (${sp.threat} · +${sp.scanXp} XP)`;
  }

  handleBioScan(playerPos, isUnderwater) {
    if (!isUnderwater || !this.spec) return null;
    const hit = this.findNearestScannable(playerPos);
    if (!hit || this.scanned.has(hit.speciesId)) return null;
    const sp = this.spec.species.find((x) => x.id === hit.speciesId);
    if (!sp) return null;

    this.scanned.add(sp.id);
    const newlyUnlocked = [];
    for (const ms of this.spec.milestones || []) {
      if (this.scanned.size >= ms.scansNeeded && !this.unlocks.has(ms.unlockId)) {
        this.unlocks.add(ms.unlockId);
        newlyUnlocked.push(ms);
      }
    }
    if (this.onScanDone) this.onScanDone(sp, hit.pos);
    for (const ms of newlyUnlocked) {
      if (this.onMilestoneUnlock) this.onMilestoneUnlock(ms);
    }
    return { species: sp, targetPos: hit.pos, totalScanned: this.scanned.size, milestones: newlyUnlocked };
  }

  getRadarMarkers() {
    const out = [];
    for (const w of this.whales) out.push({ x: w.pos.x, z: w.pos.z, col: '#67e8f9', r: 4.5 });
    for (const s of this.sharks) out.push({ x: s.pos.x, z: s.pos.z, col: '#fb923c', r: 2.6 });
    if (this.leviathan) out.push({ x: this.leviathan.pos.x, z: this.leviathan.pos.z, col: '#f43f5e', r: 5.5 });
    return out;
  }

  /* -------------------- PER-FRAME MARINE ECOSYSTEM & STEALTH LEVIATHAN AI -------------------- */
  update(dt, t, playerPos, isUnderwater, lampOn, playerSpeed, inDungeon, onDamage = null) {
    if (!this.spec) return;
    if (inDungeon) { this.group.visible = false; return; }
    this.group.visible = true;

    // 1) Peaceful Migrating Whales + Occasional Deep Harmonic Whale Song!
    this.whaleSongCd -= dt;
    for (const w of this.whales) {
      w.ang += w.speed * dt;
      const nx = w.cx + Math.cos(w.ang) * w.radius;
      const nz = w.cz + Math.sin(w.ang) * w.radius;
      const ny = w.depth + Math.sin(t * 0.45 + w.ang) * 1.4;
      const bed = this.heightAt(nx, nz);
      const safeY = Math.min(-5.5, Math.max(bed + 4.5, ny));
      const lookX = w.cx + Math.cos(w.ang + 0.08) * w.radius;
      const lookZ = w.cz + Math.sin(w.ang + 0.08) * w.radius;
      w.pos.set(nx, safeY, nz);
      w.mesh.position.copy(w.pos);
      w.mesh.lookAt(lookX, safeY, lookZ);
      w.mesh.rotation.z = Math.sin(t * 1.1 + w.ang) * 0.06;
      if (isUnderwater && this.whaleSongCd <= 0 && w.pos.distanceTo(playerPos) < 95) {
        this.whaleSongCd = 18 + Math.random() * 12;
        if (this.onWhaleSong) this.onWhaleSong();
      }
    }

    // 2) Graceful Reef Sea Turtles
    for (const tr of this.turtles) {
      tr.ang += 0.24 * dt;
      const nx = tr.cx + Math.cos(tr.ang) * tr.radius;
      const nz = tr.cz + Math.sin(tr.ang) * tr.radius;
      const ny = Math.min(-1.6, Math.max(this.heightAt(nx, nz) + 1.2, tr.depth + Math.sin(t * 1.2 + tr.phase) * 0.55));
      tr.pos.set(nx, ny, nz);
      tr.mesh.position.copy(tr.pos);
      tr.mesh.lookAt(tr.cx + Math.cos(tr.ang + 0.15) * tr.radius, ny, tr.cz + Math.sin(tr.ang + 0.15) * tr.radius);
      tr.mesh.rotation.z = Math.sin(t * 2.2 + tr.phase) * 0.12;
    }

    // 3) Bioluminescent Alien Medusae (gentle vertical pulsing + mild close-contact shock)
    for (const j of this.jellies) {
      j.shockCd = Math.max(0, j.shockCd - dt);
      const pulse = Math.sin(t * 1.85 + j.phase);
      j.pos.y = j.baseY + pulse * 1.15;
      j.mesh.position.copy(j.pos);
      const sc = j.scale || 1.2;
      j.mesh.scale.set(sc * (1.0 + pulse * 0.09), sc * (1.0 - pulse * 0.07), sc * (1.0 + pulse * 0.09));
      j.mesh.rotation.y = t * 0.25 + j.phase;
      if (isUnderwater && j.shockCd <= 0 && j.pos.distanceTo(playerPos) < 2.2 && onDamage) {
        j.shockCd = 2.6;
        onDamage(6, '⚡ MEDUSA STING -6');
      }
    }

    // 4) Dynamic Scattering Fish Schools (90 fish InstancedMesh!)
    for (const sc of this.schools) {
      sc.ang += 0.18 * dt;
      sc.center.set(
        sc.cx + Math.cos(sc.ang) * 7.5,
        sc.depth + Math.sin(t * 0.8 + sc.ang) * 0.8,
        sc.cz + Math.sin(sc.ang) * 7.5
      );
      const dP = sc.center.distanceTo(playerPos);
      const spooked = isUnderwater && dP < 7.5;
      for (let i = 0; i < sc.boids.length; i++) {
        const b = sc.boids[i];
        const fx = sc.center.x + b.off.x + Math.sin(t * 2.6 + b.phase) * 0.65;
        const fy = sc.center.y + b.off.y + Math.cos(t * 2.1 + b.phase) * 0.35;
        const fz = sc.center.z + b.off.z + Math.cos(t * 2.4 + b.phase) * 0.65;
        if (spooked) {
          const away = new THREE.Vector3(fx - playerPos.x, fy - playerPos.y, fz - playerPos.z).normalize();
          b.scatter.lerp(away.multiplyScalar(4.8), Math.min(1, dt * 6));
        } else {
          b.scatter.multiplyScalar(Math.max(0, 1 - dt * 2.5));
        }
        sc.dummy.position.set(fx + b.scatter.x, Math.min(-1.0, fy + b.scatter.y), fz + b.scatter.z);
        sc.dummy.rotation.set(0, -sc.ang + Math.sin(t * 7 + b.phase) * 0.22, 0);
        sc.dummy.updateMatrix();
        sc.inst.setMatrixAt(i, sc.dummy.matrix);
      }
      sc.inst.instanceMatrix.needsUpdate = true;
    }

    // 5) Territorial Reef Sharks
    const sharkAggroR = (lampOn ? 24 : 15) * this.stealthMult;
    for (const sh of this.sharks) {
      sh.attackCd = Math.max(0, sh.attackCd - dt);
      sh.fleeT = Math.max(0, sh.fleeT - dt);
      const dP = sh.pos.distanceTo(playerPos);
      if (isUnderwater && sh.fleeT <= 0 && dP < sharkAggroR) {
        const toP = playerPos.clone().sub(sh.pos);
        if (toP.length() > 2.4) {
          toP.normalize();
          sh.pos.addScaledVector(toP, 7.4 * dt);
          sh.pos.y = Math.min(-1.8, Math.max(this.heightAt(sh.pos.x, sh.pos.z) + 1.4, sh.pos.y));
          sh.mesh.lookAt(playerPos.x, playerPos.y + 0.8, playerPos.z);
        }
        if (dP < 3.4 && sh.attackCd <= 0 && onDamage) {
          sh.attackCd = 2.4;
          sh.fleeT = 2.0; // circle away briefly after bite!
          onDamage(14, '🦈 REEF SHARK BITE -14');
        }
      } else {
        sh.ang += 0.42 * dt;
        const tx = sh.home.x + Math.cos(sh.ang) * sh.radius;
        const tz = sh.home.z + Math.sin(sh.ang) * sh.radius;
        const ty = Math.min(-3.0, Math.max(this.heightAt(tx, tz) + 2.2, sh.home.y + Math.sin(t * 1.4 + sh.ang) * 1.1));
        sh.pos.lerp(new THREE.Vector3(tx, ty, tz), Math.min(1, dt * 2.5));
        sh.mesh.lookAt(sh.home.x + Math.cos(sh.ang + 0.2) * sh.radius, ty, sh.home.z + Math.sin(sh.ang + 0.2) * sh.radius);
      }
      sh.mesh.position.copy(sh.pos);
      sh.mesh.rotation.z = Math.sin(t * 5.2 + sh.ang) * 0.14;
    }

    // 6) APEX ABYSSAL SERPENT LEVIATHAN — Light & Noise Stealth AI!
    const lv = this.leviathan;
    if (lv) {
      lv.roarCd = Math.max(0, lv.roarCd - dt);
      lv.attackCd = Math.max(0, lv.attackCd - dt);
      const dP = lv.pos.distanceTo(playerPos);
      this.levDist = dP;

      // Detection radius shrinks dramatically when Helmet Lamp [N] is OFF & diver moves quietly!
      const noiseBoost = playerSpeed > 5.5 ? 10 : 0;
      const detectR = ((lampOn ? lv.detectLit : lv.detectDark) + noiseBoost) * this.stealthMult;
      const inTrench = isUnderwater && playerPos.y < -12.0;

      if (inTrench && dP < detectR) {
        if (lv.state === 'patrol' && lv.roarCd <= 0) {
          lv.roarCd = 9.0;
          if (this.onLeviathanRoar) this.onLeviathanRoar(lampOn);
        }
        lv.state = dP < 16 ? 'charging' : 'stalking';
        const toP = playerPos.clone().add(new THREE.Vector3(0, 1.0, 0)).sub(lv.pos);
        if (toP.length() > 4.2) {
          toP.normalize();
          const spd = lv.state === 'charging' ? lv.speedChase : (lv.speedPatrol * 1.35);
          lv.pos.addScaledVector(toP, spd * dt);
        }
        lv.pos.y = Math.min(-10.0, Math.max(this.heightAt(lv.pos.x, lv.pos.z) + 3.0, lv.pos.y));
        lv.head.lookAt(playerPos.x, playerPos.y + 1.0, playerPos.z);
        if (dP < 5.6 && lv.attackCd <= 0 && onDamage) {
          lv.attackCd = 2.8;
          onDamage(lv.damage, '🐉 ABYSSAL LEVIATHAN STRIKE -26!');
        }
      } else {
        lv.state = 'patrol';
        lv.ang += 0.26 * dt;
        const tx = lv.cx + Math.cos(lv.ang) * lv.patrolR;
        const tz = lv.cz + Math.sin(lv.ang) * lv.patrolR;
        const ty = Math.min(-16.0, Math.max(this.heightAt(tx, tz) + 4.5, lv.depth + Math.sin(t * 0.9) * 3.2));
        lv.pos.lerp(new THREE.Vector3(tx, ty, tz), Math.min(1, dt * 1.8));
        lv.head.lookAt(lv.cx + Math.cos(lv.ang + 0.18) * lv.patrolR, ty, lv.cz + Math.sin(lv.ang + 0.18) * lv.patrolR);
      }
      this.levAlertState = lv.state;
      lv.head.position.copy(lv.pos);

      // Articulated Follow-the-Leader Serpent Spine (smooth slithering 26m body!)
      const activeSpineMat = lv.state === 'patrol' ? lv.spineMat : lv.alertMat;
      let prevPos = lv.pos;
      for (let i = 0; i < lv.segments.length; i++) {
        const seg = lv.segments[i];
        seg.fin.material = activeSpineMat;
        const spacing = 3.25 - i * 0.18;
        const diff = seg.pos.clone().sub(prevPos);
        const len = Math.max(0.001, diff.length());
        diff.multiplyScalar(spacing / len);
        seg.pos.copy(prevPos).add(diff);
        // Organic sinusoidal lateral slither
        seg.pos.x += Math.sin(t * (lv.state === 'patrol' ? 2.6 : 5.4) - i * 0.85) * 0.14;
        seg.mesh.position.copy(seg.pos);
        seg.mesh.lookAt(prevPos);
        prevPos = seg.pos;
      }
    }
  }

  /* -------------------- SAVE SERIALIZATION (v:5 CLOUD SAVE COMPATIBLE!) -------------------- */
  serialize() {
    return {
      scanned: [...this.scanned],
      unlocks: [...this.unlocks],
    };
  }

  hydrate(data) {
    if (!data) return;
    this.scanned = new Set(data.scanned || []);
    this.unlocks = new Set(data.unlocks || []);
  }
}
