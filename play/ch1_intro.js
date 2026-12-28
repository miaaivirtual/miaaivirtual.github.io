/* ==========================================================================
 * OCEAN FRONTIER V2 — PHASE 2: CINEMATIC 60-75s STORY INTRO + SEAMLESS WAKEUP
 * - Uses 4 studio 16:9 Nano Banana paintings with smooth Ken Burns parallax,
 *   red cockpit alarm strobe, emerald beam impact shake, blackout ocean plunge
 *   with bubbles & muffled heartbeat, and real-time 3D eyelid-open beach wakeup!
 * - Instant Skip [ESC / Space / Button] -> drops straight onto beach with 0 menus!
 * ========================================================================== */
import { t } from '/play/i18n.js';

const INTRO_SLIDES = [
  {
    img: '/play/assets_2d/intro_01_cockpit.jpg',
    dur: 14.5,
    subKey: 'intro.line1',
    fx: 'alarm',
    zoomFrom: 1.0,
    zoomTo: 1.10,
    panX: -1.5,
  },
  {
    img: '/play/assets_2d/intro_02_beam.jpg',
    dur: 15.0,
    subKey: 'intro.line2',
    fx: 'beam',
    zoomFrom: 1.08,
    zoomTo: 1.0,
    panX: 1.5,
  },
  {
    img: '/play/assets_2d/intro_03_crash.jpg',
    dur: 15.5,
    subKey: 'intro.line3',
    fx: 'crash',
    zoomFrom: 1.0,
    zoomTo: 1.15,
    panX: -2.0,
  },
  {
    img: null, // Black screen underwater impact + rising bubbles + heartbeat + ECHO static!
    dur: 10.5,
    subKey: 'intro.line4',
    fx: 'blackout',
    zoomFrom: 1.0,
    zoomTo: 1.0,
    panX: 0,
  },
  {
    img: '/play/assets_2d/intro_04_impact.jpg',
    dur: 9.5,
    subKey: 'intro.wakeHint',
    fx: 'dawnReveal',
    zoomFrom: 1.12,
    zoomTo: 1.0,
    panX: 0,
  },
];
// Total runtime: ~65 seconds (right inside Pedro's 60–90 s cinematic target!)

export class IntroSequence {
  constructor(audio, onComplete) {
    this.audio = audio;
    this.onComplete = onComplete || (() => {});
    this.active = false;
    this.elapsed = 0;
    this.slideIdx = -1;
    this.sfxTimer = 0;
    this.wakeBlend = 0; // 0..1 real-time 3D eyelid-open camera transition!
    this.inWakeup3D = false;

    this.elRoot = document.getElementById('intro-overlay');
    this.elImg = document.getElementById('intro-art');
    this.elVignette = document.getElementById('intro-fx-layer');
    this.elYear = document.getElementById('intro-year');
    this.elShip = document.getElementById('intro-ship');
    this.elSub = document.getElementById('intro-sub');
    this.elProgress = document.getElementById('intro-progress-fill');
    this.elSkip = document.getElementById('btn-skip-intro');
    this.elEyelid = document.getElementById('wakeup-eyelids');

    this.totalDur = INTRO_SLIDES.reduce((s, a) => s + a.dur, 0);

    if (this.elSkip) {
      this.elSkip.addEventListener('click', (e) => {
        e.stopPropagation();
        this.skip();
      });
    }
  }

  start() {
    this.active = true;
    this.elapsed = 0;
    this.slideIdx = -1;
    this.sfxTimer = 0;
    this.inWakeup3D = false;
    this.wakeBlend = 0;
    if (this.elYear) this.elYear.textContent = t('intro.yearBadge');
    if (this.elShip) this.elShip.textContent = t('intro.shipName');
    if (this.elSkip) this.elSkip.textContent = t('menu.skipIntro');
    if (this.elRoot) {
      this.elRoot.classList.remove('hidden');
      this.elRoot.style.opacity = '1';
    }
    this.audio?.ensure?.();
  }

  skip() {
    if (!this.active && !this.inWakeup3D) return;
    this.active = false;
    if (this.elRoot) this.elRoot.classList.add('hidden');
    this.startWakeup3D(true);
  }

  startWakeup3D(fast = false) {
    this.inWakeup3D = true;
    this.wakeBlend = fast ? 0.55 : 0.0;
    if (this.elEyelid) {
      this.elEyelid.classList.remove('hidden');
      this.elEyelid.style.opacity = fast ? '0.5' : '1';
    }
    this.audio?.echoBeep?.();
  }

  update(dt) {
    if (this.inWakeup3D) {
      this.wakeBlend = Math.min(1.0, this.wakeBlend + dt * 0.34);
      if (this.elEyelid) {
        const open = Math.pow(this.wakeBlend, 0.7);
        this.elEyelid.style.setProperty('--open', `${(open * 100).toFixed(1)}%`);
        this.elEyelid.style.opacity = String(Math.max(0, 1.0 - this.wakeBlend * 1.15));
        if (this.wakeBlend >= 1.0) this.elEyelid.classList.add('hidden');
      }
      if (this.wakeBlend >= 1.0) {
        this.inWakeup3D = false;
        this.onComplete();
      }
      return { inIntro: false, inWakeup3D: true, wakeBlend: this.wakeBlend };
    }

    if (!this.active) return { inIntro: false, inWakeup3D: false, wakeBlend: 1.0 };

    this.elapsed += dt;
    if (this.elProgress) {
      this.elProgress.style.width = `${Math.min(100, (this.elapsed / this.totalDur) * 100)}%`;
    }

    // Determine active slide
    let acc = 0, idx = INTRO_SLIDES.length - 1, localT = 0;
    for (let i = 0; i < INTRO_SLIDES.length; i++) {
      if (this.elapsed < acc + INTRO_SLIDES[i].dur) {
        idx = i;
        localT = (this.elapsed - acc) / INTRO_SLIDES[i].dur;
        break;
      }
      acc += INTRO_SLIDES[i].dur;
    }

    if (this.elapsed >= this.totalDur) {
      this.active = false;
      if (this.elRoot) this.elRoot.classList.add('hidden');
      this.startWakeup3D(false);
      return { inIntro: false, inWakeup3D: true, wakeBlend: 0.0 };
    }

    const sl = INTRO_SLIDES[idx];
    if (idx !== this.slideIdx) {
      this.slideIdx = idx;
      this.sfxTimer = 0;
      if (this.elSub) this.elSub.textContent = t(sl.subKey);
      if (this.elImg) {
        if (sl.img) {
          this.elImg.src = sl.img;
          this.elImg.style.opacity = '1';
        } else {
          this.elImg.style.opacity = '0';
        }
      }
      if (this.elVignette) {
        this.elVignette.className = `intro-fx-layer fx-${sl.fx}`;
      }
      // Slide-entry dramatic audio cues!
      if (sl.fx === 'alarm') this.audio?.introAlarm?.();
      if (sl.fx === 'beam')  this.audio?.introBoom?.();
      if (sl.fx === 'crash') this.audio?.hullBreach?.();
      if (sl.fx === 'blackout') this.audio?.waterSplash?.();
      if (sl.fx === 'dawnReveal') this.audio?.echoBeep?.();
    }

    // Periodic atmospheric cues inside slide
    this.sfxTimer += dt;
    if (sl.fx === 'alarm' && this.sfxTimer > 2.6) { this.sfxTimer = 0; this.audio?.introAlarm?.(); }
    if (sl.fx === 'blackout' && this.sfxTimer > 1.8) { this.sfxTimer = 0; this.audio?.underwaterBubble?.(); }

    // Smooth Ken Burns zoom + crash shake!
    if (this.elImg && sl.img) {
      const z = sl.zoomFrom + (sl.zoomTo - sl.zoomFrom) * localT;
      let tx = sl.panX * localT;
      let ty = 0;
      if (sl.fx === 'beam' && localT < 0.35) {
        const sh = (1.0 - localT / 0.35) * 1.6;
        tx += (Math.random() - 0.5) * sh;
        ty += (Math.random() - 0.5) * sh;
      } else if (sl.fx === 'crash') {
        const sh = 0.85 + localT * 1.1;
        tx += (Math.random() - 0.5) * sh;
        ty += (Math.random() - 0.5) * sh;
      }
      this.elImg.style.transform = `scale(${z.toFixed(4)}) translate(${tx.toFixed(2)}%, ${ty.toFixed(2)}%)`;
    }

    return { inIntro: true, inWakeup3D: false, wakeBlend: 0.0 };
  }
}
