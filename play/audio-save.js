/* ==========================================================================
 * AETHER-9 V3 · MASTERED STUDIO AUDIO ENGINE (.mp3) + $0 GOOGLE CLOUD SAVE
 * Replaces raw browser oscillator beeps with mastered SciPy studio audio
 * buffers (polyphonic SFX + seamless No Man's Sky ocean/synth ambience).
 * ========================================================================== */

const SUPABASE_URL = 'https://bmpvinhoaarzkjwjdxzg.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_UMr2ArK0oH_0NjHchTs0IQ_BbSglJRl';
const LOCAL_KEY = 'mia_aether9_save_v3';
const CLOUD_GAME_KEY = 'aether9_3d';

const SFX_FILES = {
  plasma:    '/play/sfx/plasma_shot.mp3',
  rail:      '/play/sfx/rail_shot.mp3',
  harvest:   '/play/sfx/harvest_chime.mp3',
  hit:       '/play/sfx/hit_impact.mp3',
  explosion: '/play/sfx/explosion.mp3',
  footstep:  '/play/sfx/footstep.mp3',
  fanfare:   '/play/sfx/quest_fanfare.mp3',
  breach:    '/play/sfx/hull_breach.mp3',
  launch:    '/play/sfx/ship_launch.mp3',
  ambient:   '/play/sfx/ambient_planet_loop.mp3',
};

export class GameAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.ambGain = null;
    this.ambSource = null;
    this.buffers = {};
    this.loading = false;
    this.loaded = false;
    this.muted = false;
    this.volume = 0.8;
    this.lastStepAt = 0;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.muffleFilter = this.ctx.createBiquadFilter();
      this.muffleFilter.type = 'lowpass';
      this.muffleFilter.frequency.value = 18000;
      this.muffleFilter.Q.value = 0.7;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
      this.masterGain.connect(this.muffleFilter);
      this.muffleFilter.connect(this.ctx.destination);

      this.ambGain = this.ctx.createGain();
      this.ambGain.gain.value = 0.34;
      this.ambGain.connect(this.masterGain);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    if (!this.loading && !this.loaded) this.preload();
    return this.ctx;
  }

  async preload() {
    if (this.loading || this.loaded || !this.ctx) return;
    this.loading = true;
    await Promise.all(Object.entries(SFX_FILES).map(async ([key, url]) => {
      try {
        const r = await fetch(url);
        if (!r.ok) return;
        const arr = await r.arrayBuffer();
        this.buffers[key] = await this.ctx.decodeAudioData(arr);
      } catch {
        // Ignore single buffer decode errors gracefully
      }
    }));
    this.loaded = true;
    this.loading = false;
    this.startAmbient();
  }

  startAmbient() {
    if (!this.ctx || !this.buffers.ambient || this.ambSource) return;
    try {
      const src = this.ctx.createBufferSource();
      src.buffer = this.buffers.ambient;
      src.loop = true;
      src.connect(this.ambGain);
      src.start(0);
      this.ambSource = src;
    } catch {}
  }

  setVolume(v) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.masterGain && !this.muted) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.04);
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.04);
    }
    return !this.muted;
  }

  play(key, gain = 0.75, rateMin = 0.96, rateMax = 1.05) {
    if (this.muted || this.volume <= 0.01) return;
    const c = this.ensure();
    if (!c) return;
    const buf = this.buffers[key];
    if (!buf) return;
    try {
      const src = c.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = rateMin + Math.random() * (rateMax - rateMin);
      const g = c.createGain();
      g.gain.value = gain;
      src.connect(g);
      g.connect(this.masterGain);
      src.start(0);
    } catch {}
  }

  plasmaShot()    { this.play('plasma',    0.62, 0.93, 1.09); }
  railCannon()    { this.play('rail',      0.88, 0.97, 1.03); }
  mineTick()      { this.play('harvest',   0.26, 1.15, 1.38); }
  orbPickup()     { this.play('harvest',   0.52, 0.96, 1.12); }
  buildTick()     { this.play('hit',       0.22, 1.25, 1.45); }
  buildComplete() { this.play('fanfare',   0.65, 1.00, 1.02); }
  blocked()       { this.play('hit',       0.45, 0.55, 0.62); }
  hit(crit=false) { this.play('hit',       crit ? 0.85 : 0.55, crit ? 0.78 : 0.94, crit ? 0.88 : 1.08); }
  explosion()     { this.play('explosion', 0.86, 0.88, 1.08); }
  jetpack()       { this.play('launch',    0.34, 1.18, 1.32); }
  shipLaunch()    { this.play('launch',    0.85, 0.95, 1.05); }
  scanFauna()     { this.play('harvest',   0.68, 0.85, 0.95); }
  questDone()     { this.play('fanfare',   0.85, 0.99, 1.01); }
  puzzleLock()    { this.play('fanfare',   0.78, 1.08, 1.12); }
  bossRoar()      { this.play('explosion', 0.95, 0.55, 0.65); }
  hullBreach()    { this.play('breach',    0.90, 0.98, 1.02); }
  footstep(sprint = false) {
    const now = performance.now();
    const gap = sprint ? 260 : 390;
    if (now - this.lastStepAt < gap) return;
    this.lastStepAt = now;
    this.play('footstep', sprint ? 0.34 : 0.24, 0.88, 1.14);
  }
  playTone(freq = 392, dur = 0.28) {
    if (this.muted || this.volume <= 0.01) return;
    const c = this.ensure();
    if (!c) return;
    try {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = freq < 180 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, c.currentTime);
      g.gain.setValueAtTime(0.001, c.currentTime);
      g.gain.linearRampToValueAtTime(0.28, c.currentTime + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
      osc.connect(g); g.connect(this.masterGain);
      osc.start(); osc.stop(c.currentTime + dur + 0.02);
    } catch {}
  }
  corePickup(n = 1) {
    const notes = [440, 554.37, 659.25, 880];
    const base = notes[Math.min(notes.length - 1, Math.max(0, n - 1))];
    this.playTone(base, 0.24);
    setTimeout(() => this.playTone(base * 1.25, 0.32), 90);
    setTimeout(() => this.playTone(base * 1.5, 0.44), 190);
  }
  relayChime(locked = false, allSolved = false) {
    if (allSolved) {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => setTimeout(() => this.playTone(f, 0.42), i * 85));
    } else if (locked) {
      this.playTone(587.33, 0.28);
      setTimeout(() => this.playTone(880, 0.38), 110);
    } else {
      this.playTone(310, 0.16);
    }
  }
  beaconClimax() {
    if (this.muted || this.volume <= 0.01) return;
    const c = this.ensure();
    if (!c) return;
    try {
      const now = c.currentTime;
      // Deep sub-bass orbital ignition wave + soaring major-9 sci-fi harmonic crescendo!
      const sub = c.createOscillator(), sg = c.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(62, now);
      sub.frequency.exponentialRampToValueAtTime(110, now + 1.8);
      sub.frequency.exponentialRampToValueAtTime(48, now + 3.4);
      sg.gain.setValueAtTime(0.001, now);
      sg.gain.linearRampToValueAtTime(0.42, now + 0.35);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 3.5);
      sub.connect(sg); sg.connect(this.masterGain);
      sub.start(now); sub.stop(now + 3.55);

      const chord = [261.63, 392.0, 493.88, 587.33, 783.99, 1046.5];
      chord.forEach((freq, i) => {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = i % 2 === 0 ? 'triangle' : 'sine';
        const st = now + 0.15 + i * 0.16;
        osc.frequency.setValueAtTime(freq, st);
        g.gain.setValueAtTime(0.001, st);
        g.gain.linearRampToValueAtTime(0.16, st + 0.35);
        g.gain.exponentialRampToValueAtTime(0.001, st + 2.6);
        osc.connect(g); g.connect(this.masterGain);
        osc.start(st); osc.stop(st + 2.65);
      });
    } catch {}
    this.questDone();
  }
  underwaterBubble() {
    if (this.muted || this.volume <= 0.01) return;
    const c = this.ensure();
    if (!c) return;
    try {
      const now = c.currentTime;
      for (let i = 0; i < 3; i++) {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine';
        const f0 = 260 + i * 95 + Math.random() * 55;
        osc.frequency.setValueAtTime(f0, now + i * 0.09);
        osc.frequency.exponentialRampToValueAtTime(f0 * 2.1, now + i * 0.09 + 0.12);
        g.gain.setValueAtTime(0.001, now + i * 0.09);
        g.gain.linearRampToValueAtTime(0.08, now + i * 0.09 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.13);
        osc.connect(g); g.connect(this.masterGain);
        osc.start(now + i * 0.09); osc.stop(now + i * 0.09 + 0.14);
      }
    } catch {}
  }
  sonarPing() {
    if (this.muted || this.volume <= 0.01) return;
    const c = this.ensure();
    if (!c) return;
    try {
      const now = c.currentTime;
      for (const [f0, f1, peak, delay] of [[1240, 920, 0.24, 0], [1860, 1380, 0.12, 0.04], [620, 460, 0.14, 0.12]]) {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f0, now + delay);
        osc.frequency.exponentialRampToValueAtTime(f1, now + delay + 0.78);
        g.gain.setValueAtTime(0.001, now + delay);
        g.gain.linearRampToValueAtTime(peak, now + delay + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.88);
        osc.connect(g); g.connect(this.masterGain);
        osc.start(now + delay); osc.stop(now + delay + 0.92);
      }
    } catch {}
  }
  thunder() {
    if (this.muted || this.volume <= 0.01) return;
    const c = this.ensure();
    if (!c) return;
    try {
      const now = c.currentTime;
      // Filtered low-pass noise rumble + sub-bass thunder crack
      const len = Math.floor(c.sampleRate * 2.2);
      const buf = c.createBuffer(1, len, c.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * 0.75));
      const src = c.createBufferSource(); src.buffer = buf;
      const flt = c.createBiquadFilter(); flt.type = 'lowpass';
      flt.frequency.setValueAtTime(340, now);
      flt.frequency.exponentialRampToValueAtTime(75, now + 2.0);
      const g = c.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.45, now + 0.06);
      g.gain.exponentialRampToValueAtTime(0.001, now + 2.15);
      src.connect(flt); flt.connect(g); g.connect(this.masterGain);
      src.start(now);
    } catch {}
  }
  beamLaser() {
    if (this.muted || this.volume <= 0.01) return;
    const c = this.ensure();
    if (!c) return;
    try {
      const now = c.currentTime;
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(760, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.16);
      const flt = c.createBiquadFilter(); flt.type = 'bandpass'; flt.frequency.value = 1100; flt.Q.value = 2.0;
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.22, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
      osc.connect(flt); flt.connect(g); g.connect(this.masterGain);
      osc.start(now); osc.stop(now + 0.18);
    } catch {}
  }
  slashWhoosh() {
    if (this.muted || this.volume <= 0.01) return;
    const c = this.ensure();
    if (!c) return;
    try {
      const now = c.currentTime;
      const len = Math.floor(c.sampleRate * 0.18);
      const buf = c.createBuffer(1, len, c.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
      const src = c.createBufferSource(); src.buffer = buf;
      const flt = c.createBiquadFilter(); flt.type = 'bandpass';
      flt.frequency.setValueAtTime(1400, now);
      flt.frequency.exponentialRampToValueAtTime(420, now + 0.16);
      flt.Q.value = 1.6;
      const g = c.createGain(); g.gain.value = 0.28;
      src.connect(flt); flt.connect(g); g.connect(this.masterGain);
      src.start(now);
    } catch {}
  }
  tameChime() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => setTimeout(() => this.playTone(f, 0.34), i * 85));
  }
  abyssRumble() {
    if (this.muted || this.volume <= 0.01) return;
    const c = this.ensure();
    if (!c) return;
    try {
      const now = c.currentTime;
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(54, now);
      osc.frequency.exponentialRampToValueAtTime(34, now + 1.8);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.22, now + 0.35);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.9);
      osc.connect(g); g.connect(this.masterGain);
      osc.start(now); osc.stop(now + 1.95);
    } catch {}
  }
  whaleSong() {
    if (this.muted || this.volume <= 0.01) return;
    const c = this.ensure();
    if (!c) return;
    try {
      const now = c.currentTime;
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(142, now);
      osc.frequency.exponentialRampToValueAtTime(215, now + 0.85);
      osc.frequency.exponentialRampToValueAtTime(118, now + 2.4);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.16, now + 0.45);
      g.gain.exponentialRampToValueAtTime(0.001, now + 2.5);
      osc.connect(g); g.connect(this.masterGain);
      osc.start(now); osc.stop(now + 2.55);
    } catch {}
  }
  setUnderwaterMuffle(underwater) {
    if (!this.ctx || !this.muffleFilter) return;
    const freq = underwater ? 540 : 18000;
    this.muffleFilter.frequency.setTargetAtTime(freq, this.ctx.currentTime, 0.14);
  }
  axeChop() {
    this.play('hit', 0.62, 1.15, 1.32);
    this.playTone(135, 0.08);
  }
  treeFall() {
    this.play('explosion', 0.52, 0.58, 0.68);
    this.playTone(88, 0.42);
  }
  rockCrack() {
    this.play('hit', 0.66, 1.48, 1.72);
    this.playTone(620, 0.07);
  }
  rockShatter() {
    this.play('explosion', 0.56, 1.12, 1.28);
    this.play('hit', 0.55, 1.4, 1.6);
  }
  butcherSlice() {
    this.play('hit', 0.50, 0.92, 1.08);
    this.play('harvest', 0.36, 1.10, 1.25);
  }
  cookSizzle() {
    this.play('harvest', 0.46, 0.78, 0.92);
    this.playTone(523.25, 0.18);
    setTimeout(() => this.playTone(659.25, 0.24), 110);
  }
  waterSplash() {
    this.play('explosion', 0.36, 1.55, 1.85);
    this.underwaterBubble();
  }
  echoBeep() {
    this.playTone(740, 0.10);
    setTimeout(() => this.playTone(987.77, 0.14), 85);
  }
  snapBuild() {
    this.play('hit', 0.42, 1.25, 1.40);
    this.playTone(440, 0.12);
    setTimeout(() => this.playTone(659.25, 0.16), 65);
  }
  prowlerGrowl() {
    this.playTone(92, 0.42);
    setTimeout(() => this.playTone(68, 0.48), 120);
  }
  introAlarm() {
    this.playTone(880, 0.20);
    setTimeout(() => this.playTone(660, 0.24), 220);
  }
  introBoom() {
    this.play('explosion', 0.95, 0.55, 0.65);
    this.play('breach', 0.75, 0.85, 0.95);
  }
  uiClick() {
    this.playTone(560, 0.05);
  }
  fleshHit(crit = false) {
    this.play('hit', crit ? 0.92 : 0.68, crit ? 0.72 : 0.86, crit ? 0.84 : 1.02);
    if (this.muted || this.volume <= 0.01) return;
    const c = this.ensure();
    if (!c) return;
    try {
      const now = c.currentTime;
      const len = Math.floor(c.sampleRate * 0.14);
      const buf = c.createBuffer(1, len, c.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * 0.04));
      const src = c.createBufferSource(); src.buffer = buf;
      const flt = c.createBiquadFilter(); flt.type = 'bandpass';
      flt.frequency.setValueAtTime(crit ? 980 : 680, now);
      flt.frequency.exponentialRampToValueAtTime(220, now + 0.13);
      flt.Q.value = 1.4;
      const g = c.createGain(); g.gain.value = crit ? 0.42 : 0.28;
      src.connect(flt); flt.connect(g); g.connect(this.masterGain);
      src.start(now);
    } catch {}
  }
  harpoonFire() {
    if (this.muted || this.volume <= 0.01) return;
    const c = this.ensure();
    if (!c) return;
    try {
      const now = c.currentTime;
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.18);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.36, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.20);
      osc.connect(g); g.connect(this.masterGain);
      osc.start(now); osc.stop(now + 0.22);
      this.play('plasma', 0.42, 1.15, 1.32);
    } catch {}
  }
  heartbeatThump(intensity = 0.7) {
    if (this.muted || this.volume <= 0.01) return;
    const c = this.ensure();
    if (!c) return;
    try {
      const now = c.currentTime;
      for (const [delay, f0, amp] of [[0.0, 68, 0.34], [0.22, 56, 0.24]]) {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f0, now + delay);
        osc.frequency.exponentialRampToValueAtTime(32, now + delay + 0.18);
        g.gain.setValueAtTime(0.001, now + delay);
        g.gain.linearRampToValueAtTime(amp * intensity, now + delay + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.20);
        osc.connect(g); g.connect(this.masterGain);
        osc.start(now + delay); osc.stop(now + delay + 0.22);
      }
    } catch {}
  }
  nightHorrorSting() {
    if (this.muted || this.volume <= 0.01) return;
    const c = this.ensure();
    if (!c) return;
    try {
      const now = c.currentTime;
      // Eerie dissonant tritone dark pad + distant nocturnal predator rasp!
      for (const [freq, dur, pk] of [[116.54, 2.2, 0.12], [164.81, 2.4, 0.09], [58.27, 2.6, 0.18]]) {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.linearRampToValueAtTime(freq * 0.94, now + dur);
        const flt = c.createBiquadFilter(); flt.type = 'lowpass'; flt.frequency.value = 320;
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(pk, now + 0.45);
        g.gain.exponentialRampToValueAtTime(0.001, now + dur);
        osc.connect(flt); flt.connect(g); g.connect(this.masterGain);
        osc.start(now); osc.stop(now + dur + 0.05);
      }
    } catch {}
  }
  playerDeath() {
    if (this.muted || this.volume <= 0.01) return;
    const c = this.ensure();
    if (!c) return;
    try {
      const now = c.currentTime;
      // Heavy cinematic impact collapse + dark descending sub-bass death gong + visor flatline tone!
      this.play('explosion', 0.55, 0.45, 0.55);
      for (const [type, f0, f1, dur, pk] of [
        ['sine', 86, 28, 3.2, 0.42],
        ['triangle', 146.8, 110.0, 2.8, 0.20],
        ['sine', 138.6, 103.8, 2.8, 0.16],
      ]) {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(f0, now);
        osc.frequency.exponentialRampToValueAtTime(f1, now + dur);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(pk, now + 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, now + dur);
        osc.connect(g); g.connect(this.masterGain);
        osc.start(now); osc.stop(now + dur + 0.05);
      }
    } catch {}
  }
  templeResonance() {
    [220, 277.18, 329.63, 440, 554.37, 659.25].forEach((f, i) => setTimeout(() => this.playTone(f, 0.65), i * 110));
  }
  leviathanRoar() {
    if (this.muted || this.volume <= 0.01) return;
    const c = this.ensure();
    if (!c) return;
    try {
      const now = c.currentTime;
      for (const [type, f0, f1, peak] of [['sawtooth', 96, 36, 0.28], ['triangle', 62, 28, 0.32]]) {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(f0, now);
        osc.frequency.exponentialRampToValueAtTime(f1, now + 1.6);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(peak, now + 0.14);
        g.gain.exponentialRampToValueAtTime(0.001, now + 1.75);
        osc.connect(g); g.connect(this.masterGain);
        osc.start(now); osc.stop(now + 1.8);
      }
    } catch {}
  }
  bowShoot() {
    if (this.muted || this.volume <= 0.01) return;
    const c = this.ensure();
    if (!c) return;
    try {
      const now = c.currentTime;
      // Elastic bowstring twang + crisp arrow fletching air-whistle!
      const tw = c.createOscillator(), tg = c.createGain();
      tw.type = 'triangle';
      tw.frequency.setValueAtTime(240, now);
      tw.frequency.exponentialRampToValueAtTime(92, now + 0.14);
      tg.gain.setValueAtTime(0.001, now);
      tg.gain.linearRampToValueAtTime(0.32, now + 0.008);
      tg.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      tw.connect(tg); tg.connect(this.masterGain);
      tw.start(now); tw.stop(now + 0.20);

      const len = Math.floor(c.sampleRate * 0.20);
      const buf = c.createBuffer(1, len, c.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
      const src = c.createBufferSource(); src.buffer = buf;
      const flt = c.createBiquadFilter(); flt.type = 'bandpass';
      flt.frequency.setValueAtTime(2200, now);
      flt.frequency.exponentialRampToValueAtTime(980, now + 0.19);
      flt.Q.value = 3.2;
      const ng = c.createGain(); ng.gain.value = 0.24;
      src.connect(flt); flt.connect(ng); ng.connect(this.masterGain);
      src.start(now);
    } catch {}
  }
  sniperShot() {
    if (this.muted || this.volume <= 0.01) return;
    const c = this.ensure();
    if (!c) return;
    try {
      const now = c.currentTime;
      // High-caliber Longneck supersonic muzzle crack + resonant steel bolt-action chamber!
      this.play('rail', 0.92, 0.84, 0.92);
      this.play('explosion', 0.48, 1.35, 1.50);
      const len = Math.floor(c.sampleRate * 0.28);
      const buf = c.createBuffer(1, len, c.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * 0.055));
      const src = c.createBufferSource(); src.buffer = buf;
      const flt = c.createBiquadFilter(); flt.type = 'highpass'; flt.frequency.value = 950;
      const g = c.createGain(); g.gain.value = 0.46;
      src.connect(flt); flt.connect(g); g.connect(this.masterGain);
      src.start(now);
      // Metallic bolt-action slide clack 420ms later
      setTimeout(() => { this.playTone(980, 0.045); setTimeout(() => this.playTone(720, 0.055), 110); }, 420);
    } catch {}
  }
  pressureAlarm() {
    if (this.muted || this.volume <= 0.01) return;
    const c = this.ensure();
    if (!c) return;
    try {
      const now = c.currentTime;
      // Deep hull stress groan + double submarine depth klaxon!
      for (const [delay, freq] of [[0.0, 520], [0.18, 390]]) {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now + delay);
        const flt = c.createBiquadFilter(); flt.type = 'lowpass'; flt.frequency.value = 1100;
        g.gain.setValueAtTime(0.001, now + delay);
        g.gain.linearRampToValueAtTime(0.18, now + delay + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.15);
        osc.connect(flt); flt.connect(g); g.connect(this.masterGain);
        osc.start(now + delay); osc.stop(now + delay + 0.17);
      }
    } catch {}
  }
  armorEquip() {
    this.play('hit', 0.34, 1.35, 1.50);
    this.playTone(460, 0.07);
    setTimeout(() => this.playTone(740, 0.11), 65);
  }
}

export class CloudSaveManager {
  constructor(onStatus) {
    this.onStatus = onStatus || (() => {});
    this.sb = null;
    this.user = null;
    this.state = 'local';
    this.isProd = location.hostname.includes('miafuture.com');
    this.init();
  }
  async init() {
    if (!this.isProd) {
      this.onStatus('local', 'Local Save (Preview)');
      return;
    }
    try {
      const mod = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
      this.sb = mod.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
      const { data } = await this.sb.auth.getSession();
      this.user = data?.session?.user || null;
      this.updateStatus();
      this.sb.auth.onAuthStateChange((_ev, session) => {
        this.user = session?.user || null;
        this.updateStatus();
      });
    } catch {
      this.onStatus('local', 'Local Save');
    }
  }
  updateStatus() {
    if (this.user) {
      this.state = 'signed-in';
      const name = this.user.user_metadata?.full_name || this.user.email?.split('@')[0] || 'Google';
      this.onStatus('signed-in', name);
    } else {
      this.state = 'local';
      this.onStatus('local', 'Google Cloud Save');
    }
  }
  async signInGoogle() {
    if (!this.sb) return false;
    await this.sb.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin + '/play/' },
    });
    return true;
  }
  loadLocal() {
    try {
      const raw = localStorage.getItem(LOCAL_KEY) || localStorage.getItem('mia_aether9_save_v2');
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }
  saveLocal(payload) {
    try {
      localStorage.setItem(LOCAL_KEY, JSON.stringify({ ...payload, savedAt: Date.now() }));
      return true;
    } catch { return false; }
  }
  clearLocal() {
    try { localStorage.removeItem(LOCAL_KEY); localStorage.removeItem('mia_aether9_save_v2'); } catch {}
  }
  async pullCloud() {
    if (!this.sb || !this.user) return null;
    try {
      const { data, error } = await this.sb
        .from('game_saves')
        .select('data')
        .eq('user_id', this.user.id)
        .maybeSingle();
      if (error || !data?.data?.games?.[CLOUD_GAME_KEY]) return null;
      return data.data.games[CLOUD_GAME_KEY];
    } catch { return null; }
  }
  async pushCloud(payload) {
    const stamped = { ...payload, savedAt: Date.now() };
    this.saveLocal(stamped);
    if (!this.sb || !this.user) return false;
    try {
      this.onStatus('syncing', 'Syncing...');
      const { data: existing } = await this.sb
        .from('game_saves')
        .select('data')
        .eq('user_id', this.user.id)
        .maybeSingle();
      const merged = existing?.data && typeof existing.data === 'object' ? { ...existing.data } : {};
      merged.games = merged.games && typeof merged.games === 'object' ? { ...merged.games } : {};
      merged.games[CLOUD_GAME_KEY] = stamped;
      await this.sb.from('game_saves').upsert({
        user_id: this.user.id,
        data: merged,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id' });
      this.updateStatus();
      return true;
    } catch {
      this.updateStatus();
      return false;
    }
  }
}
