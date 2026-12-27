/* ==========================================================================
 * AETHER-9 V2 · PROCEDURAL WEB AUDIO ENGINE + $0 SUPABASE GOOGLE CLOUD SAVE
 * Expanded punchy SFX (Mining Beam Hum, Plasma Rifle, Rail-Cannon, Loot Orbs,
 * Timed Welding Build Ticks, Blocked Buzz, Fauna Scan, Quest Fanfare & Boss Roar)
 * + Safe Merge into Pedro's existing `public.game_saves` (`data.games.aether9_3d`)!
 * ========================================================================== */

const SUPABASE_URL = 'https://bmpvinhoaarzkjwjdxzg.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_UMr2ArK0oH_0NjHchTs0IQ_BbSglJRl';
const LOCAL_KEY = 'mia_aether9_save_v2';
const CLOUD_GAME_KEY = 'aether9_3d';

export class GameAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.volume = 0.8;
  }
  setVolume(v) { this.volume = Math.max(0, Math.min(1, v)); }
  ensure() {
    if (this.muted || this.volume <= 0.01) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }
  tone(type, f1, f2, dur, gainVal) {
    const c = this.ensure();
    if (!c) return;
    const now = c.currentTime;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f1, now);
    if (f2 !== f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), now + dur);
    g.gain.setValueAtTime(gainVal * this.volume, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    o.connect(g); g.connect(c.destination);
    o.start(now); o.stop(now + dur + 0.02);
  }
  plasmaShot() {
    this.tone('sawtooth', 880, 190, 0.12, 0.14);
    this.tone('square', 440, 110, 0.09, 0.08);
  }
  railCannon() {
    this.tone('sawtooth', 1420, 62, 0.36, 0.24);
    this.tone('sine', 220, 42, 0.42, 0.28);
  }
  mineTick() {
    this.tone('triangle', 680 + Math.random() * 240, 1120, 0.09, 0.09);
  }
  orbPickup() {
    this.tone('sine', 960, 1480, 0.12, 0.11);
  }
  buildTick() {
    this.tone('square', 520 + Math.random() * 160, 740, 0.06, 0.06);
  }
  buildComplete() {
    [440, 554, 659, 880].forEach((f, i) => setTimeout(() => this.tone('triangle', f, f * 1.02, 0.22, 0.13), i * 65));
  }
  blocked() {
    this.tone('sawtooth', 150, 95, 0.14, 0.12);
  }
  hit(crit = false) {
    this.tone('sawtooth', crit ? 260 : 160, 44, crit ? 0.22 : 0.14, crit ? 0.22 : 0.15);
  }
  jetpack() {
    this.tone('triangle', 125, 290, 0.15, 0.10);
  }
  scanFauna() {
    [523, 784, 1046].forEach((f, i) => setTimeout(() => this.tone('sine', f, f * 1.05, 0.18, 0.12), i * 70));
  }
  questDone() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => setTimeout(() => this.tone('triangle', f, f, 0.28, 0.15), i * 85));
  }
  puzzleLock() {
    [392, 523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone('sine', f, f, 0.30, 0.16), i * 80));
  }
  bossRoar() {
    this.tone('sawtooth', 110, 38, 0.72, 0.28);
    this.tone('square', 72, 28, 0.80, 0.20);
  }
  toggleMute() {
    this.muted = !this.muted;
    return !this.muted;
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
      const raw = localStorage.getItem(LOCAL_KEY);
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
    try { localStorage.removeItem(LOCAL_KEY); } catch {}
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
