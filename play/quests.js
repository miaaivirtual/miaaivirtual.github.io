/* ==========================================================================
 * AETHER-9 V5 (PHASE 2) · DATA-DRIVEN SIGNAL BOARD, INFINITE QUEST GENERATOR
 * & BADGES SYSTEM (100% loaded from play/data/quests.json!)
 *
 * Enforces all 5 V5 Bible Generator Rules:
 *  1) Never repeat template id OR zone among the 3 visible contracts
 *  2) qty = min(baseQty * 3, round(baseQty * (1 + 0.15 * level)))
 *  3) reward = round(base * (1 + 0.25 * conditions.length)) (x2 on Elite!)
 *  4) Only roll templates whose `requires` are unlocked
 *  5) Every 5th completed mission rolls a golden Elite Contract!
 * ========================================================================== */

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export class QuestBoardSystem {
  constructor() {
    this.spec = null;
    this.board = [];           // Always 3 active generated contracts
    this.trackedId = null;     // Currently pinned contract ID
    this.fixedProgress = {};   // { [missionId]: number }
    this.fixedClaimed = {};    // { [missionId]: true }
    this.unlocks = {};         // { jetpack_1: true, nano_forge_2: true, ... }
    this.badges = { b_survivor: true };
    this.completedInfinite = 0;
    this.eliteCompleted = 0;
    this.nextUid = 1;
    this.onChange = () => {};
    this.onNotify = () => {};
  }

  async init() {
    const res = await fetch('/play/data/quests.json?v=6.2');
    this.spec = await res.json();
    for (const fm of this.spec.fixedMissions) {
      if (this.fixedProgress[fm.id] === undefined) this.fixedProgress[fm.id] = 0;
    }
    return this.spec;
  }

  hasUnlock(key) {
    return !!this.unlocks[key];
  }

  grantBadge(badgeId) {
    if (!this.spec || this.badges[badgeId]) return false;
    const def = this.spec.badges.find((b) => b.id === badgeId);
    if (!def) return false;
    this.badges[badgeId] = true;
    this.onNotify('badge', def);
    this.onChange();
    return true;
  }

  zoneAt(x, z, y = 0) {
    if (!this.spec) return 'prado';
    if (y > 46) {
      const f = this.spec.zones.fortaleza;
      if (Math.hypot(x - f.x, z - f.z) < f.r + 4) return 'fortaleza';
    }
    let best = 'prado', bestD = Infinity;
    for (const [zid, zdef] of Object.entries(this.spec.zones)) {
      if (zdef.minY && y < zdef.minY) continue;
      const d = Math.hypot(x - zdef.x, z - zdef.z);
      if (d < zdef.r && d < bestD) { bestD = d; best = zid; }
    }
    return best;
  }

  /* -------------------- INFINITE CONTRACT GENERATOR (ALL 5 V5 RULES!) -------------------- */
  generateContract(playerLevel, unlockedReqs, usedTemplates, usedZones, forceElite = false) {
    if (!this.spec) return null;
    const eligible = this.spec.templates.filter((tpl) => {
      if (usedTemplates.has(tpl.id)) return false;
      if (!(tpl.requires || []).every((r) => unlockedReqs.has(r))) return false;
      // Must have at least one unused zone!
      return tpl.zones.some((z) => !usedZones.has(z));
    });
    if (!eligible.length) return null;

    const tpl = pickRandom(eligible);
    const validZones = tpl.zones.filter((z) => !usedZones.has(z));
    const zoneId = pickRandom(validZones);
    const zoneName = this.spec.zones[zoneId]?.name || zoneId;
    const target = pickRandom(tpl.targets);

    // Rule 2: Quantity = min(3 * base, round(base * (1 + 0.15 * level)))
    const scale = 1 + (this.spec.levelScale || 0.15) * Math.max(1, playerLevel);
    const rawQty = Math.round(tpl.baseQty * scale);
    const qty = Math.max(1, Math.min(Math.round(tpl.baseQty * (this.spec.qtyCapMult || 3)), rawQty));

    // Roll 0..2 conditions (Elite contracts always carry 2 conditions!)
    const condCount = forceElite ? 2 : Math.floor(Math.random() * 3);
    const condPool = [...this.spec.conditions];
    const pickedConds = [];
    for (let i = 0; i < condCount && condPool.length; i++) {
      const idx = Math.floor(Math.random() * condPool.length);
      pickedConds.push(condPool.splice(idx, 1)[0]);
    }

    // Rule 3: Reward = base * (1 + 0.25 * condCount), doubled on Elite!
    const mult = (1 + (this.spec.conditionBonus || 0.25) * pickedConds.length) * (forceElite ? 2.0 : 1.0);
    const reward = {};
    for (const [rk, rv] of Object.entries(tpl.reward)) {
      reward[rk] = Math.max(1, Math.round(rv * mult));
    }

    const title = forceElite
      ? `ELITE CONTRACT · ${tpl.name.toUpperCase()}`
      : `${tpl.name}: ${zoneName}`;
    const desc = `${tpl.verb} ${qty} ${target.label} (${zoneName})`;

    const hasTimer = pickedConds.find((c) => c.timerSec);
    return {
      uid: `sig_${this.nextUid++}_${Date.now().toString(36).slice(-3)}`,
      templateId: tpl.id,
      trackEvent: tpl.trackEvent,
      targetId: target.id,
      zoneId,
      zoneName,
      title,
      desc,
      qty,
      progress: 0,
      conditions: pickedConds.map((c) => ({ id: c.id, label: c.label, icon: c.icon })),
      reward,
      isElite: forceElite,
      accepted: false,
      completed: false,
      timerLeft: hasTimer ? hasTimer.timerSec : null,
      jetpackViolated: false,
    };
  }

  fillBoard(playerLevel = 1, unlockedReqs = new Set(['carbine', 'harvester', 'snap_build'])) {
    if (!this.spec) return;
    const slots = this.spec.boardSlots || 3;
    const usedTemplates = new Set(this.board.map((c) => c.templateId));
    const usedZones = new Set(this.board.map((c) => c.zoneId));

    while (this.board.length < slots) {
      const eliteDue = ((this.completedInfinite + this.board.filter((c) => c.isElite).length + 1) % (this.spec.eliteEvery || 5) === 0)
        && !this.board.some((c) => c.isElite);
      const c = this.generateContract(playerLevel, unlockedReqs, usedTemplates, usedZones, eliteDue);
      if (!c) break;
      usedTemplates.add(c.templateId);
      usedZones.add(c.zoneId);
      this.board.push(c);
    }
    if (!this.trackedId && this.board.length) {
      this.trackedId = this.board[0].uid;
      this.board[0].accepted = true;
    }
    this.onChange();
  }

  getTrackedContract() {
    return this.board.find((c) => c.uid === this.trackedId) || this.board[0] || null;
  }

  acceptContract(uid) {
    const c = this.board.find((x) => x.uid === uid);
    if (!c) return null;
    c.accepted = true;
    c.jetpackViolated = false;
    this.trackedId = c.uid;
    this.onChange();
    return c;
  }

  rerollContract(uid, playerLevel, unlockedReqs) {
    const idx = this.board.findIndex((x) => x.uid === uid);
    if (idx < 0) return null;
    const old = this.board[idx];
    const usedTemplates = new Set(this.board.filter((x) => x.uid !== uid).map((x) => x.templateId));
    const usedZones = new Set(this.board.filter((x) => x.uid !== uid).map((x) => x.zoneId));
    usedTemplates.add(old.templateId); // Force a fresh template!
    const fresh = this.generateContract(playerLevel, unlockedReqs, usedTemplates, usedZones, old.isElite);
    if (!fresh) return null;
    this.board[idx] = fresh;
    if (this.trackedId === uid) { this.trackedId = fresh.uid; fresh.accepted = true; }
    this.onChange();
    return fresh;
  }

  claimContract(uid, inv, grantXPFn, playerLevel, unlockedReqs) {
    const idx = this.board.findIndex((x) => x.uid === uid);
    if (idx < 0) return null;
    const c = this.board[idx];
    if (!c.completed) return null;

    for (const [k, v] of Object.entries(c.reward)) {
      if (k === 'xp') { if (grantXPFn) grantXPFn(v); }
      else if (inv) inv[k] = (inv[k] || 0) + v;
    }
    this.completedInfinite++;
    if (c.isElite) {
      this.eliteCompleted++;
      this.grantBadge('b_contract5');
    }
    this.board.splice(idx, 1);
    if (this.trackedId === uid) this.trackedId = null;
    this.fillBoard(playerLevel, unlockedReqs);
    this.onNotify('contract_claimed', c);
    return c;
  }

  /* -------------------- 12 FIXED MISSIONS PROGRESS & CLAIM -------------------- */
  setFixedProgress(id, value) {
    if (!this.spec) return;
    const def = this.spec.fixedMissions.find((m) => m.id === id);
    if (!def) return;
    const prev = this.fixedProgress[id] || 0;
    const next = Math.min(def.goal, Math.max(prev, value));
    if (next !== prev) {
      this.fixedProgress[id] = next;
      if (next >= def.goal && !this.fixedClaimed[id]) {
        this.onNotify('fixed_ready', def);
      }
      this.onChange();
    }
  }

  incFixedProgress(id, delta = 1) {
    this.setFixedProgress(id, (this.fixedProgress[id] || 0) + delta);
  }

  claimFixedMission(id, inv, grantXPFn) {
    if (!this.spec || this.fixedClaimed[id]) return null;
    const def = this.spec.fixedMissions.find((m) => m.id === id);
    if (!def || (this.fixedProgress[id] || 0) < def.goal) return null;
    this.fixedClaimed[id] = true;
    if (def.unlock) this.unlocks[def.unlock] = true;
    for (const [k, v] of Object.entries(def.reward || {})) {
      if (k === 'xp') { if (grantXPFn) grantXPFn(v); }
      else if (inv) inv[k] = (inv[k] || 0) + v;
    }
    // Award corresponding badges!
    if (id === 'primeira_luz')    this.grantBadge('b_beacon');
    if (id === 'lar')             this.grantBadge('b_architect');
    if (id === 'canto_do_recife') this.grantBadge('b_angler');
    if (id === 'a_oitava')        this.grantBadge('b_dungeon');
    this.onNotify('fixed_claimed', def);
    this.onChange();
    return def;
  }

  /* -------------------- LIVE GAMEPLAY EVENT ROUTER -------------------- */
  tick(dt, playerPos, isNight, usingJetpack) {
    if (!this.spec) return;
    const zId = this.zoneAt(playerPos.x, playerPos.z, playerPos.y);

    // Check proximity to Helios-9 Wreck for Fixed Mission #7 (Caixa Negra)
    if (zId === 'destrocos' && (this.fixedProgress.caixa_negra || 0) < 1) {
      this.setFixedProgress('caixa_negra', 1);
    }

    for (const c of this.board) {
      if (!c.accepted || c.completed) continue;
      if (usingJetpack && c.conditions.some((cd) => cd.id === 'sem_jetpack')) {
        c.jetpackViolated = true;
      }
      if (c.timerLeft !== null) {
        c.timerLeft = Math.max(0, c.timerLeft - dt);
        if (c.timerLeft <= 0) {
          c.timerLeft = 120;
          c.progress = 0;
        }
      }
      // Auto-complete visit / delivery contracts on arriving in target zone!
      if ((c.trackEvent === 'visit_zone' || c.trackEvent === 'deliver_zone') && zId === c.zoneId) {
        const needsNight = c.conditions.some((cd) => cd.id === 'noite');
        if (!needsNight || isNight) {
          c.progress = c.qty;
          c.completed = true;
          this.onNotify('contract_ready', c);
          this.onChange();
        }
      }
    }
  }

  onEvent(type, data = {}) {
    if (!this.spec) return;
    const zId = data.zoneId || (typeof data.x === 'number' ? this.zoneAt(data.x, data.z, data.y || 0) : 'prado');

    // 1) Update the 12 Fixed Missions!
    if (type === 'farm') {
      if (data.kind === 'alloy' && (zId === 'cemiterio' || zId === 'destrocos')) this.incFixedProgress('numero_de_serie', data.amt || 1);
      if (data.kind === 'crystal' && zId === 'vale') this.incFixedProgress('vozes_no_vale', data.amt || 1);
    } else if (type === 'fish') {
      this.incFixedProgress('canto_do_recife', data.amt || 2);
    } else if (type === 'scan_stag') {
      this.incFixedProgress('migracao', 1);
    } else if (type === 'cook') {
      this.incFixedProgress('fome_de_cristal', data.amt || 1);
    } else if (type === 'kill') {
      if (data.enemyType === 'interceptor' || data.enemyType === 'drone' || data.byTurret) {
        this.incFixedProgress('ceu_limpo', 1);
      }
      if (data.nearBeacon) this.incFixedProgress('noite_vermelha', 1);
      if (data.enemyType === 'titan') this.grantBadge('b_titan');
    } else if (type === 'build') {
      if (data.hasBeacon) this.setFixedProgress('primeira_luz', 1);
      if (typeof data.snapCount === 'number') this.setFixedProgress('ponte_para_o_ceu', data.snapCount);
      if (data.homeScore !== undefined) this.setFixedProgress('lar', data.homeScore);
    } else if (type === 'ship_ready') {
      this.grantBadge('b_pilot');
    } else if (type === 'dungeon_clear') {
      this.setFixedProgress('a_oitava', 1);
    }

    // 2) Update all accepted/visible Infinite Contracts on the Signal Board!
    for (const c of this.board) {
      if (c.completed) continue;
      if (c.conditions.some((cd) => cd.id === 'sem_jetpack') && c.jetpackViolated) continue;
      let hit = false;
      if (c.trackEvent === 'farm' && type === 'farm' && c.targetId === data.kind) hit = true;
      else if (c.trackEvent === 'kill' && type === 'kill' && (c.targetId === 'any_hostile' || c.targetId === data.enemyType)) hit = true;
      else if (c.trackEvent === 'fish' && type === 'fish') hit = true;
      else if (c.trackEvent === 'build_piece' && type === 'build_piece') hit = true;
      else if (c.trackEvent === 'dungeon_clear' && type === 'dungeon_clear') hit = true;

      if (hit) {
        c.progress = Math.min(c.qty, c.progress + (data.amt || 1));
        if (c.progress >= c.qty) {
          c.completed = true;
          this.onNotify('contract_ready', c);
        }
        this.onChange();
      }
    }
  }

  /* -------------------- SAVE SERIALIZATION (COMPATIBLE WITH CLOUD SAVE V5!) -------------------- */
  serialize() {
    return {
      board: this.board,
      trackedId: this.trackedId,
      fixedProgress: this.fixedProgress,
      fixedClaimed: this.fixedClaimed,
      unlocks: this.unlocks,
      badges: this.badges,
      completedInfinite: this.completedInfinite,
      eliteCompleted: this.eliteCompleted,
      nextUid: this.nextUid,
    };
  }

  hydrate(data, playerLevel = 1, unlockedReqs = new Set(['carbine', 'harvester', 'snap_build'])) {
    if (!data || typeof data !== 'object') {
      this.fillBoard(playerLevel, unlockedReqs);
      return;
    }
    this.board = Array.isArray(data.board) ? data.board : [];
    // Auto-localize any legacy pre-English saved contracts cleanly from current English quests.json!
    if (this.spec && this.board.length) {
      for (const c of this.board) {
        const tpl = this.spec.templates.find((t) => t.id === c.templateId);
        const zDef = this.spec.zones[c.zoneId];
        if (tpl && zDef) {
          const tgt = tpl.targets.find((x) => x.id === c.targetId) || tpl.targets[0];
          c.zoneName = zDef.name;
          c.title = c.isElite
            ? `ELITE CONTRACT · ${tpl.name.toUpperCase()}`
            : `${tpl.name}: ${zDef.name}`;
          c.desc = `${tpl.verb} ${c.qty} ${tgt.label} (${zDef.name})`;
          c.conditions = (c.conditions || []).map((cd) => {
            const specC = this.spec.conditions.find((sc) => sc.id === cd.id);
            return specC ? { id: specC.id, label: specC.label, icon: specC.icon } : cd;
          });
        }
      }
    }
    this.trackedId = data.trackedId || null;
    this.fixedProgress = { ...this.fixedProgress, ...(data.fixedProgress || {}) };
    this.fixedClaimed = { ...(data.fixedClaimed || {}) };
    this.unlocks = { ...(data.unlocks || {}) };
    this.badges = { b_survivor: true, ...(data.badges || {}) };
    this.completedInfinite = data.completedInfinite || 0;
    this.eliteCompleted = data.eliteCompleted || 0;
    this.nextUid = Math.max(1, data.nextUid || 1);
    this.fillBoard(playerLevel, unlockedReqs);
  }
}
