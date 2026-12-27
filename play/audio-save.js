/* ==========================================================================
 * AETHER-9 · PROCEDURAL WEB AUDIO SFX ENGINE + UNIFIED GOOGLE CLOUD SAVE
 * - Zero audio files: synthesizes plasma bolts, crystal mining, jetpack hum,
 *   turret shots, puzzle lock chords, hover-car glide & boss alarm in pure JS!
 * - Cloud Save: plugs natively into miafuture.com's existing $0 Supabase +
 *   Google OAuth table (`public.game_saves`, key `data.games.aether9_3d`),
 *   safely merging without ever overwriting other Mia Future games!
 * ========================================================================== */

export class GameAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }
  _ensure() {
    if (this.muted) return null;
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
      return this.ctx;
    } catch (_) { return null; }
  }
  toggleMute() {
    this.muted = !this.muted;
    return !this.muted;
  }
  laser(pitch = 680) {
    const c = this._ensure(); if (!c) return;
    const t = c.currentTime;
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(pitch, t);
    o.frequency.exponentialRampToValueAtTime(140, t + 0.14);
    g.gain.setValueAtTime(0.08, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + 0.16);
  }
  mine() {
    const c = this._ensure(); if (!c) return;
    const t = c.currentTime;
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(520 + Math.random() * 240, t);
    o.frequency.exponentialRampToValueAtTime(980, t + 0.09);
    g.gain.setValueAtTime(0.09, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + 0.12);
  }
  build() {
    const c = this._ensure(); if (!c) return;
    const t = c.currentTime;
    [330, 440, 660].forEach((f, i) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f, t + i * 0.055);
      g.gain.setValueAtTime(0.07, t + i * 0.055);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.055 + 0.22);
      o.connect(g); g.connect(c.destination);
      o.start(t + i * 0.055); o.stop(t + i * 0.055 + 0.24);
    });
  }
  puzzleLock() {
    const c = this._ensure(); if (!c) return;
    const t = c.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(f, t + i * 0.08);
      g.gain.setValueAtTime(0.11, t + i * 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.08 + 0.45);
      o.connect(g); g.connect(c.destination);
      o.start(t + i * 0.08); o.stop(t + i * 0.08 + 0.48);
    });
  }
  hit(heavy = false) {
    const c = this._ensure(); if (!c) return;
    const t = c.currentTime;
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'square';
    o.frequency.setValueAtTime(heavy ? 120 : 210, t);
    o.frequency.exponentialRampToValueAtTime(42, t + (heavy ? 0.22 : 0.10));
    g.gain.setValueAtTime(heavy ? 0.12 : 0.06, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + (heavy ? 0.24 : 0.11));
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + 0.25);
  }
  jetpack() {
    const c = this._ensure(); if (!c) return;
    const t = c.currentTime;
    const buf = c.createBuffer(1, c.sampleRate * 0.12, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.4;
    const src = c.createBufferSource(); src.buffer = buf;
    const flt = c.createBiquadFilter(); flt.type = 'bandpass'; flt.frequency.value = 420;
    const g = c.createGain(); g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
    src.connect(flt); flt.connect(g); g.connect(c.destination);
    src.start(t);
  }
}

/* -------------------- UNIFIED LOCAL + GOOGLE CLOUD SAVE (SUPABASE $0) -------------------- */
const LOCAL_KEY = 'mia_aether9_save_v1';
const SUPABASE_URL = 'https://bmpvinhoaarzkjwjdxzg.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_UMr2ArK0oH_0NjHchTs0IQ_BbSglJRl';
const LIVE_HOSTS = ['miafuture.com', 'www.miafuture.com', 'miaaivirtual.github.io'];

export class CloudSaveManager {
  constructor(onStatusChange) {
    this.onStatus = onStatusChange || (() => {});
    this.isLive = LIVE_HOSTS.includes(location.hostname);
    this.client = null;
    this.user = null;
    this.state = this.isLive ? 'loading' : 'local';
    this._initSupabase();
  }

  _setState(st, label) {
    this.state = st;
    this.onStatus(st, label || st, this.user);
  }

  _initSupabase() {
    if (!this.isLive) {
      this._setState('local', 'Local Save (Preview)');
      return;
    }
    const boot = () => {
      try {
        this.client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
          auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
        });
        this.client.auth.onAuthStateChange((ev, session) => {
          const u = session?.user || null;
          if (ev === 'SIGNED_IN' && (location.hash.includes('access_token') || location.search.includes('code='))) {
            history.replaceState({}, document.title, location.pathname);
          }
          this.user = u;
          if (u) this._setState('signed-in', this.userName());
          else this._setState('signed-out', 'Google Cloud Save');
        });
        this.client.auth.getSession().then((r) => {
          const u = r?.data?.session?.user || null;
          this.user = u;
          if (u) this._setState('signed-in', this.userName());
          else this._setState('signed-out', 'Google Cloud Save');
        });
      } catch (_) {
        this._setState('local', 'Local Save');
      }
    };
    if (window.supabase?.createClient) return boot();
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
    s.async = true;
    s.onload = boot;
    s.onerror = () => this._setState('local', 'Local Save');
    document.head.appendChild(s);
  }

  userName() {
    const m = this.user?.user_metadata || {};
    return m.full_name || m.name || (this.user?.email || '').split('@')[0] || 'Explorer';
  }

  signInGoogle() {
    if (!this.isLive || !this.client) return false;
    this.client.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: location.origin + location.pathname },
    });
    return true;
  }

  signOut() {
    if (this.client) this.client.auth.signOut();
    this.user = null;
    this._setState('signed-out', 'Google Cloud Save');
  }

  loadLocal() {
    try {
      const raw = localStorage.getItem(LOCAL_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) { return null; }
  }

  saveLocal(stateObj) {
    try {
      const payload = { ...stateObj, savedAt: Date.now(), version: 1 };
      localStorage.setItem(LOCAL_KEY, JSON.stringify(payload));
      return payload;
    } catch (_) { return null; }
  }

  async pullCloud() {
    if (!this.client || !this.user) return null;
    try {
      const r = await this.client.from('game_saves').select('data').eq('user_id', this.user.id).maybeSingle();
      if (r.error) return null;
      return r.data?.data?.games?.aether9_3d || null;
    } catch (_) { return null; }
  }

  async pushCloud(stateObj) {
    const local = this.saveLocal(stateObj);
    if (!this.client || !this.user || !local) return false;
    try {
      this._setState('syncing', 'Syncing...');
      const r = await this.client.from('game_saves').select('data').eq('user_id', this.user.id).maybeSingle();
      const existing = (r.data && typeof r.data.data === 'object' && r.data.data) ? r.data.data : { games: {} };
      if (!existing.games || typeof existing.games !== 'object') existing.games = {};
      existing.games.aether9_3d = local;
      existing.owner = this.user.id;
      const up = await this.client.from('game_saves').upsert(
        { user_id: this.user.id, data: existing, updated_at: new Date().toISOString() },
        { onConflict: 'user_id' }
      );
      if (!up.error) {
        this._setState('signed-in', this.userName());
        return true;
      }
    } catch (_) {}
    this._setState('signed-in', this.userName());
    return false;
  }
}
