/* ==========================================================================
 * OCEAN FRONTIER V2 — STUDIO MINIMALIST PROGRESSIVE HUD, RADIALS & PANELS
 * - Zero mixed languages (100% i18n PT-PT / EN reactive!)
 * - Survival bars subtle when healthy, glowing pulse ONLY below 30%
 * - Oxygen ring ONLY visible underwater!
 * - Progressive Hotbar (1–0) hiding locked slots until unlocked!
 * - Minimap & Fog-of-War Map [M] hidden until ECHO is repaired!
 * - Hold [E] Quick Radial + [T] Companion Orders + Diegetic ECHO Radio Box!
 * ========================================================================== */
import { t, getLang, toggleLang, onLangChange } from '/play/i18n.js';
import { CRAFT_RECIPES, BUILD_PIECES, EQUIPMENT_CATALOG } from '/play/ch1_survival.js';
import { VESPER_POS, CAVE_POS, OBELISK_POS, ESCAPE_POD_POS, ECHO_CRASH_POS, ch1HeightAt } from '/play/ch1_world.js';

export class Ch1Hud {
  constructor(survival, quests, dayNight, actions = {}) {
    this.survival = survival;
    this.quests = quests;
    this.dayNight = dayNight;
    this.actions = actions;

    this.activeModal = null; // null | 'inventory' | 'crafting' | 'journal' | 'map' | 'menu'
    this.radialOpen = null;  // null | 'quick' | 'companion'
    this.echoHideAt = 0;
    this.bannerHideAt = 0;

    this.bindDOM();
    onLangChange(() => this.refreshAllLabels());
  }

  bindDOM() {
    this.$ = (id) => document.getElementById(id);
    this.elHudRoot    = this.$('hud-root');
    this.elCompass    = this.$('compass-strip');
    this.elClock      = this.$('hud-clock');
    this.elFps        = this.$('hud-fps');
    this.elObjTitle   = this.$('obj-title');
    this.elObjSteps   = this.$('obj-steps');
    this.elBarHp      = this.$('bar-hp');
    this.elBarHunger  = this.$('bar-hunger');
    this.elBarThirst  = this.$('bar-thirst');
    this.elBarTemp    = this.$('bar-temp');
    this.elTempVal    = this.$('val-temp');
    this.elO2Wrap     = this.$('o2-ring-wrap');
    this.elO2Arc      = this.$('o2-arc');
    this.elO2Val      = this.$('o2-val');
    this.elHotbar     = this.$('hotbar-row');
    this.elPrompt     = this.$('interact-prompt');
    this.elBuildBar   = this.$('build-hud-bar');
    this.elBuildName  = this.$('build-piece-name');
    this.elBuildState = this.$('build-valid-pill');
    this.elEchoBox    = this.$('echo-radio-box');
    this.elEchoImg    = this.$('echo-portrait');
    this.elEchoText   = this.$('echo-text');
    this.elBanner     = this.$('quest-banner');
    this.elBannerSub  = this.$('qb-sub');
    this.elBannerTit  = this.$('qb-title');
    this.elToasts     = this.$('toast-stack');
    this.elWaypoint   = this.$('world-waypoint');
    this.elWpDist     = this.$('wp-dist');
    this.elMinimapBox = this.$('minimap-wrap');
    this.elMinimapCvs = this.$('minimap-canvas');
    this.elModalWrap  = this.$('modal-overlay');
    this.elModalTitle = this.$('modal-title');
    this.elModalBody  = this.$('modal-body');
    this.elRadial     = this.$('radial-menu');
    this.elRadialTit  = this.$('radial-title');
    this.elRadialGrid = this.$('radial-grid');
    this.elMenu       = this.$('title-menu');
    this.elPressWarn  = this.$('pressure-warn');
    this.elScope      = this.$('sniper-scope');
    this.elScopeDist  = this.$('scope-dist');
    this.elScopeAmmo  = this.$('scope-ammo');
    this.elScopeHint  = this.$('scope-hint');

    this.$('btn-modal-close')?.addEventListener('click', () => this.closeModal());
    this.$('btn-lang-toggle')?.addEventListener('click', () => { toggleLang(); this.refreshAllLabels(); });
    this.$('btn-qual-toggle')?.addEventListener('click', () => {
      const q = this.actions.toggleQuality?.();
      this.refreshAllLabels(q);
    });
    this.$('btn-gender-toggle')?.addEventListener('click', () => {
      this.actions.toggleGender?.();
      this.refreshAllLabels();
    });
    this.$('btn-play-start')?.addEventListener('click', () => this.actions.startGame?.(false));
    this.$('btn-play-continue')?.addEventListener('click', () => this.actions.startGame?.(true));
    this.$('btn-play-intro')?.addEventListener('click', () => this.actions.replayIntro?.());
    this.$('btn-save-now')?.addEventListener('click', () => {
      this.actions.saveGame?.();
      this.showToast(t('menu.saved'));
    });

    this.renderHotbar();
    this.refreshAllLabels();
  }

  refreshAllLabels(qualityMode = null) {
    const langBtn = this.$('btn-lang-toggle');
    if (langBtn) langBtn.textContent = `${t('menu.language')}: ${t('menu.langName')}`;
    const qBtn = this.$('btn-qual-toggle');
    if (qBtn) {
      const q = qualityMode || this.actions.getQuality?.() || 'high';
      qBtn.textContent = `${t('menu.quality')}: ${t(q === 'low' ? 'menu.qualityLow' : 'menu.qualityHigh')}`;
    }
    const gBtn = this.$('btn-gender-toggle');
    if (gBtn) {
      const g = this.actions.getGender?.() || 'male';
      gBtn.textContent = `${t('menu.pilot')}: ${t(g === 'female' ? 'menu.pilotFemale' : 'menu.pilotMale')}`;
    }
    if (this.elScopeHint) this.elScopeHint.textContent = t('hud.scopeZoom');
    this.renderHotbar();
    this.renderQuestCard();
    if (this.activeModal) this.openModal(this.activeModal, true);
  }

  setMenuVisible(vis, hasSave = false) {
    if (!this.elMenu) return;
    this.elMenu.classList.toggle('hidden', !vis);
    if (this.elHudRoot) this.elHudRoot.classList.toggle('hidden', vis);
    const btnCont = this.$('btn-play-continue');
    const btnStart = this.$('btn-play-start');
    if (btnCont) btnCont.classList.toggle('hidden', !hasSave);
    if (btnStart) btnStart.textContent = hasSave ? t('menu.newGame') : t('menu.play');
  }

  showToast(text, warn = false) {
    if (!this.elToasts) return;
    const div = document.createElement('div');
    div.className = `toast-pill${warn ? ' warn' : ''}`;
    div.textContent = text;
    this.elToasts.appendChild(div);
    setTimeout(() => { div.classList.add('out'); setTimeout(() => div.remove(), 350); }, 2600);
  }

  showPickup(itemId, qty) {
    this.showToast(t('hud.pickup', { qty, item: t(`items.${itemId}`) }));
  }

  showEchoMessage(state, lineKey) {
    if (!this.elEchoBox) return;
    if (this.elEchoImg) {
      this.elEchoImg.src = state === 'repaired'
        ? '/play/assets_2d/portrait_echo_repaired.jpg'
        : '/play/assets_2d/portrait_echo_damaged.jpg';
    }
    if (this.elEchoText) this.elEchoText.textContent = t(lineKey);
    this.elEchoBox.classList.remove('hidden');
    this.echoHideAt = performance.now() + 7200;
  }

  showQuestBanner(titleKey) {
    if (!this.elBanner) return;
    if (this.elBannerSub) this.elBannerSub.textContent = t('hud.questComplete');
    if (this.elBannerTit) this.elBannerTit.textContent = t(titleKey);
    this.elBanner.classList.remove('hidden');
    this.bannerHideAt = performance.now() + 4200;
  }

  renderHotbar() {
    if (!this.elHotbar) return;
    this.elHotbar.innerHTML = '';
    this.survival.hotbar.forEach((sl, idx) => {
      if (!sl.unlocked) return; // Progressive HUD: HIDE locked slots until earned!
      const el = document.createElement('button');
      el.type = 'button';
      el.className = `hb-slot${this.survival.activeSlot === idx ? ' active' : ''}`;
      el.title = t(`items.${sl.id}`);
      const qty = sl.ammoKey ? (this.survival.inventory[sl.ammoKey] || 0)
        : (sl.kind === 'food' ? ((this.survival.inventory.meat_cooked || 0) || (this.survival.inventory.coconut || 0))
        : (sl.id === 'canteen' ? (this.survival.inventory.canteen_water || 0) : null));
      const numLbl = idx === 9 ? '0' : String(idx + 1);
      el.innerHTML = `
        <span class="hb-num">${numLbl}</span>
        <img src="/play/assets_2d/icons/${sl.icon}.png" alt="${t(`items.${sl.id}`)}" />
        ${qty !== null ? `<span class="hb-qty">${qty}</span>` : ''}
      `;
      el.addEventListener('click', () => {
        this.survival.selectSlot(idx);
        this.renderHotbar();
      });
      this.elHotbar.appendChild(el);
    });
  }

  renderQuestCard() {
    const view = this.quests.getActiveQuestView();
    if (this.elObjTitle) this.elObjTitle.textContent = t(view.titleKey);
    if (this.elObjSteps) {
      this.elObjSteps.innerHTML = view.steps.map(st => `
        <li class="${st.done ? 'done' : ''}">
          <span class="chk">${st.done ? '✓' : '○'}</span>
          <span>${t(st.key, st.vars || null)}</span>
        </li>
      `).join('');
    }
  }

  openModal(kind, forceRefresh = false) {
    if (!forceRefresh && this.activeModal === kind) { this.closeModal(); return; }
    this.closeRadial();
    this.activeModal = kind;
    if (this.elModalWrap) this.elModalWrap.classList.remove('hidden');
    if (document.pointerLockElement) document.exitPointerLock?.();

    if (kind === 'inventory') {
      this.elModalTitle.textContent = t('panels.inventoryTitle');
      const eqStats = this.survival.getEquipmentStats();
      const slotDefs = [
        ['head',  t('equip.head')],
        ['torso', t('equip.torso')],
        ['legs',  t('equip.legs')],
        ['feet',  t('equip.feet')],
      ];
      const slotsHtml = slotDefs.map(([sk, lbl]) => {
        const eqId = this.survival.equipped[sk];
        const eqObj = eqId ? EQUIPMENT_CATALOG[eqId] : null;
        return `
          <div class="equip-slot ${eqObj ? 'filled' : ''}">
            <span class="equip-slot-lbl">${lbl}</span>
            ${eqObj
              ? `<img src="/play/assets_2d/icons/${eqObj.icon}.png" alt="" />
                 <strong>${t(`items.${eqId}`)}</strong>
                 <button class="mini-btn" data-unequip="${sk}">${t('equip.unequipBtn')}</button>`
              : `<div class="equip-slot-empty">EVA</div>
                 <strong>${t('equip.empty')}</strong>`
            }
          </div>
        `;
      }).join('');

      const ownedList = [...this.survival.ownedGear];
      const gearLockerHtml = ownedList.length > 0 ? `
        <div class="equip-gear-list">${ownedList.map(gid => {
          const g = EQUIPMENT_CATALOG[gid];
          const isAct = this.survival.equipped[g.slot] === gid;
          return `
            <button type="button" class="gear-chip ${isAct ? 'active' : ''}" data-equip="${gid}">
              <img src="/play/assets_2d/icons/${g.icon}.png" alt="" />
              <span>${t(`items.${gid}`)}${isAct ? ' ✓' : ''}</span>
            </button>
          `;
        }).join('')}</div>
      ` : '';

      const equipPanelHtml = `
        <section class="equip-panel">
          <div class="equip-head">
            <h3>${t('equip.title')}</h3>
            <div class="equip-stats">
              <span class="stat-pill ${eqStats.armor > 0 ? 'good' : ''}">${t('equip.armorStat', { val: eqStats.armor })}</span>
              <span class="stat-pill">${t('equip.coldStat', { val: eqStats.coldResist })}</span>
              <span class="stat-pill ${eqStats.maxSafeDepth > 10 ? 'dive' : ''}">${t('equip.depthStat', { val: eqStats.maxSafeDepth })}</span>
              <span class="stat-pill ${eqStats.o2Mult > 1 ? 'dive' : ''}">${t('equip.o2Stat', { val: eqStats.o2Mult })}</span>
            </div>
          </div>
          <div class="equip-slots">${slotsHtml}</div>
          ${gearLockerHtml}
        </section>
      `;

      const entries = Object.entries(this.survival.inventory).filter(([k, v]) => !k.startsWith('_') && k !== 'canteen_water' && v > 0);
      const itemsHtml = entries.length === 0
        ? `<p class="empty-msg">${t('panels.emptyInventory')}</p>`
        : `<div class="inv-grid">${entries.map(([k, v]) => `
            <div class="inv-card" data-item="${k}">
              <img src="/play/assets_2d/icons/${k}.png" alt="" />
              <div class="inv-info">
                <strong>${t(`items.${k}`)}</strong>
                <small>${t(`itemDesc.${k}`)}</small>
              </div>
              <span class="inv-count">×${v}</span>
              ${(k === 'coconut' || k === 'meat_cooked') ? `<button class="mini-btn" data-use="${k}">${t('panels.useBtn')}</button>` : ''}
            </div>
          `).join('')}</div>`;

      this.elModalBody.innerHTML = equipPanelHtml + itemsHtml;

      this.elModalBody.querySelectorAll('[data-equip]').forEach(btn => {
        btn.addEventListener('click', () => {
          this.survival.equipArmor(btn.getAttribute('data-equip'));
          this.openModal('inventory', true);
        });
      });
      this.elModalBody.querySelectorAll('[data-unequip]').forEach(btn => {
        btn.addEventListener('click', () => {
          this.survival.unequipSlot(btn.getAttribute('data-unequip'));
          this.openModal('inventory', true);
        });
      });
      this.elModalBody.querySelectorAll('[data-use]').forEach(btn => {
        btn.addEventListener('click', () => {
          this.survival.consumeItem(btn.getAttribute('data-use'));
          this.renderHotbar();
          this.openModal('inventory', true);
        });
      });
    } else if (kind === 'crafting') {
      this.elModalTitle.textContent = t('panels.craftingTitle');
      const groups = [
        ['tools', t('equip.catTools')],
        ['ammo',  t('equip.catAmmo')],
        ['armor', t('equip.catArmor')],
      ];
      this.elModalBody.innerHTML = groups.map(([catKey, catTitle]) => {
        const list = CRAFT_RECIPES.filter(r => r.cat === catKey);
        const rowsHtml = list.map(r => {
          const can = this.survival.hasCost(r.cost);
          const owned = (r.unlockSlot && this.survival.isToolUnlocked(r.slotId))
            || (r.armorId && this.survival.ownedGear.has(r.armorId));
          const costsHtml = Object.entries(r.cost).map(([ck, cv]) => {
            const have = this.survival.inventory[ck] || 0;
            return `<span class="cost-chip ${have >= cv ? 'ok' : 'no'}">${t(`items.${ck}`)} ${have}/${cv}</span>`;
          }).join('');
          return `
            <div class="craft-row">
              <img src="/play/assets_2d/icons/${r.icon}.png" alt="" />
              <div class="craft-mid">
                <strong>${t(`items.${r.id}`)}</strong>
                <small>${t(`itemDesc.${r.id}`)}</small>
                <div class="cost-row">${costsHtml}</div>
              </div>
              <button class="craft-btn ${can && !owned ? 'ready' : ''}" data-craft="${r.id}" ${(!can || owned) ? 'disabled' : ''}>
                ${owned ? '✓' : t('panels.craftBtn')}
              </button>
            </div>
          `;
        }).join('');
        return `<div class="craft-section-hdr">${catTitle}</div><div class="craft-list">${rowsHtml}</div>`;
      }).join('');
      this.elModalBody.querySelectorAll('[data-craft]').forEach(btn => {
        btn.addEventListener('click', () => {
          if (this.survival.craftRecipe(btn.getAttribute('data-craft'))) {
            this.renderHotbar();
            this.renderQuestCard();
            if (this.survival.buildMode) this.closeModal();
            else this.openModal('crafting', true);
          }
        });
      });
    } else if (kind === 'journal') {
      this.elModalTitle.textContent = t('panels.journalTitle');
      const view = this.quests.getActiveQuestView();
      const logsHtml = this.quests.logs.map(lg => `
        <div class="log-entry ${lg.read ? 'read' : 'locked'}">
          <strong>${lg.read ? t(lg.titleKey) : '??? · ' + t('panels.tabLogs')}</strong>
          <p>${lg.read ? t(lg.textKey) : '—'}</p>
        </div>
      `).join('');
      this.elModalBody.innerHTML = `
        <div class="journal-wrap">
          <div class="j-card">
            <img class="j-portrait" src="/play/assets_2d/${this.quests.echoRepaired ? 'portrait_echo_repaired.jpg' : 'portrait_echo_damaged.jpg'}" alt="ECHO" />
            <div>
              <h3>${t(view.titleKey)}</h3>
              <p>${t(view.descKey)}</p>
            </div>
          </div>
          <h4>${t('panels.tabLogs')} (${this.quests.readLogIds.size}/${this.quests.logs.length})</h4>
          ${logsHtml}
          <h4>${t('menu.controls')}</h4>
          <div class="ctrl-grid">${Object.keys({ move:1, sprint:1, jump:1, crouch:1, interact:1, hotbar:1, inventory:1, craft:1, build:1, map:1, journal:1, flashlight:1, companion:1, sonar:1, scope:1 }).map(k => `<span>${t(`controlsList.${k}`)}</span>`).join('')}</div>
        </div>
      `;
    } else if (kind === 'map') {
      this.elModalTitle.textContent = t('panels.mapTitle');
      if (!this.quests.echoRepaired) {
        this.elModalBody.innerHTML = `<div class="map-locked"><img src="/play/assets_2d/portrait_echo_damaged.jpg" alt="" /><p>${t('panels.mapLocked')}</p></div>`;
      } else {
        this.elModalBody.innerHTML = `<canvas id="big-map-canvas" width="460" height="460" class="big-map-cvs"></canvas>`;
        this.drawMapCanvas(this.$('big-map-canvas'), this.actions.getPlayerPos?.(), this.actions.getPlayerYaw?.(), true);
      }
    }
  }

  closeModal() {
    this.activeModal = null;
    if (this.elModalWrap) this.elModalWrap.classList.add('hidden');
  }

  openRadial(kind) {
    this.closeModal();
    this.radialOpen = kind;
    if (document.pointerLockElement) document.exitPointerLock?.();
    if (!this.elRadial) return;
    this.elRadial.classList.remove('hidden');

    if (kind === 'quick') {
      this.elRadialTit.textContent = t('radial.title');
      const items = [
        { id: 'eat',      lbl: t('radial.eat'),      ico: 'meat_cooked', fn: () => { if (!this.survival.consumeItem('meat_cooked')) this.survival.consumeItem('coconut'); this.renderHotbar(); } },
        { id: 'drink',    lbl: t('radial.drink'),    ico: 'canteen',     fn: () => { if (!this.survival.consumeItem('canteen')) this.survival.consumeItem('coconut'); this.renderHotbar(); } },
        { id: 'torch',    lbl: t('radial.torch'),    ico: 'torch',       fn: () => this.survival.selectSlotById('torch') },
        { id: 'campfire', lbl: t('radial.campfire'), ico: 'campfire',    fn: () => this.survival.setBuildMode(true, BUILD_PIECES.findIndex(p => p.id === 'campfire')) },
        { id: 'scan',     lbl: t('radial.echoScan'), ico: 'echo_shard',  fn: () => this.quests.triggerEchoScan() },
        { id: 'sleep',    lbl: t('radial.sleep'),    ico: 'bedroll',     fn: () => this.actions.trySleep?.() },
      ];
      this.elRadialGrid.innerHTML = items.map((it, i) => `
        <button type="button" class="rad-btn" data-ri="${i}">
          <img src="/play/assets_2d/icons/${it.ico}.png" alt="" />
          <span>${it.lbl}</span>
        </button>
      `).join('');
      this.elRadialGrid.querySelectorAll('.rad-btn').forEach((btn, i) => {
        btn.addEventListener('click', () => { items[i].fn(); this.closeRadial(); });
      });
    } else if (kind === 'companion') {
      this.elRadialTit.textContent = t('companion.title');
      if (!this.quests.echoRepaired) {
        this.elRadialGrid.innerHTML = `<p class="empty-msg">${t('companion.locked')}</p>`;
        return;
      }
      const orders = [
        { id: 'follow', lbl: t('companion.follow'), ico: 'echo_shard' },
        { id: 'stay',   lbl: t('companion.stay'),   ico: 'shelter' },
        { id: 'scan',   lbl: t('companion.scan'),   ico: 'salvage_beam' },
        { id: 'light',  lbl: t('companion.lightToggle'), ico: 'torch' },
        { id: 'attack', lbl: t('companion.attack'), ico: 'stone_spear' },
        { id: 'carry',  lbl: t('companion.carry'),  ico: 'wood' },
      ];
      this.elRadialGrid.innerHTML = orders.map(o => `
        <button type="button" class="rad-btn" data-ord="${o.id}">
          <img src="/play/assets_2d/icons/${o.ico}.png" alt="" />
          <span>${o.lbl}</span>
        </button>
      `).join('');
      this.elRadialGrid.querySelectorAll('.rad-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const ord = btn.getAttribute('data-ord');
          this.quests.setEchoOrder(ord);
          this.survival.setCompanionOrder?.(ord);
          if (ord === 'follow') this.showToast(t('companion.stateFollow'));
          if (ord === 'stay')   this.showToast(t('companion.stateStay'));
          if (ord === 'scan')   this.showToast(t('companion.stateScan'));
          this.closeRadial();
        });
      });
    }
  }

  closeRadial() {
    this.radialOpen = null;
    if (this.elRadial) this.elRadial.classList.add('hidden');
  }

  drawMapCanvas(cvs, playerPos, playerYaw, showGrid = false) {
    if (!cvs || !playerPos) return;
    const ctx = cvs.getContext('2d');
    const W = cvs.width, H = cvs.height;
    ctx.fillStyle = '#051d33';
    ctx.fillRect(0, 0, W, H);

    const N = this.quests.fogGridSize;
    const cellW = W / N, cellH = H / N;
    for (let gz = 0; gz < N; gz++) {
      for (let gx = 0; gx < N; gx++) {
        const explored = this.quests.exploredCells[gz * N + gx] === 1;
        if (!explored) {
          ctx.fillStyle = '#07111e';
          ctx.fillRect(gx * cellW, gz * cellH, cellW + 0.5, cellH + 0.5);
          continue;
        }
        const wx = ((gx + 0.5) / N) * 256 - 128;
        const wz = ((gz + 0.5) / N) * 256 - 128;
        const h = ch1HeightAt(wx, wz);
        if (h < -3.0) ctx.fillStyle = '#0b517a';
        else if (h < 0.0) ctx.fillStyle = '#149bb3';
        else if (h < 1.8) ctx.fillStyle = '#d4b878';
        else if (h < 9.5) ctx.fillStyle = '#3d8848';
        else ctx.fillStyle = '#6f7c8a';
        ctx.fillRect(gx * cellW, gz * cellH, cellW + 0.5, cellH + 0.5);
      }
    }

    const toXY = (wx, wz) => [((wx + 128) / 256) * W, ((wz + 128) / 256) * H];
    // Landmark pins
    const pins = [
      [VESPER_POS.x, VESPER_POS.z, '#f97316', 'V'],
      [CAVE_POS.x, CAVE_POS.z, '#22d3ee', 'C'],
      [OBELISK_POS.x, OBELISK_POS.z, '#a855f7', 'O'],
      [ESCAPE_POD_POS.x, ESCAPE_POD_POS.z, '#facc15', 'P'],
    ];
    for (const [px, pz, col, ch] of pins) {
      const [sx, sy] = toXY(px, pz);
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(sx, sy, showGrid ? 5.5 : 3.5, 0, Math.PI * 2); ctx.fill();
      if (showGrid) {
        ctx.fillStyle = '#fff'; ctx.font = 'bold 11px Inter'; ctx.fillText(ch, sx + 8, sy + 4);
      }
    }
    // Player arrow
    const [ux, uy] = toXY(playerPos.x, playerPos.z);
    ctx.save();
    ctx.translate(ux, uy);
    ctx.rotate(-playerYaw + Math.PI);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, -6); ctx.lineTo(4.5, 5); ctx.lineTo(-4.5, 5); ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /* Per-Frame Lightweight HUD Update (Zero DOM Thrashing!) */
  updateFrame(playerPos, camYaw, camera, underwater, interactText, fpsVal, events = null) {
    const now = performance.now();
    if (this.echoHideAt && now > this.echoHideAt && this.elEchoBox) {
      this.elEchoBox.classList.add('hidden');
      this.echoHideAt = 0;
    }
    if (this.bannerHideAt && now > this.bannerHideAt && this.elBanner) {
      this.elBanner.classList.add('hidden');
      this.bannerHideAt = 0;
    }

    // Top clock, dynamic weather status & FPS
    if (this.elClock) {
      const stormTag = (events && events.stormIntensity > 0.35) ? ` · ⚡ ${t('hud.weatherStorm')}` : '';
      this.elClock.textContent = `${t('hud.day', { n: this.dayNight.dayNumber })} · ${t(`hud.${this.dayNight.phaseKey}`)}${stormTag}`;
    }
    if (this.elFps && fpsVal > 0) this.elFps.textContent = `${Math.round(fpsVal)} FPS`;

    // Compass heading indicator
    if (this.elCompass) {
      const deg = (((-camYaw * 180) / Math.PI) % 360 + 360) % 360;
      const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
      const dirTxt = dirs[Math.round(deg / 45) % 8];
      this.elCompass.textContent = `${dirTxt} · ${Math.round(deg)}°`;
    }

    // Survival Bars (subtle when > 30%, alert glow ONLY when low!)
    const v = this.survival.vitals;
    const setBar = (el, val) => {
      if (!el) return;
      el.style.width = `${Math.max(0, Math.min(100, val)).toFixed(1)}%`;
      el.parentElement?.parentElement?.classList.toggle('low', val < 30);
    };
    setBar(this.elBarHp, v.health);
    setBar(this.elBarHunger, v.hunger);
    setBar(this.elBarThirst, v.thirst);
    if (this.elBarTemp) {
      const tempPct = Math.max(0, Math.min(100, ((v.tempC - 2) / 34) * 100));
      this.elBarTemp.style.width = `${tempPct.toFixed(1)}%`;
      this.elBarTemp.parentElement?.parentElement?.classList.toggle('low', v.tempC < 12);
    }
    if (this.elTempVal) this.elTempVal.textContent = `${Math.round(v.tempC)}°C`;

    // Oxygen ring ONLY shown underwater + Mandatory Deep-Sea Crushing Pressure Alert!
    if (this.elO2Wrap) {
      this.elO2Wrap.classList.toggle('hidden', !underwater);
      if (underwater && this.elO2Arc) {
        const dash = 138.2 * (1.0 - v.oxygen / 100);
        this.elO2Arc.style.strokeDashoffset = dash.toFixed(1);
        this.elO2Wrap.classList.toggle('low', v.oxygen < 30);
      }
      if (underwater && this.elO2Val) this.elO2Val.textContent = `${Math.round(v.oxygen)}%`;
    }
    if (this.elPressWarn) {
      const showPress = underwater && this.survival.pressureWarning;
      this.elPressWarn.classList.toggle('hidden', !showPress);
      if (showPress) {
        this.elPressWarn.textContent = t('hud.pressureWarn', {
          depth: Math.round(this.survival.currentDepthM),
          max: Math.round(this.survival.pressureMaxSafe),
        });
      }
    }

    // Build mode bottom pill
    if (this.elBuildBar) {
      this.elBuildBar.classList.toggle('hidden', !this.survival.buildMode);
      if (this.survival.buildMode) {
        const bp = BUILD_PIECES[this.survival.buildIdx];
        if (this.elBuildName) this.elBuildName.textContent = `${t(bp.labelKey)} · ${t('build.hint')}`;
        if (this.elBuildState) {
          this.elBuildState.textContent = t(this.survival.ghostReason);
          this.elBuildState.className = `build-valid-pill ${this.survival.ghostValid ? 'ok' : 'bad'}`;
        }
      }
    }

    // Context interact prompt ([E] ...)
    if (this.elPrompt) {
      if (interactText) {
        this.elPrompt.textContent = interactText;
        this.elPrompt.classList.remove('hidden');
      } else {
        this.elPrompt.classList.add('hidden');
      }
    }

    // 3D World Waypoint projected cleanly onto screen!
    const qView = this.quests.getActiveQuestView();
    if (this.elWaypoint) {
      if (qView.waypoint && camera) {
        const proj = qView.waypoint.clone();
        proj.y += 1.6;
        const dist = Math.round(playerPos.distanceTo(qView.waypoint));
        proj.project(camera);
        if (proj.z < 1.0 && Math.abs(proj.x) <= 0.96 && Math.abs(proj.y) <= 0.92) {
          this.elWaypoint.classList.remove('hidden');
          this.elWaypoint.style.left = `${((proj.x * 0.5 + 0.5) * 100).toFixed(2)}%`;
          this.elWaypoint.style.top  = `${((-proj.y * 0.5 + 0.5) * 100).toFixed(2)}%`;
          if (this.elWpDist) this.elWpDist.textContent = `${dist}m`;
        } else {
          this.elWaypoint.classList.add('hidden');
        }
      } else {
        this.elWaypoint.classList.add('hidden');
      }
    }

    // Minimap (ONLY visible after repairing ECHO!)
    if (this.elMinimapBox) {
      this.elMinimapBox.classList.toggle('hidden', !this.quests.echoRepaired);
      if (this.quests.echoRepaired && this.elMinimapCvs) {
        this.drawMapCanvas(this.elMinimapCvs, playerPos, camYaw, false);
      }
    }
  }
}
