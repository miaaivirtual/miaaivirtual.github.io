/* MIACUT v2.0 Pro — Multi-Clip Split/Cut NLE, Drag/Resize Timeline, Real Waveform, Whisper AI & Neural Cutout */
(function () {
  'use strict';

  const canvas = document.getElementById('mcCanvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const waveCanvas = document.getElementById('mcWaveCanvas');
  const wctx = waveCanvas.getContext('2d');

  const S = {
    mode: 'demo',
    ratio: '16:9',
    w: 1280,
    h: 720,
    playing: false,
    curTime: 0,
    duration: 10,
    trimIn: 0,
    trimOut: 10,
    speed: 1,
    tlZoom: 1,
    snap: true,
    v1Hidden: false,
    t1Hidden: false,
    t1OnTop: true,
    v1OnTop: false,
    audioLinked: true,
    audioClips: [], // Independent A1 audio segments when audioLinked === false
    videoName: 'Demo Sequence',
    videoEl: null,
    musicEl: null,
    audioCtx: null,
    analyser: null,
    freqData: null,
    videoSrcNode: null,
    musicSrcNode: null,
    vidGain: null,
    musGain: null,
    mediaDest: null,
    wavePeaks: null,
    waveState: 'demo',
    muted: false,
    // Multi-segment V1 clips & selection
    clips: [
      { id: 1, label: 'Scene 1 · Hook', start: 0, end: 5.0, transIn: 'none' },
      { id: 2, label: 'Scene 2 · Main', start: 5.0, end: 10.0, transIn: 'flash_gold' }
    ],
    nextClipId: 3,
    selected: null, // { type: 'clip'|'cue', index: number }
    cutTrans: 'none',
    trDur: 0.35,
    motionFx: 'none',
    vfx: { scanlines: false, rgbSplit: false, grain: false, letterbox: false, pulse: false, mirror: false, glow: false, vcr: false, invert: false, halo: false },
    undoStack: [],
    redoStack: [],
    // Captions
    capStyle: 'hormozi',
    capSize: 54,
    capY: 78,
    capAccent: '#e8c97e',
    cues: [
      { start: 0.2, end: 2.6, text: 'WELCOME TO MIACUT PRO STUDIO', demo: true },
      { start: 2.7, end: 5.2, text: 'DRAG CAPTIONS · PRESS S TO SPLIT', demo: true },
      { start: 5.3, end: 7.7, text: 'AI CUTOUT + COLOR LUTS + ZERO WATERMARK', demo: true },
      { start: 7.8, end: 9.8, text: '100% FREE IN YOUR BROWSER', demo: true }
    ],
    // Color & FX
    lut: 'none',
    bri: 100, con: 100, sat: 100, vig: 25, zoom: 100,
    chroma: false, chromaSens: 55,
    topText: '', handle: '', progBar: true, waveBar: false,
    waveStyle: 'bars',
    // Unified On-Screen Drag & Resize Transform Boxes (normalized 0..1)
    elPos: {
      wave:   { x: 0.5, y: 0.90, scale: 1.0 },
      cap:    { x: 0.5, y: 0.78, scale: 1.0 },
      hook:   { x: 0.5, y: 0.08, scale: 1.0 },
      cutout: { x: 0.80, y: 0.72, scale: 1.0 }
    },
    canvasSel: null, // { kind: 'wave'|'cap'|'hook'|'cutout'|'sticker', idx?: number }
    stickers: [], // { text, x (0..1), y (0..1), bg, color, scale }
    mediaBin: [], // { id, name, kind: 'video'|'audio'|'image', url, file, el, duration }
    nextMediaId: 1,
    layers: [], // { id, type: 'text'|'video'|'audio', label, start, end, text?, color?, x, y, scale, mediaEl?, isImg? }
    nextLayerId: 1,
    trackOrder: [], // CapCut-style track rows (bottom -> top = back -> front)
    trackMeta: {},  // { [trackId]: { kind: 'video'|'text'|'fx'|'audio', hidden, locked } }
    nextTrackId: 1,
    exportCancelled: false,
    voicePro: false, hpNode: null, eqNode: null, compNode: null,
    // Cutout Studio
    cutOrigImg: null,
    cutResultCanvas: null,
    cutBgMode: 'transparent',
    cutBgCol: '#090909',
    cutOutline: 0,
    cutOutlineCol: '#e8c97e',
    cutShadow: 20,
    pipCutout: null,
    exporting: false,
    lastRaf: performance.now()
  };

  const LUT_FILTERS = {
    none: '',
    oled: 'contrast(124%) brightness(92%) saturate(112%)',
    cyber: 'contrast(118%) saturate(155%) hue-rotate(-14deg)',
    film35: 'sepia(24%) contrast(108%) saturate(115%) brightness(98%)',
    teal: 'contrast(115%) saturate(128%) hue-rotate(-8deg)',
    bw: 'grayscale(100%) contrast(132%)',
    vhs: 'contrast(122%) saturate(140%) sepia(18%)',
    dream: 'brightness(108%) contrast(94%) saturate(118%)'
  };

  /* ============================================================================
     AUTO-SAVE ENGINE (localStorage state + IndexedDB video/music file blobs!)
  ============================================================================ */
  const LS_KEY = 'miacut_project_v4';
  function openDb() {
    return new Promise((res, rej) => {
      const req = indexedDB.open('miacut_media_db', 1);
      req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains('files')) req.result.createObjectStore('files'); };
      req.onsuccess = () => res(req.result);
      req.onerror = () => rej(req.error);
    });
  }
  async function idbPut(key, blob) {
    try {
      const db = await openDb();
      const tx = db.transaction('files', 'readwrite');
      tx.objectStore('files').put(blob, key);
    } catch (e) {}
  }
  async function idbGet(key) {
    try {
      const db = await openDb();
      return await new Promise(res => {
        const req = db.transaction('files', 'readonly').objectStore('files').get(key);
        req.onsuccess = () => res(req.result || null);
        req.onerror = () => res(null);
      });
    } catch (e) { return null; }
  }
  async function idbClear() {
    try {
      const db = await openDb();
      db.transaction('files', 'readwrite').objectStore('files').clear();
    } catch (e) {}
  }

  async function idbDel(key) {
    try {
      const db = await openDb();
      db.transaction('files', 'readwrite').objectStore('files').delete(key);
    } catch (e) {}
  }

  /* ============================================================================
     MIACUT v13 UNIFIED MEDIA ENGINE
     The Project Bin is the single source of truth: every V1 clip, overlay, audio
     block and A1 segment references a bin item by mediaId. Files are persisted
     100% locally (IndexedDB) so a page reload restores every clip, not just one.
  ============================================================================ */
  const RUNTIME_KEYS = new Set(['mediaEl', 'peaks', '_vidEl', '_gain', '_rx', '_ry', '_rrot', '_bw', '_bh', '_origOff', '_baseStart', '_baseEnd', '_toNewTrack']);
  function cleanForSave(o) {
    const r = {};
    for (const k in o) {
      if (RUNTIME_KEYS.has(k)) continue;
      const v = o[k];
      if (typeof v === 'function') continue;
      if (v && typeof v === 'object' && (v instanceof HTMLElement || (window.AudioNode && v instanceof AudioNode))) continue;
      r[k] = v;
    }
    if (r.thumb && String(r.thumb).startsWith('blob:')) delete r.thumb;
    return r;
  }
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  function getMediaById(id) { return id == null ? null : (S.mediaBin.find(m => m.id === id) || null); }
  function getClipMedia(clip) { return clip ? getMediaById(clip.mediaId) : null; }
  function hasRealClips() { return S.clips.some(c => c.mediaId != null); }
  function baseMode() { return hasRealClips() ? 'video' : (S.clips.length ? 'demo' : 'empty'); }
  function clipAt(t) {
    let edge = null;
    for (const c of S.clips) {
      if (t >= c.start && t < c.end) return c;
      if (!edge && t >= c.start && t <= c.end + 0.001) edge = c;
    }
    return edge;
  }
  function releaseMediaEl(el) {
    if (!el || typeof el.pause !== 'function') return;
    try { el.pause(); } catch (e) {}
    try { if (el._src) el._src.disconnect(); if (el._gain) el._gain.disconnect(); } catch (e) {}
    try { el.removeAttribute('src'); el.load(); } catch (e) {}
    el._released = true;
  }
  function releaseMediaItem(m) {
    if (!m) return;
    if (m.el && typeof m.el.pause === 'function') releaseMediaEl(m.el);
    if (m._aEl) releaseMediaEl(m._aEl);
    if (m.url) { try { URL.revokeObjectURL(m.url); } catch (e) {} }
    m.el = null; m._aEl = null; m._routed = false;
  }
  function guessKind(file) {
    const t = file.type || '';
    if (t.startsWith('video/')) return 'video';
    if (t.startsWith('audio/')) return 'audio';
    if (t.startsWith('image/')) return 'image';
    const n = (file.name || '').toLowerCase();
    if (/\.(mp4|mov|webm|mkv|m4v|avi)$/.test(n)) return 'video';
    if (/\.(mp3|wav|m4a|aac|ogg|flac|opus)$/.test(n)) return 'audio';
    if (/\.(png|jpe?g|gif|webp|svg|bmp|avif)$/.test(n)) return 'image';
    return null;
  }

  // Register a file in the Project Bin (or relink an offline placeholder with the same name)
  function registerMediaFile(file, opts = {}) {
    return new Promise((resolve) => {
      const kind = guessKind(file);
      if (!kind) { resolve(null); return; }
      let item = opts.forceId != null
        ? S.mediaBin.find(m => m.id === opts.forceId)
        : S.mediaBin.find(m => m.offline && m.name === file.name && m.kind === kind);
      const relinked = !!(item && item.offline && opts.forceId == null);
      if (!item) {
        item = { id: opts.forceId != null ? opts.forceId : S.nextMediaId++, name: file.name, kind, duration: 0, thumb: null, peaks: null };
        S.mediaBin.push(item);
      }
      if (item.id >= S.nextMediaId) S.nextMediaId = item.id + 1;
      item.offline = false; item.file = file; item.url = URL.createObjectURL(file); item.relinked = relinked;
      if (opts.persist !== false) idbPut('media_' + item.id, file);
      let done = false;
      const finish = () => {
        if (done) return; done = true;
        if (relinked) relinkLayersForItem(item);
        renderMediaBin(); resolve(item);
      };
      if (kind === 'video') {
        const v = document.createElement('video');
        v.preload = 'auto'; v.playsInline = true; v.muted = true; v.crossOrigin = 'anonymous';
        v.addEventListener('seeked', () => { if (!S.playing) drawFrame(S.curTime); });
        v.addEventListener('loadeddata', () => {
          // Keep main playback element parked at 0.000s I-frame (zero startup seek delay!); grab thumbnail via disposable reader if frame 0 is dark
          try {
            const tc = document.createElement('canvas'); tc.width = 96; tc.height = 54;
            const tctx = tc.getContext('2d');
            tctx.drawImage(v, 0, 0, 96, 54);
            item.thumb = tc.toDataURL('image/jpeg', 0.65);
          } catch (e) {}
          const tv = document.createElement('video');
          tv.preload = 'metadata'; tv.muted = true; tv.playsInline = true; tv.crossOrigin = 'anonymous';
          const cleanTv = () => { try { tv.removeAttribute('src'); tv.load(); } catch (e) {} };
          tv.addEventListener('loadedmetadata', () => {
            try { tv.currentTime = Math.min(0.25, Math.max(0.05, (tv.duration || 1) * 0.1)); } catch (e) { cleanTv(); }
          }, { once: true });
          tv.addEventListener('seeked', () => {
            try {
              const tc = document.createElement('canvas'); tc.width = 96; tc.height = 54;
              tc.getContext('2d').drawImage(tv, 0, 0, 96, 54);
              item.thumb = tc.toDataURL('image/jpeg', 0.65);
              renderMediaBin(); renderAllTimeline();
            } catch (e) {}
            cleanTv();
          }, { once: true });
          tv.addEventListener('error', cleanTv, { once: true });
          tv.src = item.url;
          renderMediaBin(); renderAllTimeline();
          if (!S.playing) drawFrame(S.curTime);
        }, { once: true });
        v.onloadedmetadata = () => {
          item.duration = Math.max(0.1, v.duration || 5);
          finish();
        };
        v.onerror = () => { item.offline = true; finish(); };
        item.el = v; v.src = item.url; v.load();
        decodeFilePeaks(file, pk => { item.peaks = pk; onPeaksReady(item); });
      } else if (kind === 'audio') {
        const a = document.createElement('audio');
        a.preload = 'metadata';
        a.onloadedmetadata = () => { item.duration = Math.max(0.1, a.duration || 3); finish(); };
        a.onerror = () => { item.offline = true; finish(); };
        item.el = a; a.src = item.url;
        decodeFilePeaks(file, pk => { item.peaks = pk; onPeaksReady(item); });
      } else {
        const im = new Image();
        im.onload = () => {
          item.duration = 4;
          try {
            const tc = document.createElement('canvas'); tc.width = 96; tc.height = 54;
            const sc = Math.max(96 / im.naturalWidth, 54 / im.naturalHeight);
            tc.getContext('2d').drawImage(im, (96 - im.naturalWidth * sc) / 2, (54 - im.naturalHeight * sc) / 2, im.naturalWidth * sc, im.naturalHeight * sc);
            item.thumb = tc.toDataURL('image/jpeg', 0.7);
          } catch (e) {}
          finish();
        };
        im.onerror = () => { item.offline = true; finish(); };
        item.el = im; im.src = item.url;
      }
    });
  }
  function onPeaksReady(item) {
    S.layers.forEach(l => { if (l.mediaId === item.id && l.type === 'audio') l.peaks = item.peaks; });
    const first = S.clips.find(c => c.mediaId != null);
    if (first && first.mediaId === item.id) { S.wavePeaks = item.peaks; S.waveState = 'real'; }
    renderAllTimeline();
  }
  // Re-attach live media to every overlay/audio layer that references a (re)linked bin item
  function relinkLayersForItem(item) {
    S.layers.forEach(l => {
      if (l.mediaId !== item.id) return;
      if (l.type === 'video' && l.isImg) { if (!l.mediaEl || l.mediaEl._released) l.mediaEl = item.el; }
      else if ((l.type === 'video' || l.type === 'audio') && (!l.mediaEl || l.mediaEl._released)) l.mediaEl = createLayerMediaEl(item, l.type);
      if (l.type === 'audio') l.peaks = item.peaks;
    });
  }
  // ONE playback element per source for the V1 main track, routed through WebAudio (export + mute + volume)
  function ensurePlayEl(m) {
    if (!m || m.kind !== 'video' || !m.el || m.offline) return null;
    if (!m._routed) {
      ensureAudio();
      try {
        const src = S.audioCtx.createMediaElementSource(m.el);
        const g = S.audioCtx.createGain();
        src.connect(g); g.connect(S.vidBus);
        m.el._src = src; m.el._gain = g;
      } catch (e) {}
      m._routed = true;
      m.el.muted = false; m.el.volume = 1;
    }
    return m.el;
  }
  // Dedicated audio element per source for UNLINKED A1 audio blocks (truly independent from the picture)
  function ensureA1AudioEl(m) {
    if (!m || m.offline || !m.url) return null;
    if (!m._aEl) {
      ensureAudio();
      const a = document.createElement('audio');
      a.preload = 'auto'; a.src = m.url;
      try {
        const src = S.audioCtx.createMediaElementSource(a);
        const g = S.audioCtx.createGain();
        src.connect(g); g.connect(S.vidBus);
        a._src = src; a._gain = g;
      } catch (e) {}
      m._aEl = a;
    }
    return m._aEl;
  }
  // Audio element for A2+ tracks (music, SFX, voice-over) on the Music & SFX bus
  function makeLayerAudioEl(url) {
    ensureAudio();
    const a = document.createElement('audio');
    a.preload = 'auto'; a.src = url;
    try {
      const src = S.audioCtx.createMediaElementSource(a);
      const g = S.audioCtx.createGain();
      src.connect(g); g.connect(S.musBus || S.analyser);
      a._src = src; a._gain = g;
    } catch (e) {}
    return a;
  }
  function createLayerMediaEl(m, type) {
    if (!m || m.offline || !m.url) return null;
    if (type === 'audio') return makeLayerAudioEl(m.url);
    const v = document.createElement('video');
    v.preload = 'auto'; v.playsInline = true; v.muted = true; v.crossOrigin = 'anonymous';
    v.addEventListener('seeked', () => { if (!S.playing) drawFrame(S.curTime); });
    v.addEventListener('loadeddata', () => { if (!S.playing) drawFrame(S.curTime); });
    v.src = m.url; v.load();
    return v;
  }
  // Volume envelope (clip volume % + fade in/out) shared by V1 clips, A1 blocks and audio layers
  function envelopeAt(o, t) {
    let v = (o.vol !== undefined ? o.vol : 100) / 100;
    const lt = t - o.start, rem = o.end - t;
    if (o.fadeIn > 0 && lt < o.fadeIn) v *= Math.max(0, lt / o.fadeIn);
    if (o.fadeOut > 0 && rem < o.fadeOut) v *= Math.max(0, rem / o.fadeOut);
    return Math.max(0, v);
  }

  function getProjectSnapshot() {
    return {
      format: 'MIACUT_PROJECT_V5',
      savedAt: new Date().toISOString(),
      mode: S.mode === 'cutout' ? baseMode() : S.mode,
      ratio: S.ratio, duration: S.duration, videoName: S.videoName,
      clips: S.clips.map(c => { const o = cleanForSave(c); if (o.mediaId != null) delete o.thumb; return o; }),
      nextClipId: S.nextClipId, trDur: S.trDur,
      capStyle: S.capStyle, capSize: S.capSize, capY: S.capY, capAccent: S.capAccent, cues: S.cues.map(cleanForSave),
      lut: S.lut, bri: S.bri, con: S.con, sat: S.sat, vig: S.vig, zoom: S.zoom,
      chroma: S.chroma, chromaSens: S.chromaSens,
      topText: S.topText, handle: S.handle, progBar: S.progBar, waveBar: S.waveBar,
      waveStyle: S.waveStyle, elPos: S.elPos, stickers: S.stickers, voicePro: S.voicePro,
      audioLinked: S.audioLinked, audioClips: S.audioClips.map(cleanForSave),
      layers: S.layers.map(l => { const o = cleanForSave(l); if (o.mediaId != null) delete o.thumb; return o; }),
      nextLayerId: S.nextLayerId,
      trackOrder: S.trackOrder, trackMeta: S.trackMeta, nextTrackId: S.nextTrackId,
      mediaBin: S.mediaBin.map(m => ({ id: m.id, name: m.name, kind: m.kind, duration: m.duration, thumb: (m.thumb && !String(m.thumb).startsWith('blob:')) ? m.thumb : null })),
      nextMediaId: S.nextMediaId,
      v1Hidden: S.v1Hidden, t1Hidden: S.t1Hidden, t1OnTop: S.t1OnTop, v1OnTop: S.v1OnTop, muted: S.muted
    };
  }

  // Push every control in the side panels back in sync with the loaded state
  function syncAllUiFromState() {
    const setV = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
    const setT = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    const setC = (id, v) => { const el = document.getElementById(id); if (el) el.checked = !!v; };
    setC('chkWaveBar', S.waveBar); setV('waveStyle', S.waveStyle || 'bars');
    setV('ovTopText', S.topText || ''); setV('ovHandle', S.handle || ''); setC('chkProgBar', S.progBar);
    setV('capSize', S.capSize); setT('lblCapSize', S.capSize + 'px');
    setV('capY', S.capY); setT('lblCapY', S.capY + '%'); setV('capAccent', S.capAccent);
    document.querySelectorAll('#capStyles .mc-chip').forEach(x => x.classList.toggle('active', x.dataset.cs === S.capStyle));
    document.querySelectorAll('#lutGrid .mc-chip').forEach(x => x.classList.toggle('active', x.dataset.lut === S.lut));
    [['fxBri', 'lblBri', S.bri], ['fxCon', 'lblCon', S.con], ['fxSat', 'lblSat', S.sat], ['fxVig', 'lblVig', S.vig], ['fxZoom', 'lblZoom', S.zoom]]
      .forEach(([id, lb, v]) => { setV(id, v); setT(lb, v + '%'); });
    setC('chkVoicePro', S.voicePro); setC('chkChroma', S.chroma);
    setV('trDur', S.trDur); setT('lblTrDur', (S.trDur || 0.35).toFixed(2) + 's');
    const al = document.getElementById('a1LinkBtn');
    if (al) { al.textContent = S.audioLinked ? '\ud83d\udd17' : '\ud83d\udd13'; al.style.color = S.audioLinked ? 'var(--gold)' : '#4ade80'; }
    const am = document.getElementById('a1MuteBtn'); if (am) am.textContent = S.muted ? '\ud83d\udd07' : '\ud83d\udd0a';
    if (S.vidBus && S.hpNode) { try { S.vidBus.disconnect(); S.vidBus.connect(S.voicePro ? S.hpNode : S.analyser); } catch (e) {} }
    if (typeof syncCoreTrackOrder === 'function') syncCoreTrackOrder();
  }

  // Load a project object (autosave or .miacut file) and rebuild every live media element
  async function applyProjectData(p, source) {
    S._restoring = true;
    try {
      togglePlay(false);
      if (p.ratio) setRatio(p.ratio);
      ['duration', 'videoName', 'nextClipId', 'trDur', 'capStyle', 'capSize', 'capY', 'capAccent', 'lut', 'bri', 'con', 'sat', 'vig', 'zoom',
       'chroma', 'chromaSens', 'topText', 'handle', 'progBar', 'waveBar', 'voicePro', 'audioLinked', 'v1Hidden', 't1Hidden', 't1OnTop',
       'v1OnTop', 'muted', 'nextLayerId', 'nextTrackId'].forEach(k => { if (p[k] !== undefined) S[k] = p[k]; });
      // Legacy global effects without UI toggles are reset so they can never get "stuck" on a project
      S.cutTrans = 'none'; S.motionFx = 'none'; S.speed = 1;
      Object.keys(S.vfx).forEach(k => { S.vfx[k] = false; });
      S.clips = Array.isArray(p.clips) ? p.clips.map(c => ({ ...c })) : [];
      S.cues = Array.isArray(p.cues) ? p.cues.map(c => ({ ...c })) : [];
      S.stickers = Array.isArray(p.stickers) ? p.stickers : [];
      S.audioClips = Array.isArray(p.audioClips) ? p.audioClips.map(a => ({ ...a })) : [];
      S.trackOrder = Array.isArray(p.trackOrder) ? p.trackOrder.slice() : [];
      S.trackMeta = (p.trackMeta && typeof p.trackMeta === 'object') ? JSON.parse(JSON.stringify(p.trackMeta)) : {};
      if (p.waveStyle) S.waveStyle = p.waveStyle;
      if (p.elPos) Object.assign(S.elPos, p.elPos);
      S.mediaBin.forEach(releaseMediaItem);
      S.layers.forEach(l => { if (l.mediaEl && typeof l.mediaEl.pause === 'function') releaseMediaEl(l.mediaEl); });
      S.mediaBin = []; S.layers = []; S.videoEl = null; S.wavePeaks = null; S.waveState = 'empty';
      S.undoStack = []; S.redoStack = [];

      if (Array.isArray(p.mediaBin)) {
        p.mediaBin.forEach(mm => S.mediaBin.push({ id: mm.id, name: mm.name, kind: mm.kind, duration: mm.duration || 0, thumb: mm.thumb || null, offline: true, peaks: null }));
        S.nextMediaId = Math.max(p.nextMediaId || 1, 1, ...S.mediaBin.map(m => m.id + 1));
        await Promise.all(S.mediaBin.map(async mm => {
          const blob = await idbGet('media_' + mm.id);
          if (!blob) return;
          if (source === 'open' && blob.name && blob.name !== mm.name) return; // local storage belongs to another project
          const f = (blob instanceof File) ? blob : new File([blob], mm.name, { type: blob.type || '' });
          await registerMediaFile(f, { forceId: mm.id, persist: false });
        }));
      } else if (source === 'restore') {
        // Legacy v4 autosave: one main video stored under the fixed 'video' key
        S.nextMediaId = 1;
        const savedVid = await idbGet('video');
        if (savedVid) {
          const f = (savedVid instanceof File) ? savedVid : new File([savedVid], p.videoName || 'video.mp4', { type: savedVid.type || 'video/mp4' });
          const it = await registerMediaFile(f);
          if (it) S.clips.forEach(c => { if (c.mediaId == null) c.mediaId = it.id; });
        }
      }

      (Array.isArray(p.layers) ? p.layers : []).forEach(raw => {
        const L = { ...raw };
        if (L.type === 'video' && L.isImg) {
          const m = getMediaById(L.mediaId);
          if (m && m.el && !m.offline) L.mediaEl = m.el;
          else if (L.thumb && String(L.thumb).startsWith('data:image/svg')) { const im = new Image(); im.src = L.thumb; L.mediaEl = im; L.sticker = true; }
          else if (!m) return;
        } else if (L.type === 'video' || L.type === 'audio') {
          if (L.sfxId) {
            const item = SFX_CATALOG.find(x => x.id === L.sfxId);
            if (!item) return;
            const asset = getSfx(item);
            L.mediaEl = makeLayerAudioEl(asset.url); L.peaks = asset.peaks;
          } else {
            const m = getMediaById(L.mediaId);
            if (!m) return;
            if (!m.offline) L.mediaEl = createLayerMediaEl(m, L.type);
            if (L.type === 'audio') L.peaks = m.peaks;
          }
        }
        S.layers.push(L);
      });

      // Clips whose media is gone become explicit OFFLINE placeholders (never silently show the wrong file)
      S.clips.forEach(c => {
        if (c.mediaId != null && !getMediaById(c.mediaId)) {
          S.mediaBin.push({ id: c.mediaId, name: (c.label || 'missing').replace(/ #\d+$/, ''), kind: 'video', duration: c.srcDur || 0, offline: true, peaks: null });
        }
      });
      const firstReal = S.clips.map(getClipMedia).find(m => m && !m.offline && m.kind === 'video');
      // Do NOT instantiate a suspended AudioContext before user gesture — attach m.el for instant canvas draw; WebAudio routes on first user gesture!
      if (firstReal) { S.videoEl = S.audioCtx ? ensurePlayEl(firstReal) : firstReal.el; if (firstReal.peaks) { S.wavePeaks = firstReal.peaks; S.waveState = 'real'; } }
      S.mode = baseMode();
      S.selected = null; S.canvasSel = null; S.curTime = 0;
      syncAllUiFromState();
    } finally {
      S._restoring = false;
    }
    renderCueEditor(); renderMediaBin(); renderAllTimeline(); seekTo(0);
    return S.mediaBin.filter(m => m.offline).map(m => m.name);
  }

  function exportProjectFile() {
    const snap = getProjectSnapshot();
    const safeName = (S.videoName || 'miacut_project').replace(/[^a-z0-9_-]/gi, '_').slice(0, 36);
    const blob = new Blob([JSON.stringify(snap, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${safeName}.miacut`;
    a.click();
    document.getElementById('tlInfo').textContent = `💾 Saved "${safeName}.miacut" to your PC (0 bytes used on server)!`;
  }

  async function importProjectFile(file) {
    if (!file) return;
    let p;
    try { p = JSON.parse(await file.text()); } catch (e) { alert('Could not read .miacut file.'); return; }
    if (!p || (!Array.isArray(p.clips) && !Array.isArray(p.cues) && !Array.isArray(p.layers))) {
      alert('Invalid .miacut project file.');
      return;
    }
    if ((hasRealClips() || S.layers.length) && !confirm('Open this project? Your current timeline will be replaced (save it first with 💾 if needed).')) return;
    const missing = await applyProjectData(p, 'open');
    scheduleSave();
    document.getElementById('tlInfo').textContent = missing.length
      ? `📂 Opened "${file.name}" — drop ${missing.length} missing file(s) into the Media Bin to relink: ${missing.slice(0, 3).join(', ')}`
      : `📂 Opened "${file.name}" — every clip is linked!`;
  }

  let saveTimer = null;
  function scheduleSave() {
    const b = document.getElementById('saveBadge');
    if (b) { b.textContent = '💾 Saving...'; b.style.color = '#e8c97e'; }
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      if (S._restoring || S.exporting) { scheduleSave(); return; }
      try {
        localStorage.setItem(LS_KEY, JSON.stringify(getProjectSnapshot()));
        if (b) { b.textContent = '💾 Local'; b.style.color = '#4ade80'; b.title = 'Project auto-saved in this browser'; }
      } catch (e) {
        if (b) { b.textContent = '⚠️ Not saved'; b.style.color = '#fda4af'; b.title = 'Browser storage is full — use 💾 Save .miacut to keep your project'; }
      }
    }, 400);
  }

  async function restoreProject() {
    let p = null;
    try { const raw = localStorage.getItem(LS_KEY); if (raw) p = JSON.parse(raw); } catch (e) {}
    if (!p) return;
    try {
      const missing = await applyProjectData(p, 'restore');
      document.getElementById('tlInfo').textContent = missing.length
        ? `💾 Project restored — ${missing.length} file(s) offline, drop them into the Media Bin to relink`
        : '💾 Restored your last project automatically!';
    } catch (e) { S._restoring = false; }
  }

  async function startNewProject() {
    if (!confirm('Start a brand-new empty project? This will clear everything on the timeline.')) return;
    togglePlay(false);
    S.layers.forEach(l => { if (l.mediaEl && typeof l.mediaEl.pause === 'function') releaseMediaEl(l.mediaEl); });
    S.mediaBin.forEach(releaseMediaItem);
    if (S.musicEl) try { S.musicEl.pause(); } catch (e) {}
    S.mode = 'empty'; S.videoEl = null; S.musicEl = null; S.videoName = '';
    S.duration = 10; S.trimIn = 0; S.trimOut = 10; S.curTime = 0; S.speed = 1;
    S.clips = []; S.audioClips = []; S.audioLinked = true; S.cues = []; S.stickers = []; S.layers = [];
    S.mediaBin = []; S.nextMediaId = 1; S.nextClipId = 1; S.nextLayerId = 1;
    S.trackOrder = []; S.trackMeta = {}; S.nextTrackId = 1;
    S.selected = null; S.canvasSel = null; S.undoStack = []; S.redoStack = [];
    S.v1Hidden = false; S.t1Hidden = false; S.t1OnTop = true; S.v1OnTop = false; S.muted = false;
    S.wavePeaks = null; S.waveState = 'empty'; S.pipCutout = null; S.cutResultCanvas = null;
    S.lut = 'none'; S.bri = 100; S.con = 100; S.sat = 100; S.vig = 0; S.zoom = 100;
    S.topText = ''; S.handle = ''; S.cutTrans = 'none'; S.motionFx = 'none';
    S.waveBar = false; S.progBar = false;
    Object.keys(S.vfx).forEach(k => { S.vfx[k] = false; });
    const mn = document.getElementById('musicName'); if (mn) mn.textContent = 'Adds a new audio track at the playhead';
    syncAllUiFromState();
    renderMediaBin(); syncLayerInspector();
    document.getElementById('tlInfo').textContent = '🆕 Clean project ready — drag & drop any video, audio, or image!';
    await idbClear();
    localStorage.setItem(LS_KEY, JSON.stringify(getProjectSnapshot()));
    renderCueEditor(); renderAllTimeline(); drawTimelineWave(); drawFrame(0);
  }

  function captureUndoState() {
    return {
      clips: S.clips.map(c => ({ ...c, kfs: c.kfs ? c.kfs.map(k => ({ ...k })) : undefined })),
      cues: S.cues.map(c => ({ ...c })),
      audioClips: S.audioClips.map(a => ({ ...a })),
      audioLinked: S.audioLinked,
      lut: S.lut, bri: S.bri, con: S.con, sat: S.sat, vig: S.vig, capStyle: S.capStyle,
      trackOrder: S.trackOrder.slice(), trackMeta: JSON.parse(JSON.stringify(S.trackMeta)),
      // Keep exact Z-order & live mediaEl/peaks references for ALL layers (video, audio, stickers, text, fx)!
      layers: S.layers.map(l => ({ ...l, kfs: l.kfs ? l.kfs.map(k => ({ ...k })) : undefined }))
    };
  }
  function pushUndo() {
    S.undoStack.push(captureUndoState());
    if (S.undoStack.length > 40) S.undoStack.shift();
    S.redoStack = [];
    scheduleSave();
  }
  function applyUndoSnap(snap) {
    S.clips = snap.clips || S.clips;
    S.cues = snap.cues || S.cues;
    if (Array.isArray(snap.audioClips)) S.audioClips = snap.audioClips;
    if (snap.audioLinked !== undefined) S.audioLinked = snap.audioLinked;
    if (snap.lut !== undefined) { S.lut = snap.lut; S.bri = snap.bri; S.con = snap.con; S.sat = snap.sat; S.vig = snap.vig; S.capStyle = snap.capStyle; }
    if (Array.isArray(snap.trackOrder)) { S.trackOrder = snap.trackOrder.slice(); S.trackMeta = JSON.parse(JSON.stringify(snap.trackMeta || {})); }
    if (Array.isArray(snap.layers)) {
      S.layers = snap.layers;
      // Layers deleted after the snapshot had their decoder released -> rebuild them from the bin
      S.layers.forEach(l => {
        if (l.mediaEl && l.mediaEl._released && !(l.type === 'video' && l.isImg)) {
          const m = getMediaById(l.mediaId);
          if (m) l.mediaEl = createLayerMediaEl(m, l.type);
          else if (l.sfxId) { const it = SFX_CATALOG.find(x => x.id === l.sfxId); if (it) l.mediaEl = makeLayerAudioEl(getSfx(it).url); }
        }
      });
    }
    S.selected = null; S.canvasSel = null;
    syncAllUiFromState();
    renderAllTimeline(); renderCueEditor(); syncLayerInspector(); seekTo(S.curTime);
  }
  function doUndo() {
    if (!S.undoStack.length) return;
    S.redoStack.push(captureUndoState());
    applyUndoSnap(S.undoStack.pop());
  }
  function doRedo() {
    if (!S.redoStack.length) return;
    S.undoStack.push(captureUndoState());
    applyUndoSnap(S.redoStack.pop());
  }

  function setRatio(r) {
    S.ratio = r;
    if (r === '16:9') { S.w = 1280; S.h = 720; }
    else if (r === '9:16') { S.w = 720; S.h = 1280; }
    else { S.w = 1080; S.h = 1080; }
    canvas.width = S.w; canvas.height = S.h;
    document.querySelectorAll('.mc-ratio-btn').forEach(b => b.classList.toggle('active', b.dataset.ratio === r));
    drawFrame(S.curTime);
  }

  function ensureAudio() {
    if (!S.audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      try { S.audioCtx = new AC({ latencyHint: 'interactive' }); } catch (e) { S.audioCtx = new AC(); }
      S.analyser = S.audioCtx.createAnalyser();
      S.analyser.fftSize = 64;
      S.freqData = new Uint8Array(S.analyser.frequencyBinCount);
      S.mediaDest = S.audioCtx.createMediaStreamDestination();
      S.analyser.connect(S.audioCtx.destination);
      S.analyser.connect(S.mediaDest);
      // Studio Voice Enhancer chain (High-Pass 90Hz + Vocal Clarity +4.5dB @ 3.2kHz + Compressor)
      S.hpNode = S.audioCtx.createBiquadFilter(); S.hpNode.type = 'highpass'; S.hpNode.frequency.value = 90;
      S.eqNode = S.audioCtx.createBiquadFilter(); S.eqNode.type = 'peaking'; S.eqNode.frequency.value = 3200; S.eqNode.gain.value = 4.5;
      S.compNode = S.audioCtx.createDynamicsCompressor(); S.compNode.threshold.value = -20; S.compNode.ratio.value = 4;
      S.hpNode.connect(S.eqNode); S.eqNode.connect(S.compNode); S.compNode.connect(S.analyser);
      // Two-bus mixer: VIDEO bus (V1 + A1 dialogue, voice enhancer, A1 mute) and MUSIC & SFX bus (A2+ tracks)
      S.vidBus = S.audioCtx.createGain();
      S.vidBus.gain.value = S.muted ? 0 : (parseFloat(document.getElementById('volVid')?.value || 100) / 100);
      S.vidBus.connect(S.voicePro ? S.hpNode : S.analyser);
      S.vidGain = S.vidBus;
      S.musBus = S.audioCtx.createGain();
      S.musBus.gain.value = parseFloat(document.getElementById('volMus')?.value || 100) / 100;
      S.musBus.connect(S.analyser);
      S.musGain = S.musBus;
    }
    if (S.audioCtx.state === 'suspended') return S.audioCtx.resume().catch(() => {});
    return Promise.resolve();
  }

  // Pre-warm Windows/macOS AudioContext on the very first pointer/keyboard gesture so Play has 0.00ms driver wake latency!
  function prewarmAudioOnGesture() {
    ensureAudio();
    S.mediaBin.forEach(m => { if (m.kind === 'video' && !m.offline && m.el) ensurePlayEl(m); });
    if (S.audioCtx && S.audioCtx.state === 'running') {
      window.removeEventListener('pointerdown', prewarmAudioOnGesture, true);
      window.removeEventListener('keydown', prewarmAudioOnGesture, true);
    }
  }
  window.addEventListener('pointerdown', prewarmAudioOnGesture, true);
  window.addEventListener('keydown', prewarmAudioOnGesture, true);

  function fmtTc(t) {
    const m = Math.floor(t / 60);
    const s = (t % 60).toFixed(1).padStart(4, '0');
    return `${String(m).padStart(2, '0')}:${s}`;
  }

  function getProjectEnd() {
    let mx = 0;
    S.clips.forEach(c => { if (c.end > mx) mx = c.end; });
    S.layers.forEach(l => { if (l.end > mx) mx = l.end; });
    S.cues.forEach(c => { if (c.end > mx) mx = c.end; });
    if (!S.audioLinked) S.audioClips.forEach(a => { if (a.end > mx) mx = a.end; });
    return Math.max(mx, 0.5);
  }

  function getTimelineSpan() {
    // Always keep +60s of open runway past the last clip/layer (grows infinitely to hours as you drag/add!)
    return Math.max(getProjectEnd() + 60, S.duration + 60, 120);
  }

  function getPxPerSec() {
    return 32 * S.tlZoom;
  }

  function getTrackMetrics() {
    const tracks = document.getElementById('mcTracks');
    const v1 = document.getElementById('v1Track');
    const span = getTimelineSpan();
    const wantUsable = Math.max(300, Math.round(span * getPxPerSec()));
    // Measure exact live DOM geometry of #v1Track so Playhead, Ruler, V1, T1 & A1 align to 0.00px!
    const actualUsable = (v1 && v1.clientWidth > 100) ? v1.clientWidth : wantUsable;
    const offsetX = (v1 && v1.offsetLeft > 0) ? v1.offsetLeft : 116;
    return { tracks, usable: wantUsable, actualUsable, offsetX, span, pxPerSec: actualUsable / span };
  }

  function updateTimeUI() {
    const endT = getProjectEnd();
    document.getElementById('mcTimecode').textContent = `${fmtTc(S.curTime)} / ${fmtTc(endT)}`;
    const { offsetX, pxPerSec } = getTrackMetrics();
    document.getElementById('mcPlayhead').style.left = (offsetX + S.curTime * pxPerSec) + 'px';
  }

  function renderRuler() {
    const ruler = document.getElementById('mcRuler');
    ruler.innerHTML = '';
    const { span, pxPerSec } = getTrackMetrics();
    const step = pxPerSec >= 60 ? 2 : (pxPerSec >= 24 ? 5 : (pxPerSec >= 10 ? 10 : 30));
    for (let t = 0; t <= span; t += step) {
      const tick = document.createElement('div');
      tick.className = 'mc-ruler-tick';
      tick.style.left = (t * pxPerSec) + 'px';
      tick.textContent = fmtTc(t).slice(0, 5);
      ruler.appendChild(tick);
    }
  }

  // Waveform renders are cached per (peaks, offset, duration, zoom) so dragging/zooming never re-draws thousands of bars
  const waveCache = new Map();
  const peakIds = new WeakMap();
  let peakSeq = 0;
  function drawClipWaveCanvas(cvs, peaks, srcDur, srcOffset, clipDur, isUnlinked, speed) {
    if (!cvs) return;
    const sp = speed || 1;
    const pid = peaks ? (peakIds.get(peaks) || (peakIds.set(peaks, ++peakSeq), peakSeq)) : 0;
    const key = [pid, (srcDur || 0).toFixed(2), (srcOffset || 0).toFixed(2), clipDur.toFixed(2), sp, getPxPerSec().toFixed(1), isUnlinked ? 1 : 0, S.muted ? 1 : 0].join('|');
    let src = waveCache.get(key);
    if (!src) {
      src = document.createElement('canvas');
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cssW = Math.max(40, Math.round(clipDur * getPxPerSec()));
      const cssH = 28;
      src.width = Math.min(4096, Math.round(cssW * dpr));
      src.height = Math.round(cssH * dpr);
      const c = src.getContext('2d');
      c.scale(src.width / cssW, dpr);
      const barW = 2, gap = 1.5, step = barW + gap;
      const nBars = Math.max(8, Math.floor(cssW / step));
      for (let i = 0; i < nBars; i++) {
        const localSec = (srcOffset || 0) + (i / nBars) * clipDur * sp;
        let amp;
        if (peaks && peaks.length) {
          const idx = Math.floor((localSec / Math.max(0.1, srcDur || clipDur)) * peaks.length);
          amp = (idx >= 0 && idx < peaks.length) ? Math.max(0.05, peaks[idx]) : 0.04;
        } else {
          amp = 0.08 + 0.14 * Math.abs(Math.sin(localSec * 9.3) * Math.cos(localSec * 3.7));
        }
        const bh = Math.max(2, amp * (cssH - 4));
        c.fillStyle = S.muted ? 'rgba(138,139,144,0.35)' : (amp > 0.72 ? '#e8c97e' : (isUnlinked ? '#10b981' : '#34d399'));
        c.fillRect(i * step, cssH - bh - 2, barW, bh);
      }
      waveCache.set(key, src);
      if (waveCache.size > 400) waveCache.delete(waveCache.keys().next().value);
    }
    cvs.width = src.width; cvs.height = src.height;
    cvs.getContext('2d').drawImage(src, 0, 0);
  }

  // Decode peaks with an OfflineAudioContext (no hardware audio contexts are leaked per imported file)
  function decodeFilePeaks(file, cb) {
    if (!file || !file.arrayBuffer) return;
    file.arrayBuffer().then(buf => {
      const actx = new OfflineAudioContext(1, 1, 44100);
      return actx.decodeAudioData(buf).then(ab => {
        const ch = ab.getChannelData(0), ch2 = ab.numberOfChannels > 1 ? ab.getChannelData(1) : null;
        const buckets = Math.min(4000, Math.max(240, Math.round(ab.duration * 30)));
        const block = Math.max(1, Math.floor(ch.length / buckets));
        const peaks = new Float32Array(buckets);
        let maxP = 0.001;
        for (let i = 0; i < buckets; i++) {
          let sumSq = 0, cnt = 0;
          const base = i * block, step = Math.max(1, Math.floor(block / 48));
          for (let j = 0; j < block && base + j < ch.length; j += step) {
            const s = ch2 ? (Math.abs(ch[base + j]) + Math.abs(ch2[base + j])) * 0.5 : Math.abs(ch[base + j]);
            sumSq += s * s; cnt++;
          }
          const rms = Math.sqrt(sumSq / Math.max(1, cnt));
          peaks[i] = rms; if (rms > maxP) maxP = rms;
        }
        for (let i = 0; i < buckets; i++) peaks[i] = Math.min(1, peaks[i] / maxP);
        cb(peaks, ab.duration);
      });
    }).catch(() => {});
  }

  function drawTimelineWave() {
    // Crisp per-clip waveforms are rendered inside renderA1AudioClips() — keep legacy canvas hidden/clear!
    if (waveCanvas) {
      wctx.clearRect(0, 0, waveCanvas.width, waveCanvas.height);
    }
    const badge = document.getElementById('a1Badge');
    if (badge) {
      badge.textContent = S.waveState === 'loading'
        ? '⏳ DECODING AUDIO...'
        : ((S.audioLinked ? '🔗 LINKED · ' : '🔓 UNLINKED · ') + (S.waveState === 'real' ? 'REAL RMS WAVEFORM' : 'AUDIO'));
    }
  }

  function renderA1AudioClips() {
    const a1 = document.getElementById('a1Track');
    if (!a1) return;
    a1.querySelectorAll('.mc-aclip').forEach(e => e.remove());
    const { span } = getTrackMetrics();
    const list = S.audioLinked ? S.clips : S.audioClips;
    list.forEach((a, idx) => {
      const dur = Math.max(0.1, a.end - a.start);
      const el = document.createElement('div');
      const isSel = S.audioLinked
        ? (S.selected && S.selected.type === 'clip' && S.selected.index === idx)
        : (S.selected && S.selected.type === 'aclip' && S.selected.index === idx);
      el.className = 'mc-lseg t-audio mc-aclip' + (isSel ? ' selected' : '');
      el.dataset.clipIdx = String(idx);
      el.style.left = ((a.start / span) * 100) + '%';
      el.style.width = Math.max(0.4, (dur / span) * 100) + '%';
      el.style.background = S.audioLinked ? 'rgba(16,185,129,0.18)' : 'rgba(16,185,129,0.28)';
      el.style.borderColor = S.audioLinked ? 'rgba(52,211,153,0.55)' : '#4ade80';
      el.style.padding = '0';
      el.style.overflow = 'hidden';
      const cvs = document.createElement('canvas');
      cvs.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:0.92;';
      el.appendChild(cvs);
      const mediaItem = getMediaById(a.mediaId);
      const peaks = (mediaItem && mediaItem.peaks) || null;
      const srcDur = (mediaItem && mediaItem.duration) || a.srcDur || dur;
      drawClipWaveCanvas(cvs, peaks, srcDur, a.srcOffset || 0, dur, !S.audioLinked, a.speed || 1);
      if (a.vol === 0) el.style.opacity = '0.45';

      const lbl = document.createElement('span');
      lbl.style.cssText = 'position:relative;z-index:2;padding:0 10px;font-size:10px;font-weight:700;text-shadow:0 1px 4px #000;pointer-events:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
      lbl.textContent = `${a.vol === 0 ? '🔇' : '🎵'} ${(mediaItem && mediaItem.offline) ? '⚠ ' : ''}${a.label || S.videoName || 'Audio'} (${dur.toFixed(1)}s)${(a.speed && a.speed !== 1) ? ' · ' + a.speed + '×' : ''}`;
      el.appendChild(lbl);

      if (!S.audioLinked) {
        const hL = document.createElement('div'); hL.className = 'mc-handle l'; el.appendChild(hL);
        const hR = document.createElement('div'); hR.className = 'mc-handle r'; el.appendChild(hR);
        const xb = document.createElement('button'); xb.type = 'button'; xb.className = 'mc-xbtn'; xb.textContent = '×'; xb.title = 'Delete audio clip';
        xb.addEventListener('pointerdown', ev => ev.stopPropagation());
        xb.addEventListener('click', ev => { ev.stopPropagation(); pushUndo(); S.audioClips.splice(idx, 1); S.selected = null; renderAllTimeline(); });
        el.appendChild(xb);
        attachDragResize(el, a, 'aclip', idx, 0.25);
      } else {
        el.style.cursor = 'pointer';
        el.title = 'Linked to V1 — click to edit this clip\'s volume/fades · 🔗 on the A1 header unlinks audio';
        el.addEventListener('pointerdown', ev => {
          ev.stopPropagation();
          S.selected = { type: 'clip', index: idx }; S.canvasSel = null;
          renderAllTimeline(); syncLayerInspector();
        });
      }
      a1.appendChild(el);
    });
  }

  async function extractRealWaveform(fileOrUrl) {
    S.wavePeaks = null;
    S.waveState = 'loading';
    drawTimelineWave();
    try {
      const ab = (fileOrUrl instanceof Blob) ? await fileOrUrl.arrayBuffer() : await (await fetch(fileOrUrl)).arrayBuffer();
      const actx = new (window.AudioContext || window.webkitAudioContext)();
      const decoded = await actx.decodeAudioData(ab.slice(0));
      const ch = decoded.getChannelData(0);
      const ch2 = decoded.numberOfChannels > 1 ? decoded.getChannelData(1) : null;
      const buckets = 240;
      const step = Math.max(1, Math.floor(ch.length / buckets));
      const peaks = new Float32Array(buckets);
      let maxP = 0.005;
      for (let i = 0; i < buckets; i++) {
        let sumSq = 0, cnt = 0;
        const base = i * step;
        const inc = Math.max(1, Math.floor(step / 120));
        for (let j = 0; j < step; j += inc) {
          const s = ch2 ? (Math.abs(ch[base + j] || 0) + Math.abs(ch2[base + j] || 0)) * 0.5 : Math.abs(ch[base + j] || 0);
          sumSq += s * s; cnt++;
        }
        const rms = Math.sqrt(sumSq / Math.max(1, cnt));
        peaks[i] = rms;
        if (rms > maxP) maxP = rms;
      }
      for (let i = 0; i < buckets; i++) peaks[i] = Math.min(1, peaks[i] / maxP);
      S.wavePeaks = peaks;
      S.waveState = 'real';
      try { actx.close(); } catch (e) {}
      drawTimelineWave();
    } catch (e) {
      S.wavePeaks = new Float32Array(240);
      S.waveState = 'live';
      drawTimelineWave();
    }
  }

  /* ============================================================================
     MAGNETIC SNAPPING (DaVinci / Premiere / CapCut Standard - N Key)
  ============================================================================ */
  function snapTime(t, ignoreItem) {
    if (!S.snap) return t;
    const thresh = Math.max(0.08, 0.22 / Math.max(1, S.tlZoom));
    const pts = [0, S.duration, S.curTime];
    S.clips.forEach(c => { if (c !== ignoreItem) { pts.push(c.start, c.end); } });
    S.layers.forEach(l => { if (l !== ignoreItem) { pts.push(l.start, l.end); } });
    let best = t, bestD = thresh;
    for (const p of pts) {
      const d = Math.abs(t - p);
      if (d < bestD) { bestD = d; best = p; }
    }
    return best;
  }

  function getMaxClipDuration(item, type) {
    if (type === 'cue') return Infinity;
    if (type === 'layer') {
      if (item.type === 'text' || item.type === 'fx' || item.isImg) return Infinity;
      const lm = getMediaById(item.mediaId);
      if (lm && lm.duration) return lm.duration;
      if (item.srcDur) return item.srcDur;
      if (item.mediaEl && isFinite(item.mediaEl.duration) && item.mediaEl.duration > 0) return item.mediaEl.duration;
      return Infinity;
    }
    const m = getMediaById(item.mediaId);
    if (m && m.duration) return m.duration;
    if (item.srcDur) return item.srcDur;
    if (S.videoEl && isFinite(S.videoEl.duration) && S.videoEl.duration > 0) return S.videoEl.duration;
    return S.duration || 10;
  }

  /* ============================================================================
     PRO DRAG & RESIZE INTERACTION HELPER (60FPS ZERO-THRASH DOM UPDATES)
  ============================================================================ */
  function attachDragResize(el, item, type, idx, minDur) {
    const startDrag = (ev, mode) => {
      ev.stopPropagation();
      ev.preventDefault();
      if (item.locked) {
        document.getElementById('tlInfo').textContent = '🔒 Track is locked — unlock it on the left header to edit.';
        return;
      }
      S.selected = { type, index: idx };
      if (type === 'layer') S.canvasSel = (item.type === 'audio' || item.type === 'fx') ? null : { kind: 'layer', idx };
      else if (type === 'clip') S.canvasSel = null;
      document.querySelectorAll('#mcTracks .selected').forEach(n => n.classList.remove('selected'));
      el.classList.add('selected');
      syncLayerInspector();

      let dragEl = el;
      const startX = ev.clientX;
      let lastSwapY = ev.clientY;
      let curIdx = idx;
      const origS = item.start, origE = item.end;
      item._origOff = item.srcOffset || 0;
      const { span: dragSpan, pxPerSec } = getTrackMetrics();
      let movedAny = false;

      const syncDomBlock = (domNode, st, en, labelTxt) => {
        if (!domNode) return;
        domNode.style.left = ((st / dragSpan) * 100) + '%';
        domNode.style.width = Math.max(0.4, ((en - st) / dragSpan) * 100) + '%';
        if (labelTxt) {
          const spEl = domNode.querySelector('span');
          if (spEl) spEl.textContent = labelTxt;
        }
      };

      const onMove = (me) => {
        const rawPx = me.clientX - startX;
        if (!movedAny && Math.abs(rawPx) < 2 && Math.abs(me.clientY - lastSwapY) < 6) return;
        if (!movedAny) { movedAny = true; pushUndo(); }
        const dt = rawPx / pxPerSec;
        const sp = item.speed || 1;
        let partner = null, partnerIdx = -1;
        if (type === 'layer' && item.linkId && item.linked) {
          partnerIdx = S.layers.findIndex(x => x !== item && x.linkId === item.linkId && x.linked);
          if (partnerIdx >= 0) partner = S.layers[partnerIdx];
        }

        if (mode === 'move') {
          const dur = origE - origS;
          let ns = Math.max(0, origS + dt);
          const snappedS = snapTime(ns, item);
          const snappedE = snapTime(ns + dur, item);
          if (snappedS !== ns) ns = snappedS;
          else if (snappedE !== ns + dur) ns = Math.max(0, snappedE - dur);
          item.start = +ns.toFixed(2);
          item.end = +(ns + dur).toFixed(2);
          if (item.end > S.duration) { S.duration = +(item.end + 1).toFixed(2); S.trimOut = S.duration; }
          if (partner) { partner.start = item.start; partner.end = item.end; }

          // Smooth Vertical Layer Drag-and-Drop (drag clip block UP/DOWN between layers!)
          if (type === 'layer' && S.layers.length > 1) {
            const dy = me.clientY - lastSwapY;
            if (dy < -32 && curIdx < S.layers.length - 1) {
              const [mv] = S.layers.splice(curIdx, 1);
              curIdx++;
              S.layers.splice(curIdx, 0, mv);
              S.selected = { type: 'layer', index: curIdx };
              if (item.type !== 'audio' && item.type !== 'fx') S.canvasSel = { kind: 'layer', idx: curIdx };
              lastSwapY = me.clientY;
              document.getElementById('tlInfo').textContent = `⬆ Moved layer UP to front (Layer #${curIdx + 1})`;
              renderExtraLayers();
              dragEl = document.querySelector(`#mcTracks .mc-lseg[data-layer-idx="${curIdx}"]`) || dragEl;
            } else if (dy > 32 && curIdx > 0) {
              const [mv] = S.layers.splice(curIdx, 1);
              curIdx--;
              S.layers.splice(curIdx, 0, mv);
              S.selected = { type: 'layer', index: curIdx };
              if (item.type !== 'audio' && item.type !== 'fx') S.canvasSel = { kind: 'layer', idx: curIdx };
              lastSwapY = me.clientY;
              document.getElementById('tlInfo').textContent = `⬇ Moved layer DOWN (Layer #${curIdx + 1})`;
              renderExtraLayers();
              dragEl = document.querySelector(`#mcTracks .mc-lseg[data-layer-idx="${curIdx}"]`) || dragEl;
            }
          }
        } else if (mode === 'left') {
          let ns = Math.max(0, Math.min(origE - minDur, origS + dt));
          ns = Math.max(0, Math.min(origE - minDur, snapTime(ns, item)));
          const isTimedMedia = (type === 'clip' || type === 'aclip' || (type === 'layer' && !item.isImg && item.type !== 'text' && item.type !== 'fx'));
          if (isTimedMedia && (item._origOff || 0) + (ns - origS) * sp < 0) {
            ns = origS - (item._origOff || 0) / sp;
          }
          if (isTimedMedia) item.srcOffset = Math.max(0, +((item._origOff || 0) + (ns - origS) * sp).toFixed(2));
          item.start = +ns.toFixed(2);
          if (partner) { partner.start = item.start; partner.srcOffset = item.srcOffset || 0; }
        } else if (mode === 'right') {
          let ne = Math.max(origS + minDur, origE + dt);
          ne = Math.max(origS + minDur, snapTime(ne, item));
          const maxSrcDur = getMaxClipDuration(item, type);
          if (maxSrcDur !== Infinity) {
            const maxEnd = item.start + Math.max(minDur, (maxSrcDur - (item.srcOffset || 0)) / sp);
            ne = Math.min(ne, maxEnd);
          }
          item.end = +ne.toFixed(2);
          if (partner) partner.end = item.end;
          if (item.end > S.duration) {
            S.duration = +(item.end + 1).toFixed(2);
            S.trimOut = S.duration;
          }
        }

        // Fast 60fps DOM geometry update (no full timeline teardown during drag!)
        const curDur = Math.max(0.1, item.end - item.start);
        const clipLbl = type === 'clip'
          ? `${(getClipMedia(item)?.offline) ? '⚠ ' : ''}${item.label} (${curDur.toFixed(1)}s)${(item.speed && item.speed !== 1) ? ' · ' + item.speed + '×' : ''}`
          : null;
        syncDomBlock(dragEl, item.start, item.end, clipLbl);
        if (type === 'clip' && S.audioLinked) {
          const aNode = document.querySelector(`#a1Track .mc-aclip[data-clip-idx="${curIdx}"]`);
          syncDomBlock(aNode, item.start, item.end, null);
        } else if (partner && partnerIdx >= 0) {
          const pNode = document.querySelector(`#mcTracks .mc-lseg[data-layer-idx="${partnerIdx}"]`);
          syncDomBlock(pNode, partner.start, partner.end, null);
        }

        const v1El = document.getElementById('v1Track');
        if (v1El) {
          const vr = v1El.getBoundingClientRect();
          const overV1 = type === 'layer' && item.type === 'video' && !item.isImg && me.clientY >= vr.top - 6 && me.clientY <= vr.bottom + 6;
          v1El.classList.toggle('drop-target', overV1);
        }
        drawFrame(S.curTime);
      };

      const onUp = (ue) => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        const v1El = document.getElementById('v1Track');
        if (v1El) v1El.classList.remove('drop-target');

        if (!movedAny) {
          syncLayerInspector();
          drawFrame(S.curTime);
          return;
        }

        // 1. DROP V2+ VIDEO LAYER DIRECTLY INTO V1 MAIN TRACK (side-by-side for transitions, if no overlap!)
        if (type === 'layer' && item.type === 'video' && !item.isImg && v1El && ue) {
          const vr = v1El.getBoundingClientRect();
          if (ue.clientY >= vr.top - 8 && ue.clientY <= vr.bottom + 8) {
            const collidesV1 = S.clips.some(c => item.start < c.end - 0.05 && item.end > c.start + 0.05);
            if (!collidesV1) {
              const mItem = getMediaById(item.mediaId) || S.mediaBin.find(m => m.kind === 'video' && m.name === item.label);
              S.clips.push({
                id: S.nextClipId++, label: item.label,
                start: item.start, end: item.end,
                srcOffset: item.srcOffset || 0, srcDur: item.srcDur || (mItem && mItem.duration) || (item.end - item.start),
                mediaId: mItem ? mItem.id : (item.mediaId ?? null),
                speed: item.speed || 1, vol: item.vol ?? 100, fadeIn: item.fadeIn || 0, fadeOut: item.fadeOut || 0,
                x: 0.5, y: 0.5, scale: 1, rot: item.rot || 0, alpha: item.alpha ?? 1, flipH: !!item.flipH,
                transIn: 'none'
              });
              S.clips.sort((a, b) => a.start - b.start);
              S.mode = baseMode();
              deleteLayerAt(curIdx);
              document.getElementById('tlInfo').textContent = `🎬 Moved "${item.label}" into V1 Main Track — snap clips together to add transitions!`;
              renderAllTimeline(); seekTo(S.curTime);
              return;
            } else {
              document.getElementById('tlInfo').textContent = '⚠️ V1 already has a clip at that time — move it to an open spot first!';
            }
          }
        }

        // 2. INVIOLABLE NON-OVERLAP + DRAG UP OUT OF V1: Promote V1 clip to V2+ + linked A2+ if overlapping OR dragged vertically above V1!
        if (type === 'clip') {
          const vr = v1El ? v1El.getBoundingClientRect() : null;
          const draggedUp = !!(vr && ue && ue.clientY < vr.top - 10);
          const hitOther = S.clips.some((c, ci) => ci !== curIdx && item.start < c.end - 0.05 && item.end > c.start + 0.05);
          if (hitOther || draggedUp) {
            const [moved] = S.clips.splice(curIdx, 1);
            const mItem = getClipMedia(moved);
            const srcUrl = (mItem && mItem.url) || (S.videoEl && S.videoEl.src);
            if (srcUrl) {
              createVideoWithLinkedAudio(
                moved.label, srcUrl, moved.end - moved.start, moved.start, moved.srcOffset || 0,
                (mItem && mItem.thumb) || null, (mItem && mItem.peaks) || S.wavePeaks,
                mItem ? mItem.id : (moved.mediaId ?? null), moved.srcDur || (mItem && mItem.duration), moved.speed || 1
              );
              const vi = S.layers.length - 2;
              S.selected = { type: 'layer', index: vi };
              S.canvasSel = { kind: 'layer', idx: vi };
              S.mode = baseMode();
              document.getElementById('tlInfo').textContent = `⬆️ Moved "${moved.label}" + linked audio to new independent layers!`;
              renderAllTimeline(); seekTo(S.curTime); syncLayerInspector();
              return;
            }
          }
        } else if (type === 'aclip') {
          const hitOther = S.audioClips.some((a, ai) => ai !== curIdx && item.start < a.end - 0.05 && item.end > a.start + 0.05);
          if (hitOther) {
            const [moved] = S.audioClips.splice(curIdx, 1);
            const mItem = getMediaById(moved.mediaId);
            const srcUrl = (mItem && mItem.url) || (S.videoEl && S.videoEl.src);
            if (srcUrl) {
              const aClone = makeLayerAudioEl(srcUrl);
              S.layers.push({
                id: S.nextLayerId++, type: 'audio', label: moved.label,
                mediaId: mItem ? mItem.id : (moved.mediaId ?? null),
                mediaEl: aClone, peaks: (mItem && mItem.peaks) || moved.peaks || S.wavePeaks,
                srcDur: moved.srcDur || (mItem && mItem.duration) || S.duration,
                srcOffset: moved.srcOffset || 0, speed: moved.speed || 1,
                vol: moved.vol ?? 100, fadeIn: moved.fadeIn || 0, fadeOut: moved.fadeOut || 0,
                start: moved.start, end: moved.end, x: 0.5, y: 0.5, scale: 1
              });
              S.selected = { type: 'layer', index: S.layers.length - 1 };
              document.getElementById('tlInfo').textContent = `⬇️ Moved "${moved.label}" to new A${S.layers.length + 1} audio track (no overlap on A1)!`;
              renderAllTimeline(); seekTo(S.curTime);
              return;
            }
          }
        }

        renderAllTimeline();
        if (type === 'cue') renderCueEditor(true);
        syncLayerInspector();
        drawFrame(S.curTime);
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    };

    el.addEventListener('pointerdown', (e) => {
      if (e.target.classList.contains('l')) startDrag(e, 'left');
      else if (e.target.classList.contains('r')) startDrag(e, 'right');
      else startDrag(e, 'move');
    });
  }

  const TRANS_LIB = [
    { id: 'flash', icon: '⚡', name: 'Flash White' },
    { id: 'flash_gold', icon: '✨', name: 'Flash Gold' },
    { id: 'fade', icon: '🌫️', name: 'Crossfade' },
    { id: 'dip_black', icon: '🌑', name: 'Dip Black' },
    { id: 'light_leak', icon: '🌅', name: 'Light Leak' },
    { id: 'zoom', icon: '🔍', name: 'Whip Zoom In' },
    { id: 'zoom_out', icon: '🔭', name: 'Whip Zoom Out' },
    { id: 'slide_l', icon: '⬅️', name: 'Slide Left' },
    { id: 'slide_r', icon: '➡️', name: 'Slide Right' },
    { id: 'spin', icon: '🌀', name: 'Spin Twist' },
    { id: 'shake_hit', icon: '💥', name: 'Shake Impact' },
    { id: 'glitch', icon: '📺', name: 'RGB Glitch' },
    { id: 'wipe_h', icon: '🎞️', name: 'Scanline Wipe' },
    { id: 'iris', icon: '⭕', name: 'Iris Circle' },
    { id: 'curtain', icon: '🎭', name: 'Curtain Split' },
    { id: 'none', icon: '✂️', name: 'Hard Cut' }
  ];

  const VFX_LIB = [
    { id: 'letterbox', name: '🎬 Cinema 2.39:1' },
    { id: 'scanlines', name: '📺 CRT Scanlines' },
    { id: 'rgbSplit', name: '🌈 RGB Split' },
    { id: 'grain', name: '🎞️ 35mm Grain' },
    { id: 'pulse', name: '💓 Beat Pulse' },
    { id: 'mirror', name: '🪞 Mirror Twin' },
    { id: 'glow', name: '✨ Dream Glow' },
    { id: 'vcr', name: '📼 VCR REC Stamp' },
    { id: 'halo', name: '😇 Angel Gold Rim' },
    { id: 'invert', name: '🧪 Negative Flash' }
  ];

  function renderV1Clips() {
    const v1 = document.getElementById('v1Track');
    v1.querySelectorAll('.mc-vclip, .mc-cut-node').forEach(e => e.remove());
    const { span } = getTrackMetrics();
    S.clips.forEach((c, idx) => {
      const el = document.createElement('div');
      el.className = 'mc-vclip' + (S.selected && S.selected.type === 'clip' && S.selected.index === idx ? ' selected' : '');
      const l = (c.start / span) * 100;
      const w = Math.max(0.4, ((c.end - c.start) / span) * 100);
      el.style.left = l + '%';
      el.style.width = w + '%';
      const mItem = getClipMedia(c);
      const cThumb = (mItem && mItem.thumb) || c.thumb;
      if (cThumb) {
        el.style.backgroundImage = `linear-gradient(rgba(10,10,14,0.48), rgba(10,10,14,0.48)), url(${cThumb})`;
        el.style.backgroundSize = 'auto 100%';
        el.style.backgroundRepeat = 'repeat-x';
      }
      const spTxt = (c.speed && c.speed !== 1) ? ` · ${c.speed}×` : '';
      const offWarn = (mItem && mItem.offline) ? '⚠ ' : '';
      el.innerHTML = `<div class="mc-handle l"></div><span style="text-shadow:0 1px 4px #000;">${offWarn}${esc(c.label)} (${(c.end - c.start).toFixed(1)}s)${spTxt}</span><button type="button" class="mc-xbtn" title="Delete clip segment">×</button><div class="mc-handle r"></div>`;
      const xb = el.querySelector('.mc-xbtn');
      if (xb) {
        xb.addEventListener('pointerdown', ev => ev.stopPropagation());
        xb.addEventListener('click', ev => {
          ev.stopPropagation();
          pushUndo(); S.clips.splice(idx, 1); S.selected = null; S.canvasSel = null;
          S.mode = baseMode();
          document.getElementById('tlInfo').textContent = '🗑 Removed clip directly from timeline!';
          renderAllTimeline(); syncLayerInspector(); drawFrame(S.curTime);
        });
      }
      // Also allow dropping a transition directly onto any 2nd+ V1 clip (applies to its incoming cut!)
      if (idx > 0) {
        el.addEventListener('dragover', ev => { if (ev.dataTransfer.types.includes('text/miacut-trans')) { ev.preventDefault(); el.style.borderLeftColor = '#e8c97e'; el.style.borderLeftWidth = '5px'; } });
        el.addEventListener('dragleave', () => { el.style.borderLeftColor = ''; el.style.borderLeftWidth = ''; });
        el.addEventListener('drop', ev => {
          const trId = ev.dataTransfer.getData('text/miacut-trans');
          if (!trId) return;
          ev.preventDefault(); ev.stopPropagation();
          el.style.borderLeftColor = ''; el.style.borderLeftWidth = '';
          pushUndo(); c.transIn = trId;
          const info = TRANS_LIB.find(x => x.id === trId);
          document.getElementById('tlInfo').textContent = `🎞️ Applied "${info ? info.name : trId}" to cut at ${fmtTc(c.start)}!`;
          renderAllTimeline(); seekTo(Math.max(0, c.start - 0.15));
        });
      }
      attachDragResize(el, c, 'clip', idx, 0.3);
      v1.appendChild(el);

      // Transition [+] node ONLY when two V1 clips touch (< 0.15s apart), positioned at top edge so it NEVER blocks resize handles!
      const prevClip = idx > 0 ? S.clips[idx - 1] : null;
      if (idx > 0 && prevClip && Math.abs(c.start - prevClip.end) < 0.18) {
        const node = document.createElement('div');
        const trObj = TRANS_LIB.find(x => x.id === (c.transIn || 'none'));
        const hasTr = c.transIn && c.transIn !== 'none';
        node.className = 'mc-cut-node' + (hasTr ? ' has-tr' : '');
        node.style.left = l + '%';
        node.style.top = '0px';
        node.style.minWidth = '18px'; node.style.height = '18px'; node.style.fontSize = '9px';
        node.textContent = hasTr ? (trObj ? trObj.icon : '✦') : '+';
        node.title = hasTr ? `Transition: ${trObj ? trObj.name : c.transIn} (Drop another or click to cycle)` : 'Drop a transition here (or click to add)';
        node.addEventListener('dragover', ev => { ev.preventDefault(); node.classList.add('drop-over'); });
        node.addEventListener('dragleave', () => node.classList.remove('drop-over'));
        node.addEventListener('drop', ev => {
          ev.preventDefault(); ev.stopPropagation();
          node.classList.remove('drop-over');
          const trId = ev.dataTransfer.getData('text/miacut-trans');
          if (trId) {
            pushUndo();
            c.transIn = trId;
            const info = TRANS_LIB.find(x => x.id === trId);
            document.getElementById('tlInfo').textContent = `🎞️ Applied "${info ? info.name : trId}" transition at ${fmtTc(c.start)}!`;
            renderAllTimeline();
            seekTo(Math.max(0, c.start - 0.15));
          }
        });
        node.addEventListener('pointerdown', ev => ev.stopPropagation());
        node.addEventListener('click', ev => {
          ev.stopPropagation();
          pushUndo();
          const curI = TRANS_LIB.findIndex(x => x.id === (c.transIn || 'none'));
          const nxt = TRANS_LIB[(curI + 1) % TRANS_LIB.length];
          c.transIn = nxt.id;
          document.getElementById('tlInfo').textContent = `🎞️ Cut transition → ${nxt.icon} ${nxt.name}`;
          renderAllTimeline();
          seekTo(Math.max(0, c.start - 0.12));
        });
        v1.appendChild(node);
      }
    });
  }

  function renderTimelineSubs() {
    const t1 = document.getElementById('t1Track');
    t1.querySelectorAll('.mc-sub-seg').forEach(e => e.remove());
    const { span } = getTrackMetrics();
    S.cues.forEach((c, idx) => {
      const el = document.createElement('div');
      el.className = 'mc-sub-seg' + (S.selected && S.selected.type === 'cue' && S.selected.index === idx ? ' selected' : '');
      const l = (c.start / span) * 100;
      const nextCue = S.cues[idx + 1];
      const visEnd = (nextCue && nextCue.start > c.start + 0.05) ? Math.min(c.end, nextCue.start - 0.01) : c.end;
      const w = Math.max(0.12, ((Math.max(0.08, visEnd - c.start)) / span) * 100);
      el.style.left = l + '%';
      el.style.width = w + '%';
      el.innerHTML = `<div class="mc-handle l"></div><span>${c.text.replace(/</g, '&lt;')}</span><button type="button" class="mc-xbtn" title="Delete caption">×</button><div class="mc-handle r"></div>`;
      const xb = el.querySelector('.mc-xbtn');
      xb.addEventListener('pointerdown', ev => ev.stopPropagation());
      xb.addEventListener('click', ev => {
        ev.stopPropagation();
        pushUndo(); S.cues.splice(idx, 1); S.selected = null;
        renderAllTimeline(); renderCueEditor(); drawFrame(S.curTime);
      });
      el.title = 'Drag to move · Drag edges to resize · Double-click to edit text';
      el.ondblclick = (ev) => {
        ev.stopPropagation();
        const nt = prompt('Edit caption text:', c.text);
        if (nt !== null) { pushUndo(); c.text = nt; renderAllTimeline(); renderCueEditor(); drawFrame(S.curTime); }
      };
      attachDragResize(el, c, 'cue', idx, 0.25);
      t1.appendChild(el);
    });
  }

  function syncLayerInspector() {
    const app = document.querySelector('.mc-app');
    const bar = document.getElementById('layerInspector');
    if (!bar) return;
    const isLayer = (S.selected && S.selected.type === 'layer') || (S.canvasSel && S.canvasSel.kind === 'layer');
    const isClip = (S.selected && S.selected.type === 'clip') || (S.canvasSel && S.canvasSel.kind === 'clip');
    const isAclip = S.selected && S.selected.type === 'aclip';
    const idx = isLayer
      ? (S.selected && S.selected.type === 'layer' ? S.selected.index : S.canvasSel.idx)
      : (isClip ? (S.selected && S.selected.type === 'clip' ? S.selected.index : S.canvasSel.idx) : -1);
    const l = isLayer && idx >= 0 ? S.layers[idx] : (isClip && idx >= 0 ? S.clips[idx] : (isAclip ? S.audioClips[S.selected.index] : null));
    if (!l) {
      bar.style.display = 'none';
      if (app) app.classList.remove('insp-open');
      return;
    }
    if (isClip) { if (l.x === undefined) l.x = 0.5; if (l.y === undefined) l.y = 0.5; if (l.scale === undefined) l.scale = 1; }
    bar.style.display = 'block';
    if (app) app.classList.add('insp-open');
    const isAudio = isAclip || (!isClip && l.type === 'audio');
    const isFx = !isClip && !isAclip && l.type === 'fx';
    const hasAudioEnv = isAudio || (isClip && S.audioLinked);
    const hasSpeed = isClip || isAclip || (!l.isImg && (l.type === 'video' || l.type === 'audio'));
    document.getElementById('liTag').textContent = isAclip ? `A1 AUDIO #${S.selected.index + 1}` : (isClip ? `V1 CLIP #${idx + 1}` : `${l.type.toUpperCase()} LAYER #${idx + 1}`);
    const spWrap = document.getElementById('liSpeedWrap');
    const aWrap = document.getElementById('liAudioWrap');
    const tCard = document.getElementById('liTextCard');
    const tfCard = document.getElementById('liTransformCard');
    const anCard = document.getElementById('liAnimCard');
    if (spWrap) {
      spWrap.style.display = hasSpeed ? '' : 'none';
      if (hasSpeed) {
        const sp = l.speed || 1;
        const spInp = document.getElementById('liSpeed'); if (spInp) spInp.value = sp;
        const spLbl = document.getElementById('lblLiSpeed'); if (spLbl) spLbl.textContent = sp.toFixed(2) + '×';
        document.querySelectorAll('#liSpeedChips button').forEach(b => b.classList.toggle('active', Math.abs(parseFloat(b.dataset.sp) - sp) < 0.02));
      }
    }
    if (aWrap) {
      aWrap.style.display = hasAudioEnv ? '' : 'none';
      if (hasAudioEnv) {
        const vol = l.vol !== undefined ? l.vol : 100;
        const fi = l.fadeIn || 0, fo = l.fadeOut || 0;
        document.getElementById('liVol').value = vol; document.getElementById('lblLiVol').textContent = vol + '%';
        document.getElementById('liFadeIn').value = fi; document.getElementById('lblLiFadeIn').textContent = fi.toFixed(1) + 's';
        document.getElementById('liFadeOut').value = fo; document.getElementById('lblLiFadeOut').textContent = fo.toFixed(1) + 's';
      }
    }
    if (tCard) tCard.style.display = (!isAudio && !isClip && l.type === 'text') ? '' : 'none';
    if (tfCard) tfCard.style.display = (isAudio || isFx) ? 'none' : '';
    if (anCard) anCard.style.display = (isAudio || isFx) ? 'none' : '';
    const bFront = document.getElementById('liFront'), bBack = document.getElementById('liBack');
    if (bFront) bFront.style.display = isClip ? 'none' : '';
    if (bBack) bBack.style.display = isClip ? 'none' : '';
    if (isAudio || isFx) return;
    const tInp = document.getElementById('liText');
    const cInp = document.getElementById('liColor');
    if (l.type === 'text') { tInp.value = l.text || ''; cInp.value = l.color || '#ffffff'; }
    const sc = l.scale || 1, rot = l.rot || 0, al = l.alpha !== undefined ? l.alpha : 1;
    document.getElementById('liScale').value = sc;
    const ls = document.getElementById('lblLiScale'); if (ls) ls.textContent = Math.round(sc * 100) + '%';
    const lr = document.getElementById('liRot'); if (lr) lr.value = rot;
    const lrl = document.getElementById('lblLiRot'); if (lrl) lrl.textContent = Math.round(rot) + '°';
    document.getElementById('liAlpha').value = al;
    const la = document.getElementById('lblLiAlpha'); if (la) la.textContent = Math.round(al * 100) + '%';
    const lb = document.getElementById('liBlend'); if (lb) lb.value = l.blend || 'source-over';
    const lf = document.getElementById('liFlipH'); if (lf) lf.classList.toggle('active', !!l.flipH);
    const ai = document.getElementById('liAnimIn'); if (ai) ai.value = l.animIn || 'none';
    const ao = document.getElementById('liAnimOut'); if (ao) ao.value = l.animOut || 'none';
    const ad = document.getElementById('liAnimDur'); const adl = document.getElementById('lblLiAnimDur');
    if (ad) ad.value = l.animDur || 0.6;
    if (adl) adl.textContent = (l.animDur || 0.6).toFixed(1) + 's';
    const kfc = document.getElementById('liKfCount');
    const kfClr = document.getElementById('liKfClr');
    const klen = (l.kfs && l.kfs.length) || 0;
    if (kfc) kfc.textContent = klen ? `(${klen})` : '';
    if (kfClr) kfClr.style.display = klen ? '' : 'none';
  }

  /* ============================================================================
     KEYFRAME INTERPOLATION ENGINE (CapCut / Premiere / DaVinci Cubic Ease)
  ============================================================================ */
  function evalLayerAt(l, t) {
    let res = { x: l.x, y: l.y, scale: l.scale || 1, rot: l.rot || 0, alpha: l.alpha !== undefined ? l.alpha : 1 };
    if (l.kfs && l.kfs.length) {
      const kfs = l.kfs;
      if (t <= kfs[0].t) res = { ...kfs[0] };
      else if (t >= kfs[kfs.length - 1].t) res = { ...kfs[kfs.length - 1] };
      else {
        for (let i = 0; i < kfs.length - 1; i++) {
          const a = kfs[i], b = kfs[i + 1];
          if (t >= a.t && t <= b.t) {
            const raw = (t - a.t) / Math.max(0.001, b.t - a.t);
            const u = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
            res = { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, scale: a.scale + (b.scale - a.scale) * u, rot: a.rot + (b.rot - a.rot) * u, alpha: a.alpha + (b.alpha - a.alpha) * u };
            break;
          }
        }
      }
    }
    // 1-Click In / Out Animations (configurable 0.2s..3.0s smooth ease-out!)
    const animWin = Math.min(l.animDur || 0.6, Math.max(0.1, (l.end - l.start) * 0.48));
    const dtIn = t - l.start, dtOut = l.end - t;
    if (l.animIn && l.animIn !== 'none' && dtIn >= 0 && dtIn < animWin) {
      const p = 1 - Math.pow(1 - dtIn / animWin, 3);
      if (l.animIn === 'fade') res.alpha *= p;
      else if (l.animIn === 'pop') { res.scale *= (0.35 + 0.65 * p); res.alpha *= p; }
      else if (l.animIn === 'slide_up') { res.y += (1 - p) * 0.22; res.alpha *= p; }
      else if (l.animIn === 'slide_l') { res.x += (1 - p) * 0.28; res.alpha *= p; }
      else if (l.animIn === 'spin') { res.rot -= (1 - p) * 90; res.scale *= (0.4 + 0.6 * p); res.alpha *= p; }
    }
    if (l.animOut && l.animOut !== 'none' && dtOut >= 0 && dtOut < animWin) {
      const p = 1 - Math.pow(1 - dtOut / animWin, 3);
      if (l.animOut === 'fade') res.alpha *= p;
      else if (l.animOut === 'pop') { res.scale *= (0.35 + 0.65 * p); res.alpha *= p; }
      else if (l.animOut === 'slide_down') { res.y += (1 - p) * 0.22; res.alpha *= p; }
    }
    return res;
  }

  function upsertLayerKeyframe(l, t) {
    if (!l.kfs) l.kfs = [];
    const rt = +t.toFixed(2);
    const snap = { t: rt, x: l.x, y: l.y, scale: l.scale || 1, rot: l.rot || 0, alpha: l.alpha !== undefined ? l.alpha : 1 };
    const ex = l.kfs.findIndex(k => Math.abs(k.t - rt) < 0.12);
    if (ex >= 0) l.kfs[ex] = snap; else l.kfs.push(snap);
    l.kfs.sort((a, b) => a.t - b.t);
  }

  function moveLayer(idx, dir) {
    // dir = +1 brings forward (later in S.layers = drawn ON TOP, shown higher visually)
    const ni = idx + dir;
    if (ni < 0 || ni >= S.layers.length) return;
    const [item] = S.layers.splice(idx, 1);
    S.layers.splice(ni, 0, item);
    S.selected = { type: 'layer', index: ni };
    S.canvasSel = { kind: 'layer', idx: ni };
    renderAllTimeline(); drawFrame(S.curTime); syncLayerInspector();
  }

  let dragTrackIdx = -1;
  function renderExtraLayers() {
    const vBox = document.getElementById('extraVisualTracks');
    const aBox = document.getElementById('extraAudioTracks');
    if (!vBox || !aBox) return;
    vBox.innerHTML = '';
    aBox.innerHTML = '';
    // Visual layers (V2+, T2+) sit ABOVE V1 (top = rendered IN FRONT!); Audio layers (A2+) sit BELOW A1!
    for (let idx = S.layers.length - 1; idx >= 0; idx--) {
      const l = S.layers[idx];
      const targetBox = l.type === 'audio' ? aBox : vBox;
      const code = l.type === 'video' ? `V${idx + 2}` : (l.type === 'audio' ? `A${idx + 2}` : (l.type === 'fx' ? `FX${idx + 1}` : `T${idx + 2}`));
      const row = document.createElement('div');
      row.className = 'mc-track';
      if (l.hidden) row.style.opacity = '0.42';
      // Drag-and-Drop Vertical Track Reorder (Premiere / CapCut Z-Order)
      row.addEventListener('dragover', ev => { if (dragTrackIdx >= 0 && dragTrackIdx !== idx) { ev.preventDefault(); row.style.borderColor = 'var(--gold)'; } });
      row.addEventListener('dragleave', () => { row.style.borderColor = ''; });
      row.addEventListener('drop', ev => {
        row.style.borderColor = '';
        if (dragTrackIdx < 0 || dragTrackIdx === idx) return;
        ev.preventDefault(); ev.stopPropagation();
        const [moved] = S.layers.splice(dragTrackIdx, 1);
        const dest = dragTrackIdx < idx ? idx : idx;
        S.layers.splice(dest, 0, moved);
        dragTrackIdx = -1;
        S.selected = { type: 'layer', index: dest };
        S.canvasSel = { kind: 'layer', idx: dest };
        renderAllTimeline(); drawFrame(S.curTime); syncLayerInspector();
      });

      const lbl = document.createElement('span');
      lbl.className = 'mc-track-lbl';
      lbl.style.width = '104px'; lbl.style.left = '-110px'; lbl.style.cursor = 'grab';
      lbl.draggable = true;
      lbl.title = `Drag ${code} up/down or click ▲/▼ to reorder · 👁 Hide · 🔒 Lock`;
      lbl.addEventListener('pointerdown', ev => ev.stopPropagation());
      lbl.addEventListener('dragstart', ev => { dragTrackIdx = idx; ev.dataTransfer.setData('text/plain', String(idx)); });
      lbl.addEventListener('dragend', () => { dragTrackIdx = -1; });
      const linkBtnHtml = l.linkId ? `<button type="button" class="mc-layer-mv" data-act="link" title="${l.linked ? 'Linked A/V — Click to Unlink & delete/edit separately' : 'Unlinked — Click to Re-link'}" style="color:${l.linked ? 'var(--gold)' : '#4ade80'};">${l.linked ? '🔗' : '🔓'}</button>` : '';
      lbl.innerHTML = `<button type="button" class="mc-layer-mv" data-act="eye" title="Hide / Show ${code}">${l.hidden ? '🚫' : '👁'}</button><button type="button" class="mc-layer-mv" data-act="lock" title="Lock / Unlock ${code}">${l.locked ? '🔒' : '🔓'}</button>${linkBtnHtml}<span style="font-weight:700;color:#e4e6ea;">${code}</span><button type="button" class="mc-layer-mv" data-mv="1" title="Move Up">▲</button><button type="button" class="mc-layer-mv" data-mv="-1" title="Move Down">▼</button><button type="button" class="mc-layer-del" title="Delete ${code}">×</button>`;
      lbl.querySelector('[data-act="eye"]').onclick = (ev) => { ev.stopPropagation(); l.hidden = !l.hidden; renderExtraLayers(); drawFrame(S.curTime); scheduleSave(); };
      lbl.querySelector('[data-act="lock"]').onclick = (ev) => { ev.stopPropagation(); l.locked = !l.locked; renderExtraLayers(); scheduleSave(); };
      const lbEl = lbl.querySelector('[data-act="link"]');
      if (lbEl) lbEl.onclick = (ev) => {
        ev.stopPropagation();
        const nv = !l.linked;
        l.linked = nv;
        const p = S.layers.find(x => x !== l && x.linkId === l.linkId);
        if (p) p.linked = nv;
        document.getElementById('tlInfo').textContent = nv ? `🔗 Re-linked ${code} with companion track!` : `🔓 Unlinked ${code} — you can now edit or delete audio/video separately!`;
        renderExtraLayers();
      };
      lbl.querySelector('[data-mv="1"]').onclick = (ev) => { ev.stopPropagation(); moveLayer(idx, 1); };
      lbl.querySelector('[data-mv="-1"]').onclick = (ev) => { ev.stopPropagation(); moveLayer(idx, -1); };
      lbl.querySelector('.mc-layer-del').onclick = (ev) => {
        ev.stopPropagation();
        if (l.locked) { document.getElementById('tlInfo').textContent = '🔒 Unlock track before deleting!'; return; }
        deleteLayerAt(idx);
      };
      row.appendChild(lbl);

      const seg = document.createElement('div');
      const isSel = (S.selected && S.selected.type === 'layer' && S.selected.index === idx) || (S.canvasSel && S.canvasSel.kind === 'layer' && S.canvasSel.idx === idx);
      seg.className = `mc-lseg t-${l.type}` + (isSel ? ' selected' : '');
      seg.dataset.layerIdx = String(idx);
      const { span } = getTrackMetrics();
      const left = (l.start / span) * 100;
      const width = Math.max(0.4, ((l.end - l.start) / span) * 100);
      seg.style.left = left + '%';
      seg.style.width = width + '%';
      const lm = getMediaById(l.mediaId);
      const txt = l.type === 'text' ? (l.text || 'Text') : `${(lm && lm.offline) ? '⚠ ' : ''}${l.label}${(l.speed && l.speed !== 1) ? ' · ' + l.speed + '×' : ''}`;
      const bgThumb = l.thumb || (lm && lm.thumb) || (l.isImg && l.mediaEl && l.mediaEl.src);
      if (l.type === 'video' && bgThumb) {
        seg.style.backgroundImage = `linear-gradient(rgba(15,10,25,0.45), rgba(15,10,25,0.45)), url(${bgThumb})`;
        seg.style.backgroundSize = 'auto 100%';
        seg.style.backgroundRepeat = 'repeat-x';
      }
      const editBtn = l.type === 'text' ? '<button type="button" class="mc-t-edit" title="Edit text (Popup)" style="background:rgba(0,0,0,.45);border:1px solid rgba(255,255,255,.35);color:#fff;border-radius:4px;font-size:10px;padding:1px 5px;margin-right:6px;cursor:pointer;flex-shrink:0;">✏️</button>' : '';
      const kfDiamonds = (l.kfs || []).map(k => {
        const kp = Math.max(2, Math.min(98, ((k.t - l.start) / Math.max(0.1, l.end - l.start)) * 100));
        return `<i title="Keyframe at ${fmtTc(k.t)}" style="position:absolute;left:${kp}%;top:50%;transform:translate(-50%,-50%);color:#e8c97e;font-style:normal;font-size:11px;pointer-events:none;text-shadow:0 0 4px #000;">◆</i>`;
      }).join('');
      seg.innerHTML = `<div class="mc-handle l"></div>${editBtn}<span style="position:relative;z-index:2;text-shadow:0 1px 4px #000;">${l.locked ? '🔒 ' : ''}${esc(txt)}</span>${kfDiamonds}<div class="mc-handle r"></div>`;
      if (l.type === 'audio') {
        const acvs = document.createElement('canvas');
        acvs.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:0.9;';
        seg.insertBefore(acvs, seg.firstChild);
        const lPeaks = (lm && lm.peaks) || l.peaks || S.wavePeaks;
        const lSrcDur = (lm && lm.duration) || l.srcDur || (l.end - l.start);
        drawClipWaveCanvas(acvs, lPeaks, lSrcDur, l.srcOffset || 0, Math.max(0.1, l.end - l.start), true, l.speed || 1);
      }
      const eb = seg.querySelector('.mc-t-edit');
      if (eb) {
        eb.addEventListener('pointerdown', ev => ev.stopPropagation());
        eb.addEventListener('click', ev => { ev.stopPropagation(); openTextEditModal(idx); });
      }
      seg.addEventListener('click', (ev) => {
        ev.stopPropagation();
        S.selected = { type: 'layer', index: idx };
        S.canvasSel = { kind: 'layer', idx };
        renderExtraLayers(); syncLayerInspector(); drawFrame(S.curTime);
      });
      seg.addEventListener('dblclick', (ev) => {
        ev.stopPropagation();
        if (l.type === 'text') openTextEditModal(idx);
      });
      attachDragResize(seg, l, 'layer', idx, 0.3);
      row.appendChild(seg);
      targetBox.appendChild(row);
    }
    syncLayerInspector();
  }

  function renderAllTimeline() {
    const { tracks, usable } = getTrackMetrics();
    tracks.style.width = (126 + usable) + 'px';
    if (waveCanvas) waveCanvas.style.width = '100%';
    renderRuler();
    renderV1Clips();
    renderTimelineSubs();
    renderExtraLayers();
    renderA1AudioClips();
    drawTimelineWave();
    updateTimeUI();
    scheduleSave();
  }

  /* SPLIT AT PLAYHEAD (RAZOR TOOL — Works on Selected Layers, Unlinked A1 Audio & V1 Clips!) */
  function splitAtPlayhead() {
    const t = S.curTime;
    // 1. Split selected V2+/A2+/T2+/FX layer if playhead is inside it
    if (S.selected && S.selected.type === 'layer') {
      const lidx = S.selected.index;
      const ol = S.layers[lidx];
      if (ol && t > ol.start + 0.2 && t < ol.end - 0.2) {
        if (ol.locked) { document.getElementById('tlInfo').textContent = '🔒 Unlock track before splitting!'; return; }
        pushUndo();
        const newLinkId = (ol.linkId && ol.linked) ? ('lnk_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)) : null;
        const cloneSplitLayer = (srcL) => {
          const sp = srcL.speed || 1;
          const isTimed = !srcL.isImg && srcL.type !== 'text' && srcL.type !== 'fx';
          const nextOff = isTimed ? +((srcL.srcOffset || 0) + (t - srcL.start) * sp).toFixed(2) : 0;
          let newEl = srcL.mediaEl || null;
          if (srcL.type === 'video' && !srcL.isImg) {
            const m = getMediaById(srcL.mediaId);
            if (m) newEl = createLayerMediaEl(m, 'video');
          } else if (srcL.type === 'audio') {
            const m = getMediaById(srcL.mediaId);
            if (m) newEl = createLayerMediaEl(m, 'audio');
            else if (srcL.sfxId) { const it = SFX_CATALOG.find(x => x.id === srcL.sfxId); if (it) newEl = makeLayerAudioEl(getSfx(it).url); }
            else if (srcL.mediaEl && srcL.mediaEl.src) newEl = makeLayerAudioEl(srcL.mediaEl.src);
          }
          const copy = {
            ...cleanForSave(srcL),
            id: S.nextLayerId++,
            start: +t.toFixed(2),
            end: srcL.end,
            srcOffset: nextOff,
            fadeIn: 0,
            animIn: 'none',
            linkId: newLinkId || undefined,
            linked: newLinkId ? true : undefined,
            mediaEl: newEl,
            peaks: srcL.peaks || null,
            kfs: srcL.kfs ? srcL.kfs.filter(k => k.t >= t).map(k => ({ ...k })) : undefined
          };
          if (srcL.kfs) srcL.kfs = srcL.kfs.filter(k => k.t < t);
          srcL.end = +t.toFixed(2);
          srcL.fadeOut = 0;
          srcL.animOut = 'none';
          return copy;
        };
        const partner = (ol.linkId && ol.linked) ? S.layers.find(x => x !== ol && x.linkId === ol.linkId && x.linked) : null;
        const copyMain = cloneSplitLayer(ol);
        S.layers.splice(lidx + 1, 0, copyMain);
        if (partner && t > partner.start + 0.1 && t < partner.end - 0.1) {
          const pIdx = S.layers.indexOf(partner);
          const copyPart = cloneSplitLayer(partner);
          S.layers.splice(pIdx + 1, 0, copyPart);
        }
        const newMainIdx = S.layers.indexOf(copyMain);
        S.selected = { type: 'layer', index: newMainIdx };
        if (copyMain.type !== 'audio' && copyMain.type !== 'fx') S.canvasSel = { kind: 'layer', idx: newMainIdx };
        document.getElementById('tlInfo').textContent = `✂️ Split layer "${ol.label}" at ${fmtTc(t)}!`;
        renderAllTimeline(); seekTo(t);
        return;
      }
    }

    // 2. Split unlinked A1 audio clip when selected
    if (!S.audioLinked && S.selected && S.selected.type === 'aclip') {
      const aidx = S.audioClips.findIndex(a => t > a.start + 0.2 && t < a.end - 0.2);
      if (aidx >= 0) {
        pushUndo();
        const oa = S.audioClips[aidx];
        const sp = oa.speed || 1;
        const pb = {
          ...cleanForSave(oa),
          id: Date.now(),
          start: +t.toFixed(2),
          end: oa.end,
          srcOffset: +((oa.srcOffset || 0) + (t - oa.start) * sp).toFixed(2),
          fadeIn: 0
        };
        oa.end = +t.toFixed(2);
        oa.fadeOut = 0;
        S.audioClips.splice(aidx + 1, 0, pb);
        S.selected = { type: 'aclip', index: aidx + 1 };
        document.getElementById('tlInfo').textContent = `✂️ Split A1 Audio at ${fmtTc(t)}!`;
        renderAllTimeline();
        return;
      }
    }

    // 3. Split V1 Main Track Clip (preserves transform, audio envelope, speed, mediaId & keyframes!)
    const idx = S.clips.findIndex(c => t > c.start + 0.2 && t < c.end - 0.2);
    if (idx === -1) {
      document.getElementById('tlInfo').textContent = 'Move playhead inside a clip or select a layer to Split (S)';
      return;
    }
    pushUndo();
    const orig = S.clips[idx];
    const sp = orig.speed || 1;
    const baseLabel = String(orig.label || 'Clip').replace(/ #\d+$/, '');
    const partB = {
      ...cleanForSave(orig),
      id: S.nextClipId++,
      label: `${baseLabel} #${S.nextClipId - 1}`,
      start: +t.toFixed(2),
      end: orig.end,
      srcOffset: +((orig.srcOffset || 0) + (t - orig.start) * sp).toFixed(2),
      fadeIn: 0,
      animIn: 'none',
      transIn: 'none',
      kfs: orig.kfs ? orig.kfs.filter(k => k.t >= t).map(k => ({ ...k })) : undefined
    };
    if (orig.kfs) orig.kfs = orig.kfs.filter(k => k.t < t);
    orig.end = +t.toFixed(2);
    orig.fadeOut = 0;
    orig.animOut = 'none';
    S.clips.splice(idx + 1, 0, partB);
    S.selected = { type: 'clip', index: idx + 1 };
    document.getElementById('tlInfo').textContent = `✂️ Split at ${fmtTc(t)} — drag clips apart for black gaps, drop a transition on [+], or press Del!`;
    renderAllTimeline();
  }

  function deleteSelected() {
    const sel = S.selected;
    const csel = S.canvasSel;
    if (!sel && !csel) return;
    // Check locked state BEFORE pushUndo so locked tracks never pollute Undo history!
    if ((sel && sel.type === 'layer') || (csel && csel.kind === 'layer')) {
      const idx = (sel && sel.type === 'layer') ? sel.index : csel.idx;
      if (idx < 0 || !S.layers[idx]) return;
      if (S.layers[idx].locked) {
        document.getElementById('tlInfo').textContent = '🔒 Unlock layer before deleting!';
        return;
      }
      pushUndo();
      deleteLayerAt(idx);
      document.getElementById('tlInfo').textContent = '🗑 Deleted layer!';
      return;
    }
    pushUndo();
    if (sel && sel.type === 'clip') {
      S.clips.splice(sel.index, 1);
      S.selected = null; S.canvasSel = null;
      S.mode = baseMode();
      document.getElementById('tlInfo').textContent = '🗑 Deleted clip — gap plays as black while overlays & audio continue!';
      renderAllTimeline(); syncLayerInspector(); drawFrame(S.curTime);
    } else if (sel && sel.type === 'aclip') {
      S.audioClips.splice(sel.index, 1);
      S.selected = null;
      document.getElementById('tlInfo').textContent = '🗑 Deleted unlinked A1 audio clip!';
      renderAllTimeline(); syncLayerInspector();
    } else if (sel && sel.type === 'cue') {
      S.cues.splice(sel.index, 1);
      S.selected = null;
      renderAllTimeline(); renderCueEditor(); drawFrame(S.curTime);
    } else if (csel && csel.kind === 'sticker') {
      S.stickers.splice(csel.idx, 1);
      S.canvasSel = null;
      drawFrame(S.curTime);
    }
  }

  function renderCueEditor(skipTimeline) {
    const box = document.getElementById('cueList');
    box.innerHTML = '';
    S.cues.forEach((c, idx) => {
      const row = document.createElement('div');
      row.className = 'mc-cue';
      row.innerHTML = `
        <input type="number" name="cue_start_${idx}" aria-label="Caption ${idx + 1} Start Seconds" step="0.1" value="${c.start.toFixed(1)}" title="Start (s)" />
        <input type="number" name="cue_end_${idx}" aria-label="Caption ${idx + 1} End Seconds" step="0.1" value="${c.end.toFixed(1)}" title="End (s)" />
        <input type="text" name="cue_text_${idx}" aria-label="Caption ${idx + 1} Text" value="${c.text.replace(/"/g, '&quot;')}" />
        <button type="button" style="background:none;border:0;color:#e04856;cursor:pointer;font-size:14px;" title="Delete">×</button>`;
      const inps = row.querySelectorAll('input');
      inps[0].onchange = () => { c.start = Math.max(0, parseFloat(inps[0].value) || 0); renderTimelineSubs(); drawFrame(S.curTime); };
      inps[1].onchange = () => { c.end = Math.max(c.start + 0.2, parseFloat(inps[1].value) || c.start + 1); renderTimelineSubs(); drawFrame(S.curTime); };
      inps[2].oninput = () => { c.text = inps[2].value; renderTimelineSubs(); drawFrame(S.curTime); };
      row.querySelector('button').onclick = () => { pushUndo(); S.cues.splice(idx, 1); renderCueEditor(); renderTimelineSubs(); drawFrame(S.curTime); };
      box.appendChild(row);
    });
    if (!skipTimeline) renderTimelineSubs();
  }

  function drawKineticCaption(t) {
    const cue = S.cues.find(c => t >= c.start && t <= c.end);
    if (!cue || !cue.text.trim()) return;
    const words = cue.text.trim().split(/\s+/);
    const prog = Math.max(0, Math.min(0.999, (t - cue.start) / Math.max(0.1, cue.end - cue.start)));
    const activeIdx = Math.floor(prog * words.length);
    const scale = (S.w / 1280) * (S.elPos.cap.scale || 1);
    const fsize = Math.round(S.capSize * Math.max(0.45, scale));
    const cxPos = (S.elPos.cap.x || 0.5) * S.w;
    const y = (S.elPos.cap.y || (S.capY / 100)) * S.h;

    ctx.save();
    ctx.textBaseline = 'middle';
    const fontWeight = S.capStyle === 'minimal' || S.capStyle === 'cinema' ? '600' : '900';
    ctx.font = `${fontWeight} ${fsize}px Inter, system-ui, sans-serif`;

    const maxW = S.w * 0.86;
    const lines = [];
    let curLine = [];
    words.forEach((w, idx) => {
      const test = [...curLine.map(x => x.w), w].join(' ');
      if (ctx.measureText(test).width > maxW && curLine.length) {
        lines.push(curLine);
        curLine = [{ w, idx }];
      } else curLine.push({ w, idx });
    });
    if (curLine.length) lines.push(curLine);
    // Hard CapCut safety: max 2 lines on screen at once (never flood video)
    const visibleLines = lines.slice(0, 2);
    const lineH = fsize * 1.24;
    const startY = y - ((visibleLines.length - 1) * lineH) / 2;

    visibleLines.forEach((line, li) => {
      const ly = startY + li * lineH;
      const fullStr = line.map(x => x.w).join(' ');
      const totalW = ctx.measureText(fullStr).width;
      let x = cxPos - totalW / 2;

      if (S.capStyle === 'karaoke' || S.capStyle === 'minimal') {
        const padX = fsize * 0.36, padY = fsize * 0.24;
        ctx.fillStyle = S.capStyle === 'karaoke' ? 'rgba(9,9,9,0.84)' : 'rgba(9,9,9,0.68)';
        ctx.beginPath();
        ctx.roundRect(x - padX, ly - fsize / 2 - padY, totalW + padX * 2, fsize + padY * 2, 14);
        ctx.fill();
      }

      line.forEach(item => {
        const isAct = item.idx === activeIdx;
        const ww = ctx.measureText(item.w + ' ').width;
        ctx.save();
        if (isAct && (S.capStyle === 'hormozi' || S.capStyle === 'crimson')) {
          const cx = x + ww / 2;
          ctx.translate(cx, ly); ctx.scale(1.12, 1.12); ctx.translate(-cx, -ly);
        }
        if (S.capStyle === 'neon') {
          ctx.shadowColor = isAct ? S.capAccent : '#38bdf8';
          ctx.shadowBlur = isAct ? 26 : 12;
        } else if (S.capStyle === 'hormozi' || S.capStyle === 'crimson') {
          ctx.lineWidth = Math.max(4, fsize * 0.14);
          ctx.strokeStyle = '#000'; ctx.lineJoin = 'round';
          ctx.strokeText(item.w, x, ly);
        } else if (S.capStyle === 'cinema') {
          ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 10;
        }
        ctx.fillStyle = isAct ? (S.capStyle === 'crimson' ? '#e04856' : S.capAccent) : '#ffffff';
        ctx.fillText(item.w, x, ly);
        ctx.restore();
        x += ww;
      });
    });
    ctx.restore();
  }

  function drawAudioBars(t) {
    if (!S.waveBar) return;
    const wp = S.elPos.wave;
    const cx = wp.x * S.w, cy = wp.y * S.h, sc = wp.scale || 1;
    const totalW = S.w * 0.44 * sc, maxH = 52 * sc;
    if (S.analyser && S.playing) S.analyser.getByteFrequencyData(S.freqData);
    const getVal = (i, total) => {
      if (S.freqData && S.playing && S.mode === 'video') return Math.max(0.08, S.freqData[i % S.freqData.length] / 255);
      return 0.22 + 0.58 * Math.abs(Math.sin(t * 7 + i * (14 / total)));
    };
    ctx.save();
    if (S.waveStyle === 'circle') {
      const r0 = 58 * sc, bars = 40;
      for (let i = 0; i < bars; i++) {
        const ang = (i / bars) * Math.PI * 2;
        const len = getVal(i, bars) * 38 * sc;
        ctx.strokeStyle = i % 2 === 0 ? S.capAccent : 'rgba(247,249,250,0.82)';
        ctx.lineWidth = Math.max(2, 3.5 * sc);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
        ctx.lineTo(cx + Math.cos(ang) * (r0 + len), cy + Math.sin(ang) * (r0 + len));
        ctx.stroke();
      }
    } else if (S.waveStyle === 'neon') {
      ctx.strokeStyle = S.capAccent;
      ctx.lineWidth = Math.max(2, 4 * sc);
      ctx.shadowColor = S.capAccent; ctx.shadowBlur = 16;
      ctx.beginPath();
      const pts = 48, x0 = cx - totalW / 2;
      for (let i = 0; i <= pts; i++) {
        const px = x0 + (i / pts) * totalW;
        const py = cy + (getVal(i, pts) - 0.5) * maxH * 1.4 * Math.sin(i * 0.9);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    } else if (S.waveStyle === 'mirror') {
      const bars = 30, bw = totalW / bars, x0 = cx - totalW / 2;
      for (let i = 0; i < bars; i++) {
        const bh = Math.max(4, getVal(i, bars) * maxH);
        ctx.fillStyle = i % 3 === 0 ? S.capAccent : 'rgba(247,249,250,0.82)';
        ctx.fillRect(x0 + i * bw, cy - bh / 2, Math.max(2, bw - 3), bh);
      }
    } else {
      const bars = 28, bw = totalW / bars, x0 = cx - totalW / 2;
      for (let i = 0; i < bars; i++) {
        const bh = Math.max(4, getVal(i, bars) * maxH);
        ctx.fillStyle = i % 3 === 0 ? S.capAccent : 'rgba(247,249,250,0.78)';
        ctx.fillRect(x0 + i * bw, cy + maxH / 2 - bh, Math.max(2, bw - 3), bh);
      }
    }
    ctx.restore();
  }

  function drawFrame(t) {
    ctx.clearRect(0, 0, S.w, S.h);
    ctx.fillStyle = '#09090a';
    ctx.fillRect(0, 0, S.w, S.h);

    if (S.mode === 'cutout' && S.cutResultCanvas) {
      renderCutoutComposite(ctx, S.w, S.h);
      return;
    }

    // Active clip & per-cut transition proximity (NO fallback to clips[0] -> real black screen in gaps!)
    const activeIdx = S.clips.findIndex(c => t >= c.start && t <= c.end);
    const activeClip = activeIdx >= 0 ? S.clips[activeIdx] : null;
    const clipProg = activeClip ? (t - activeClip.start) / Math.max(0.1, activeClip.end - activeClip.start) : 0;
    let activeTr = S.cutTrans;
    let transAlpha = 0;
    const trWin = S.trDur || 0.35;
    if (activeClip) {
      const distIn = t - activeClip.start;
      const nextClip = S.clips[activeIdx + 1];
      const distOut = activeClip.end - t;
      if (activeIdx > 0 && distIn < trWin && (activeClip.transIn && activeClip.transIn !== 'none')) {
        activeTr = activeClip.transIn; transAlpha = 1 - distIn / trWin;
      } else if (nextClip && distOut < trWin && (nextClip.transIn && nextClip.transIn !== 'none')) {
        activeTr = nextClip.transIn; transAlpha = 1 - distOut / trWin;
      } else if (S.cutTrans !== 'none' && Math.min(distIn, distOut) < trWin) {
        activeTr = S.cutTrans; transAlpha = 1 - Math.min(distIn, distOut) / trWin;
      }
    }

    // Motion FX + 16 Real Transitions Transform
    let z = S.zoom / 100, ox = 0, oy = 0, rot = 0;
    if (S.motionFx === 'zoomin') z *= (1 + clipProg * 0.14);
    else if (S.motionFx === 'zoomout') z *= (1.14 - clipProg * 0.14);
    else if (S.motionFx === 'shake') { ox = Math.sin(t * 28) * 5; oy = Math.cos(t * 23) * 4; }
    if (S.vfx.pulse) z *= (1 + Math.abs(Math.sin(t * 5.2)) * 0.05);
    if (transAlpha > 0) {
      if (activeTr === 'zoom') z *= (1 + transAlpha * 0.45);
      else if (activeTr === 'zoom_out') z *= Math.max(0.55, 1 - transAlpha * 0.35);
      else if (activeTr === 'slide_l') ox -= S.w * 0.42 * transAlpha;
      else if (activeTr === 'slide_r') ox += S.w * 0.42 * transAlpha;
      else if (activeTr === 'spin') rot = transAlpha * 0.55;
      else if (activeTr === 'shake_hit') { ox += Math.sin(t * 95) * 28 * transAlpha; oy += Math.cos(t * 80) * 22 * transAlpha; }
      else if (activeTr === 'glitch') ox += (Math.random() - 0.5) * 44 * transAlpha;
    }

    const vfxFilter = (S.vfx.glow ? ' brightness(112%) contrast(108%)' : '') + (S.vfx.invert ? ' invert(100%)' : '');
    const baseFilter = `${LUT_FILTERS[S.lut] || ''} brightness(${S.bri}%) contrast(${S.con}%) saturate(${S.sat}%)${vfxFilter}`.trim();
    ctx.save();
    ctx.filter = baseFilter || 'none';
    if (activeTr === 'fade' && transAlpha > 0) ctx.globalAlpha = Math.max(0.12, 1 - transAlpha);
    if (activeTr === 'iris' && transAlpha > 0) {
      ctx.beginPath(); ctx.arc(S.w / 2, S.h / 2, Math.max(20, (1 - transAlpha) * Math.max(S.w, S.h) * 0.8), 0, Math.PI * 2); ctx.clip();
    }
    ctx.translate(S.w / 2 + ox, S.h / 2 + oy);
    if (rot) ctx.rotate(rot);
    if (S.vfx.mirror) ctx.scale(-z, z); else ctx.scale(z, z);
    ctx.translate(-S.w / 2, -S.h / 2);

    const activeVidEl = getClipVideoEl(activeClip);
    const drawBaseV1 = () => {
      if (S.v1Hidden) return;
      ctx.save();
      ctx.filter = baseFilter || 'none';
      const cEv = activeClip ? evalLayerAt({ x: activeClip.x ?? 0.5, y: activeClip.y ?? 0.5, scale: activeClip.scale ?? 1, rot: activeClip.rot ?? 0, alpha: activeClip.alpha ?? 1, start: activeClip.start, end: activeClip.end, animIn: activeClip.animIn, animOut: activeClip.animOut, animDur: activeClip.animDur, kfs: activeClip.kfs }, t) : { x: 0.5, y: 0.5, scale: 1, rot: 0, alpha: 1 };
      if (activeClip) { activeClip._rx = cEv.x; activeClip._ry = cEv.y; activeClip._rrot = cEv.rot; }
      let vAlpha = cEv.alpha;
      if (activeTr === 'fade' && transAlpha > 0) vAlpha *= Math.max(0.12, 1 - transAlpha);
      ctx.globalAlpha = vAlpha;
      if (activeClip && activeClip.blend && activeClip.blend !== 'source-over') ctx.globalCompositeOperation = activeClip.blend;
      if (activeTr === 'iris' && transAlpha > 0) {
        ctx.beginPath(); ctx.arc(S.w / 2, S.h / 2, Math.max(20, (1 - transAlpha) * Math.max(S.w, S.h) * 0.8), 0, Math.PI * 2); ctx.clip();
      }
      ctx.translate(cEv.x * S.w + ox, cEv.y * S.h + oy);
      if (rot || cEv.rot) ctx.rotate(rot + (cEv.rot * Math.PI) / 180);
      const totalZ = z * cEv.scale;
      const flipX = (S.vfx.mirror ? -1 : 1) * (activeClip && activeClip.flipH ? -1 : 1);
      ctx.scale(flipX * totalZ, totalZ);
      ctx.translate(-S.w / 2, -S.h / 2);
      if (activeClip && S.mode === 'video' && activeVidEl && activeVidEl.readyState >= 2) {
        const vw = activeVidEl.videoWidth || S.w, vh = activeVidEl.videoHeight || S.h;
        const scale = Math.max(S.w / vw, S.h / vh);
        const dw = vw * scale, dh = vh * scale;
        activeClip._bw = Math.min(S.w, dw) * totalZ;
        activeClip._bh = Math.min(S.h, dh) * totalZ;
        ctx.drawImage(activeVidEl, (S.w - dw) / 2, (S.h - dh) / 2, dw, dh);
      } else if (!activeClip && S.mode === 'video') {
        // Real black gap between clips (overlays, text & audio still play cleanly!)
        ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, S.w, S.h);
      } else if (S.mode === 'empty') {
        ctx.fillStyle = '#09090b'; ctx.fillRect(0, 0, S.w, S.h);
        ctx.fillStyle = 'rgba(232,201,126,0.55)';
        ctx.font = `700 ${Math.round(S.w * 0.024)}px JetBrains Mono, monospace`;
        ctx.textAlign = 'center';
        ctx.fillText('DROP VIDEO / AUDIO / IMAGE TO BEGIN', S.w / 2, S.h / 2);
        ctx.textAlign = 'left';
      } else {
        const g = ctx.createRadialGradient(S.w * 0.5, S.h * 0.42, 40, S.w * 0.5, S.h * 0.5, Math.max(S.w, S.h) * 0.72);
        g.addColorStop(0, '#1c1812'); g.addColorStop(0.55, '#0b0b0e'); g.addColorStop(1, '#050506');
        ctx.fillStyle = g; ctx.fillRect(0, 0, S.w, S.h);
        ctx.strokeStyle = 'rgba(232,201,126,0.22)'; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(S.w / 2, S.h * 0.42, S.w * 0.24, S.h * 0.14, Math.sin(t * 0.7) * 0.25, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(247,249,250,0.06)';
        ctx.font = `800 ${Math.round(S.w * 0.09)}px Inter, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('MIACUT', S.w / 2, S.h * 0.45);
        ctx.textAlign = 'left';
      }
      ctx.restore();
    };
    ctx.restore();
    if (!S.v1OnTop) drawBaseV1();

    if (transAlpha > 0) {
      if (activeTr === 'flash') { ctx.fillStyle = `rgba(255,255,255,${(transAlpha * 0.9).toFixed(2)})`; ctx.fillRect(0, 0, S.w, S.h); }
      else if (activeTr === 'flash_gold') { ctx.fillStyle = `rgba(232,201,126,${(transAlpha * 0.78).toFixed(2)})`; ctx.fillRect(0, 0, S.w, S.h); }
      else if (activeTr === 'dip_black') { ctx.fillStyle = `rgba(0,0,0,${(transAlpha * 0.96).toFixed(2)})`; ctx.fillRect(0, 0, S.w, S.h); }
      else if (activeTr === 'light_leak') {
        const lg = ctx.createLinearGradient(0, 0, S.w, S.h);
        lg.addColorStop(0, `rgba(232,201,126,${(transAlpha * 0.85).toFixed(2)})`);
        lg.addColorStop(0.5, `rgba(224,72,86,${(transAlpha * 0.65).toFixed(2)})`);
        lg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = lg; ctx.fillRect(0, 0, S.w, S.h);
      } else if (activeTr === 'wipe_h') {
        ctx.fillStyle = '#09090a'; ctx.fillRect(0, 0, S.w * transAlpha, S.h);
      } else if (activeTr === 'curtain') {
        ctx.fillStyle = '#09090a';
        ctx.fillRect(0, 0, (S.w / 2) * transAlpha, S.h);
        ctx.fillRect(S.w - (S.w / 2) * transAlpha, 0, (S.w / 2) * transAlpha, S.h);
      }
    }

    // 10 Stackable Real-Time Video FX Overlays
    if (S.vfx.scanlines) {
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      for (let y = 0; y < S.h; y += 5) ctx.fillRect(0, y, S.w, 2);
    }
    if (S.vfx.rgbSplit) {
      ctx.save(); ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = 'rgba(224,72,86,0.12)'; ctx.fillRect(-6, 0, S.w, S.h);
      ctx.fillStyle = 'rgba(56,189,248,0.12)'; ctx.fillRect(6, 0, S.w, S.h);
      ctx.restore();
    }
    if (S.vfx.grain) {
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      for (let i = 0; i < 160; i++) ctx.fillRect(Math.random() * S.w, Math.random() * S.h, 2, 2);
    }
    if (S.vfx.letterbox) {
      const barH = Math.round(S.h * 0.11);
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, S.w, barH); ctx.fillRect(0, S.h - barH, S.w, barH);
    }
    if (S.vfx.halo) {
      ctx.strokeStyle = 'rgba(232,201,126,0.55)'; ctx.lineWidth = 10; ctx.strokeRect(10, 10, S.w - 20, S.h - 20);
    }
    if (S.vfx.vcr) {
      ctx.save(); ctx.font = `700 ${Math.round(S.w * 0.02)}px JetBrains Mono, monospace`;
      ctx.fillStyle = '#e04856'; ctx.fillText('● REC  ' + fmtTc(t), 28, S.h - 32);
      ctx.restore();
    }

    if (S.chroma && S.mode === 'video') {
      const imgData = ctx.getImageData(0, 0, S.w, S.h);
      const d = imgData.data, sens = S.chromaSens;
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i], g = d[i + 1], b = d[i + 2];
        if (g > 90 && g - r > sens && g - b > sens) { d[i] = 10; d[i + 1] = 10; d[i + 2] = 14; }
      }
      ctx.putImageData(imgData, 0, 0);
    }

    if (S.pipCutout) {
      const cp = S.elPos.cutout;
      const ph = S.h * 0.42 * (cp.scale || 1);
      const pw = ph * (S.pipCutout.width / Math.max(1, S.pipCutout.height));
      ctx.drawImage(S.pipCutout, cp.x * S.w - pw / 2, cp.y * S.h - ph / 2, pw, ph);
    }

    if (S.vig > 0) {
      const vg = ctx.createRadialGradient(S.w / 2, S.h / 2, S.w * 0.25, S.w / 2, S.h / 2, S.w * 0.72);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${S.vig / 100})`);
      ctx.fillStyle = vg; ctx.fillRect(0, 0, S.w, S.h);
    }

    if (S.topText.trim()) {
      const hp = S.elPos.hook, sc = hp.scale || 1;
      const pad = 14 * sc, fs = Math.round(S.w * 0.028 * sc);
      const hx = hp.x * S.w, hy = hp.y * S.h;
      ctx.save(); ctx.font = `800 ${fs}px Inter, sans-serif`;
      const tw = ctx.measureText(S.topText).width;
      ctx.fillStyle = 'rgba(232,201,126,0.95)';
      ctx.beginPath(); ctx.roundRect(hx - tw / 2 - pad * 1.4, hy - (fs + pad * 1.3) / 2, tw + pad * 2.8, fs + pad * 1.3, 10); ctx.fill();
      ctx.fillStyle = '#090909'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(S.topText, hx, hy);
      ctx.restore();
    }

    if (S.handle.trim()) {
      ctx.save(); ctx.font = `600 ${Math.round(S.w * 0.018)}px JetBrains Mono, monospace`;
      ctx.fillStyle = 'rgba(247,249,250,0.68)'; ctx.fillText(S.handle, 24, 38); ctx.restore();
    }

    drawAudioBars(t);
    if (!S.t1Hidden && !S.t1OnTop) drawKineticCaption(t);

    // Render Extra Dynamic Multi-Layers (V2+ Video/Image PiP & T2+ Independent Text Layers with Keyframes & Eye Toggle!)
    S.layers.forEach(l => {
      if (l.hidden || l.type === 'fx' || l.type === 'audio' || t < l.start || t > l.end) return;
      const ev = evalLayerAt(l, t);
      l._rx = ev.x; l._ry = ev.y; l._rrot = ev.rot;
      ctx.save();
      ctx.globalAlpha = ev.alpha;
      if (l.blend && l.blend !== 'source-over') ctx.globalCompositeOperation = l.blend;
      const cx = ev.x * S.w, cy = ev.y * S.h;
      ctx.translate(cx, cy);
      if (ev.rot) ctx.rotate((ev.rot * Math.PI) / 180);
      if (l.flipH) ctx.scale(-1, 1);
      if (l.type === 'video' && l.mediaEl) {
        const sc = ev.scale;
        const lh = S.h * 0.38 * sc;
        const nw = l.isImg ? (l.mediaEl.naturalWidth || 320) : (l.mediaEl.videoWidth || 320);
        const nh = l.isImg ? (l.mediaEl.naturalHeight || 180) : (l.mediaEl.videoHeight || 180);
        const lw = lh * (nw / Math.max(1, nh));
        l._bw = lw; l._bh = lh;
        ctx.save();
        ctx.beginPath(); ctx.roundRect(-lw / 2, -lh / 2, lw, lh, 12); ctx.clip();
        if (l.isImg || l.mediaEl.readyState >= 2) ctx.drawImage(l.mediaEl, -lw / 2, -lh / 2, lw, lh);
        ctx.restore();
        ctx.strokeStyle = 'rgba(232,201,126,0.55)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(-lw / 2, -lh / 2, lw, lh, 12); ctx.stroke();
      } else if (l.type === 'text' && l.text) {
        const fs = Math.round(S.w * 0.036 * ev.scale);
        ctx.font = `800 ${fs}px Inter, system-ui, sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const lines = String(l.text).split(/\r?\n/);
        const lh = fs * 1.24;
        const maxW = Math.max(120, ...lines.map(ln => ctx.measureText(ln).width)) + 32;
        l._bw = maxW;
        l._bh = Math.max(fs * 1.4, lines.length * lh + 12);
        ctx.lineWidth = Math.max(3, fs * 0.12); ctx.strokeStyle = '#000'; ctx.lineJoin = 'round';
        ctx.fillStyle = l.color || '#ffffff';
        const y0 = -((lines.length - 1) * lh) / 2;
        lines.forEach((ln, li) => {
          ctx.strokeText(ln, 0, y0 + li * lh);
          ctx.fillText(ln, 0, y0 + li * lh);
        });
      }
      ctx.restore();
    });

    if (S.v1OnTop) drawBaseV1();
    if (!S.t1Hidden && S.t1OnTop) drawKineticCaption(t);

    // TIMELINE FX ADJUSTMENT LAYERS (60fps GPU-safe via offscreen buffer — zero getImageData freeze!)
    const fxOff = drawFrame._fxOff || (drawFrame._fxOff = document.createElement('canvas'));
    S.layers.forEach(l => {
      if (l.type !== 'fx' || l.hidden || t < l.start || t > l.end) return;
      const p = Math.max(0, Math.min(1, (t - l.start) / Math.max(0.05, l.end - l.start)));
      const fx = l.fxId;
      ctx.save();
      try {
        if (fx === 'dip_from_black') {
          ctx.fillStyle = `rgba(0,0,0,${(1 - p).toFixed(3)})`; ctx.fillRect(0, 0, S.w, S.h);
        } else if (fx === 'dip_to_black') {
          ctx.fillStyle = `rgba(0,0,0,${p.toFixed(3)})`; ctx.fillRect(0, 0, S.w, S.h);
        } else if (fx === 'flash_w') {
          ctx.fillStyle = `rgba(255,255,255,${Math.sin(Math.PI * p).toFixed(3)})`; ctx.fillRect(0, 0, S.w, S.h);
        } else if (fx === 'shake') {
          if (fxOff.width !== S.w || fxOff.height !== S.h) { fxOff.width = S.w; fxOff.height = S.h; }
          fxOff.getContext('2d').drawImage(canvas, 0, 0);
          const sx = Math.sin(t * 38) * 14, sy = Math.cos(t * 31) * 11;
          ctx.fillStyle = '#000'; ctx.fillRect(0, 0, S.w, S.h);
          ctx.translate(S.w / 2 + sx, S.h / 2 + sy); ctx.scale(1.05, 1.05);
          ctx.drawImage(fxOff, -S.w / 2, -S.h / 2);
        } else if (fx === 'blur') {
          if (fxOff.width !== S.w || fxOff.height !== S.h) { fxOff.width = S.w; fxOff.height = S.h; }
          fxOff.getContext('2d').drawImage(canvas, 0, 0);
          ctx.filter = 'blur(8px)'; ctx.drawImage(fxOff, 0, 0); ctx.filter = 'none';
        } else if (fx === 'rgbSplit') {
          ctx.globalCompositeOperation = 'screen';
          ctx.fillStyle = 'rgba(224,72,86,0.18)'; ctx.fillRect(-8, 0, S.w, S.h);
          ctx.fillStyle = 'rgba(56,189,248,0.18)'; ctx.fillRect(8, 0, S.w, S.h);
        } else if (fx === 'scanlines') {
          ctx.fillStyle = 'rgba(0,0,0,0.32)';
          for (let y = 0; y < S.h; y += 5) ctx.fillRect(0, y, S.w, 2);
        } else if (fx === 'grain') {
          ctx.fillStyle = 'rgba(255,255,255,0.09)';
          for (let i = 0; i < 200; i++) ctx.fillRect(Math.random() * S.w, Math.random() * S.h, 2, 2);
        } else if (fx === 'glow') {
          ctx.globalCompositeOperation = 'screen';
          ctx.fillStyle = 'rgba(232,201,126,0.16)'; ctx.fillRect(0, 0, S.w, S.h);
        } else if (fx === 'letterbox') {
          const barH = Math.round(S.h * 0.11);
          ctx.fillStyle = '#000'; ctx.fillRect(0, 0, S.w, barH); ctx.fillRect(0, S.h - barH, S.w, barH);
        } else if (fx === 'invert') {
          ctx.globalCompositeOperation = 'difference';
          ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, S.w, S.h);
        }
      } catch (e) {}
      ctx.restore();
    });

    // Draggable Funny Stickers & Meme Callouts
    if (S.stickers.length) {
      S.stickers.forEach(st => {
        const sx = st.x * S.w, sy = st.y * S.h;
        const pop = 1 + Math.sin(t * 6) * 0.04;
        const fs = Math.round(S.w * 0.032 * (st.scale || 1));
        ctx.save();
        ctx.translate(sx, sy); ctx.scale(pop, pop);
        ctx.font = `900 ${fs}px Inter, system-ui, sans-serif`;
        const tw = ctx.measureText(st.text).width;
        const padX = fs * 0.45, padY = fs * 0.28;
        ctx.fillStyle = st.bg || 'rgba(9,9,9,0.88)';
        ctx.strokeStyle = st.color || '#e8c97e';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(-tw / 2 - padX, -fs / 2 - padY, tw + padX * 2, fs + padY * 2, 14);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = st.color || '#ffffff';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(st.text, 0, 1);
        ctx.restore();
      });
    }

    // CapCut / Canva Pro Selection Box: 4 Big Corner Resize Circles + Big Rotate Knob (↻) + Center Snap Guides!
    if (S.canvasSel && !S.exporting) {
      const target = getCanvasTargetObj(S.canvasSel);
      if (target && !target.hidden) {
        const bx = (target._rx !== undefined ? target._rx : target.x) * S.w;
        const by = (target._ry !== undefined ? target._ry : target.y) * S.h;
        const trot = target._rrot !== undefined ? target._rrot : (target.rot || 0);
        const bw = target._bw || ((S.canvasSel.kind === 'wave' ? S.w * 0.46 : (S.canvasSel.kind === 'cap' ? S.w * 0.62 : S.w * 0.30)) * (target.scale || 1));
        const bh = target._bh || ((S.canvasSel.kind === 'cutout' ? S.h * 0.42 : 96) * (target.scale || 1));

        // Center-screen magnetic snap crosshairs while dragging
        if (cDrag && cDrag.mode === 'move') {
          ctx.save();
          ctx.strokeStyle = 'rgba(232,201,126,0.65)'; ctx.lineWidth = 1.5; ctx.setLineDash([6, 6]);
          if (Math.abs(target.x - 0.5) < 0.005) { ctx.beginPath(); ctx.moveTo(S.w / 2, 0); ctx.lineTo(S.w / 2, S.h); ctx.stroke(); }
          if (Math.abs(target.y - 0.5) < 0.005) { ctx.beginPath(); ctx.moveTo(0, S.h / 2); ctx.lineTo(S.w, S.h / 2); ctx.stroke(); }
          ctx.restore();
        }

        ctx.save();
        ctx.translate(bx, by);
        if (trot) ctx.rotate((trot * Math.PI) / 180);
        ctx.strokeStyle = '#e8c97e'; ctx.lineWidth = 2.5; ctx.setLineDash([8, 6]);
        ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
        ctx.setLineDash([]);

        // 4 Big Corner Resize Handles (Canva / CapCut style — easy to grab!)
        const corners = [[-bw / 2, -bh / 2], [bw / 2, -bh / 2], [-bw / 2, bh / 2], [bw / 2, bh / 2]];
        corners.forEach(([cxp, cyp]) => {
          ctx.beginPath(); ctx.arc(cxp, cyp, 11, 0, Math.PI * 2);
          ctx.fillStyle = '#ffffff'; ctx.fill();
          ctx.lineWidth = 3; ctx.strokeStyle = '#e8c97e'; ctx.stroke();
        });

        // Big Rotate Knob (↻) — auto-clamps inside top edge if image fills canvas!
        const knobY = (by - bh / 2 - 42 < 24) ? (-bh / 2 + 28) : (-bh / 2 - 42);
        if (knobY < -bh / 2) {
          ctx.beginPath(); ctx.moveTo(0, -bh / 2); ctx.lineTo(0, knobY + 15); ctx.strokeStyle = '#e8c97e'; ctx.lineWidth = 2.5; ctx.stroke();
        }
        ctx.beginPath(); ctx.arc(0, knobY, 16, 0, Math.PI * 2); ctx.fillStyle = '#e8c97e'; ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = '#090909'; ctx.stroke();
        ctx.fillStyle = '#090909'; ctx.font = '900 18px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('↻', 0, knobY + 1);

        // Live degree readout while rotating
        if (cDrag && cDrag.mode === 'rotate') {
          const degTxt = `${Math.round(trot)}°`;
          ctx.fillStyle = 'rgba(9,9,9,0.88)';
          ctx.beginPath(); ctx.roundRect(22, knobY - 13, 52, 26, 8); ctx.fill();
          ctx.fillStyle = '#e8c97e'; ctx.font = '700 14px JetBrains Mono, monospace';
          ctx.fillText(degTxt, 48, knobY + 1);
        }
        ctx.restore();
      }
    }

    if (S.progBar) {
      const span = Math.max(0.1, getProjectEnd());
      const p = Math.max(0, Math.min(1, t / span));
      ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(0, S.h - 8, S.w, 8);
      ctx.fillStyle = S.capAccent; ctx.fillRect(0, S.h - 8, S.w * p, 8);
    }
  }

  function pauseAllMedia(exceptEl, exceptA1) {
    if (S.videoEl && S.videoEl !== exceptEl && typeof S.videoEl.pause === 'function') try { S.videoEl.pause(); } catch (e) {}
    if (S.musicEl && S.musicEl !== exceptEl && typeof S.musicEl.pause === 'function') try { S.musicEl.pause(); } catch (e) {}
    S.mediaBin.forEach(m => {
      if (m.el && m.el !== exceptEl && typeof m.el.pause === 'function') try { m.el.pause(); } catch (e) {}
      if (m._aEl && m._aEl !== exceptA1 && typeof m._aEl.pause === 'function') try { m._aEl.pause(); } catch (e) {}
    });
    S.layers.forEach(l => {
      if (l.mediaEl && l.mediaEl !== exceptEl && typeof l.mediaEl.pause === 'function') try { l.mediaEl.pause(); } catch (e) {}
    });
  }

  function syncA1AudioAt(t, shouldPlay) {
    if (S.vidBus) {
      S.vidBus.gain.value = S.muted ? 0 : (parseFloat(document.getElementById('volVid')?.value || 100) / 100);
    }
    if (S.audioLinked) {
      // Picture & dialogue linked: mute all dedicated _aEl elements, gate active V1 video's GainNode!
      S.mediaBin.forEach(m => { if (m._aEl && !m._aEl.paused) try { m._aEl.pause(); } catch (e) {} });
      const curClip = clipAt(t);
      const curVid = curClip ? getClipVideoEl(curClip) : null;
      S.mediaBin.forEach(m => {
        if (m.el && m.el._gain) {
          m.el._gain.gain.value = (!S.muted && m.el === curVid && curClip) ? envelopeAt(curClip, t) : 0;
        }
      });
      return null;
    }
    // Unlinked A1 mode: V1 videos play picture silently; dedicated m._aEl plays independent A1 audio blocks!
    S.mediaBin.forEach(m => { if (m.el && m.el._gain) m.el._gain.gain.value = 0; });
    const ac = S.audioClips.find(a => t >= a.start && t < a.end);
    const am = ac ? (getMediaById(ac.mediaId) || S.mediaBin.find(x => !x.offline && (x.kind === 'video' || x.kind === 'audio'))) : null;
    const aEl = am ? ensureA1AudioEl(am) : null;
    S.mediaBin.forEach(m => { if (m._aEl && m._aEl !== aEl && !m._aEl.paused) try { m._aEl.pause(); } catch (e) {} });
    if (aEl && ac) {
      const asp = (ac.speed || 1) * (S.speed || 1);
      const awant = Math.max(0, (t - ac.start) * asp + (ac.srcOffset || 0));
      if (Math.abs((aEl.playbackRate || 1) - asp) > 0.01) aEl.playbackRate = asp;
      if (aEl._gain) aEl._gain.gain.value = S.muted ? 0 : envelopeAt(ac, t);
      if (shouldPlay) {
        if (aEl.paused) {
          try { if (Math.abs((aEl.currentTime || 0) - awant) > 0.08) aEl.currentTime = awant; } catch (e) {}
          if (!aEl._playPending) {
            aEl._playPending = true;
            aEl.play().then(() => { aEl._playPending = false; }).catch(() => { aEl._playPending = false; });
          }
        } else if (!aEl.seeking && !aEl._playPending && Math.abs(aEl.currentTime - awant) > 0.40 && (performance.now() - (aEl._lastSync || 0) > 1200)) {
          aEl._lastSync = performance.now();
          try { aEl.currentTime = awant; } catch (e) {}
        }
      } else {
        try { if (Math.abs((aEl.currentTime || 0) - awant) > 0.02) aEl.currentTime = awant; } catch (e) {}
      }
    }
    return aEl;
  }

  function startMediaPlay(el) {
    if (!el || typeof el.play !== 'function') return;
    el._playPending = true;
    const p = el.play();
    if (p && typeof p.then === 'function') {
      p.then(() => { el._playPending = false; }).catch(() => { el._playPending = false; });
    } else {
      el._playPending = false;
    }
  }

  function getAudioOutLatency() {
    if (S.exporting || !S.audioCtx || S.audioCtx.state !== 'running') return 0;
    return Math.min(0.16, Math.max(0, (S.audioCtx.outputLatency || 0) + (S.audioCtx.baseLatency || 0)));
  }

  function seekTo(t, opts) {
    const isPlayStart = !!(opts && opts.playStart);
    const seekTol = isPlayStart ? 0.085 : 0.02;
    S.curTime = Math.max(0, Math.min(getTimelineSpan(), t));
    const activeClip = S.clips.find(c => S.curTime >= c.start && S.curTime < c.end) || (!S.playing ? clipAt(S.curTime) : null);
    S._activeClipId = activeClip ? activeClip.id : null;
    const activeVid = activeClip ? getClipVideoEl(activeClip) : null;
    const activeA1 = !S.audioLinked ? syncA1AudioAt(S.curTime, S.playing && !S._resumingAudio) : null;
    pauseAllMedia(activeVid, activeA1);
    if (S.audioLinked) syncA1AudioAt(S.curTime, S.playing && !S._resumingAudio);

    if (activeVid && activeClip) {
      const sp = (activeClip.speed || 1) * (S.speed || 1);
      const localT = Math.max(0, (S.curTime - activeClip.start) * sp + (activeClip.srcOffset || 0));
      try { if (Math.abs((activeVid.currentTime || 0) - localT) > seekTol) activeVid.currentTime = localT; } catch (e) {}
      if (S.playing && !S._resumingAudio) { activeVid.playbackRate = sp; startMediaPlay(activeVid); }
    }
    if (S.musicEl) {
      const mWant = Math.max(0, S.curTime - S.trimIn);
      try { if (Math.abs((S.musicEl.currentTime || 0) - mWant) > seekTol) S.musicEl.currentTime = mWant; } catch (e) {}
      if (S.playing && !S._resumingAudio) startMediaPlay(S.musicEl);
    }
    S.layers.forEach(l => {
      if ((l.type === 'video' && !l.isImg) || l.type === 'audio') {
        if (l.mediaEl && typeof l.mediaEl.pause === 'function') {
          const lt = S.curTime - l.start;
          if (!l.hidden && lt >= 0 && S.curTime < l.end) {
            const lsp = (l.speed || 1) * (S.speed || 1);
            const lWant = Math.max(0, lt * lsp + (l.srcOffset || 0));
            try { if (Math.abs((l.mediaEl.currentTime || 0) - lWant) > seekTol) l.mediaEl.currentTime = lWant; } catch (e) {}
            if (l.type === 'audio') {
              const env = envelopeAt(l, S.curTime);
              if (l.mediaEl._gain) l.mediaEl._gain.gain.value = env;
              else try { l.mediaEl.volume = Math.max(0, Math.min(1, env)); } catch (e) {}
            }
            if (S.playing && !S._resumingAudio) { l.mediaEl.playbackRate = lsp; startMediaPlay(l.mediaEl); }
          } else {
            try { l.mediaEl.pause(); } catch (e) {}
          }
        }
      }
    });
    updateTimeUI();
    drawFrame(S.curTime);
  }

  function togglePlay(force) {
    S.playing = typeof force === 'boolean' ? force : !S.playing;
    const token = (S._playToken = (S._playToken || 0) + 1);
    document.getElementById('btnPlay').textContent = S.playing ? '⏸ Pause' : '▶ Play';
    if (S.playing) {
      const resumeP = ensureAudio();
      S.mediaBin.forEach(m => { if (m.kind === 'video' && !m.offline && m.el) ensurePlayEl(m); });
      const projEnd = getProjectEnd();
      if (S.curTime >= projEnd - 0.05) S.curTime = 0;
      // Wait for AudioContext hardware device wake BEFORE starting video clock so 0.00s of audio is ever swallowed!
      if (S.audioCtx && S.audioCtx.state !== 'running') {
        S._resumingAudio = true;
        resumeP.finally(() => {
          S._resumingAudio = false;
          if (!S.playing || S._playToken !== token) return;
          S.lastRaf = performance.now();
          seekTo(S.curTime, { playStart: true });
        });
        return;
      }
      S._resumingAudio = false;
      S.lastRaf = performance.now();
      seekTo(S.curTime, { playStart: true });
    } else {
      S._resumingAudio = false;
      S._activeClipId = null;
      pauseAllMedia(null, null);
    }
  }

  function loop(now) {
    const dt = Math.min(0.1, Math.max(0, (now - S.lastRaf) / 1000));
    S.lastRaf = now;
    if (S.playing) {
      if (S._resumingAudio) {
        requestAnimationFrame(loop);
        return;
      }
      const projEnd = getProjectEnd();
      let curClip = S.clips.find(c => S.curTime >= c.start && S.curTime < c.end);
      let curVid = curClip ? getClipVideoEl(curClip) : null;

      // Pause any inactive V1 bin video elements immediately & pre-cue upcoming V1 clip for 0ms cuts
      const curClipIdx = curClip ? S.clips.indexOf(curClip) : -1;
      const nextClip = (curClipIdx >= 0 && S.clips[curClipIdx + 1]) ? S.clips[curClipIdx + 1] : null;
      const nextVid = (nextClip && curClip && (curClip.end - S.curTime) < 0.9) ? getClipVideoEl(nextClip) : null;
      if (nextVid && nextVid !== curVid && nextVid.paused && !nextVid.seeking) {
        const nWant = Math.max(0, nextClip.srcOffset || 0);
        if (Math.abs((nextVid.currentTime || 0) - nWant) > 0.08) {
          try { nextVid.currentTime = nWant; } catch (e) {}
        }
      }
      S.mediaBin.forEach(m => {
        if (m.kind === 'video' && m.el && m.el !== curVid && !m.el.paused) {
          try { m.el.pause(); } catch (e) {}
        }
      });
      if (S.videoEl && S.videoEl !== curVid && !S.videoEl.paused) {
        try { S.videoEl.pause(); } catch (e) {}
      }

      if (S.mode === 'video' && curVid && curClip && S.audioLinked) {
        // HARDWARE AUDIO-MASTER CLOCK (Zero Seek-Thrashing on Long-GOP H.264 + Output Latency Compensation)
        const sp = (curClip.speed || 1) * (S.speed || 1);
        const want = Math.max(0, (S.curTime - curClip.start) * sp + (curClip.srcOffset || 0));
        const enteredNewClip = S._activeClipId !== curClip.id;
        S._activeClipId = curClip.id;
        if (Math.abs((curVid.playbackRate || 1) - sp) > 0.01) curVid.playbackRate = sp;

        if (enteredNewClip) {
          try { if (Math.abs((curVid.currentTime || 0) - want) > 0.07) curVid.currentTime = want; } catch (e) {}
          if (curVid.paused) startMediaPlay(curVid);
        } else if (curVid.paused && !curVid.ended) {
          if (!curVid.seeking && Math.abs((curVid.currentTime || 0) - want) > 0.085) {
            try { curVid.currentTime = want; } catch (e) {}
          }
          if (!curVid._playPending) startMediaPlay(curVid);
        }

        if (curVid.seeking || curVid._playPending || curVid.readyState < 2) {
          // Hold playhead steady while H.264/AAC decoder finishes GOP seek/spin-up -> prevents seek-thrash mute loop!
        } else if (!curVid.ended) {
          const rawVidT = curClip.start + ((curVid.currentTime || 0) - (curClip.srcOffset || 0)) / sp;
          const nearMediaEnd = curVid.duration && isFinite(curVid.duration) && curVid.currentTime >= curVid.duration - 0.03;
          if (rawVidT >= curClip.end - 0.025 || nearMediaEnd) {
            S.curTime += dt * (S.speed || 1);
          } else {
            const syncedT = Math.max(curClip.start, rawVidT - getAudioOutLatency());
            if (syncedT >= S.curTime - 0.03) {
              S.curTime = Math.min(curClip.end, syncedT);
            }
          }
        } else {
          S.curTime += dt * (S.speed || 1);
        }
      } else {
        S._activeClipId = curClip ? curClip.id : null;
        // Unlinked A1 mode, black gap between V1 clips, or image/demo timeline
        let clockHeld = false;
        let clockDrivenByA1 = false;
        if (!S.audioLinked) {
          const ac = S.audioClips.find(a => S.curTime >= a.start && S.curTime < a.end);
          const am = ac ? (getMediaById(ac.mediaId) || S.mediaBin.find(x => !x.offline && (x.kind === 'video' || x.kind === 'audio'))) : null;
          const aEl = am ? ensureA1AudioEl(am) : null;
          if (ac && aEl) {
            if (aEl.seeking || aEl._playPending) {
              clockHeld = true;
            } else if (!aEl.paused && !aEl.ended && aEl.readyState >= 2) {
              const asp = (ac.speed || 1) * (S.speed || 1);
              const rawAudT = ac.start + ((aEl.currentTime || 0) - (ac.srcOffset || 0)) / asp;
              if (rawAudT < ac.end - 0.025) {
                const syncedA = Math.max(ac.start, rawAudT - getAudioOutLatency());
                if (syncedA >= S.curTime - 0.03) S.curTime = Math.min(ac.end, syncedA);
                clockDrivenByA1 = true;
              }
            }
          }
        }
        if (!clockHeld && !clockDrivenByA1) {
          S.curTime += dt * (S.speed || 1);
        }
        // Drive silent V1 picture when audio is unlinked (cooldown-protected against GOP seek-thrashing)
        curClip = S.clips.find(c => S.curTime >= c.start && S.curTime < c.end);
        curVid = curClip ? getClipVideoEl(curClip) : null;
        if (S.mode === 'video' && curVid && curClip) {
          const sp = (curClip.speed || 1) * (S.speed || 1);
          const want = Math.max(0, (S.curTime - curClip.start) * sp + (curClip.srcOffset || 0));
          if (Math.abs((curVid.playbackRate || 1) - sp) > 0.01) curVid.playbackRate = sp;
          if (curVid.paused && !curVid.ended) {
            try { if (Math.abs((curVid.currentTime || 0) - want) > 0.085) curVid.currentTime = want; } catch (e) {}
            if (!curVid._playPending) startMediaPlay(curVid);
          } else if (!curVid.seeking && !curVid._playPending && Math.abs(curVid.currentTime - want) > 0.42 && (now - (curVid._lastSync || 0) > 1200)) {
            curVid._lastSync = now;
            try { curVid.currentTime = want; } catch (e) {}
          }
        }
      }

      // Sync A1 Audio (Linked V1 envelope OR Unlinked independent A1 audio blocks!)
      syncA1AudioAt(S.curTime, true);

      // Keep V2+ / A2+ layers continuously in sync (cooldown-protected against long-GOP seek-thrashing!)
      S.layers.forEach(l => {
        if (((l.type === 'video' && !l.isImg) || l.type === 'audio') && l.mediaEl && typeof l.mediaEl.pause === 'function') {
          const lt = S.curTime - l.start;
          if (!l.hidden && lt >= 0 && S.curTime < l.end) {
            const lsp = (l.speed || 1) * (S.speed || 1);
            const lwant = Math.max(0, lt * lsp + (l.srcOffset || 0));
            if (Math.abs((l.mediaEl.playbackRate || 1) - lsp) > 0.01) l.mediaEl.playbackRate = lsp;
            if (l.mediaEl.paused && !l.mediaEl.ended) {
              try { if (Math.abs((l.mediaEl.currentTime || 0) - lwant) > 0.085) l.mediaEl.currentTime = lwant; } catch (e) {}
              if (!l.mediaEl._playPending) startMediaPlay(l.mediaEl);
            } else if (!l.mediaEl.seeking && !l.mediaEl._playPending && Math.abs(l.mediaEl.currentTime - lwant) > 0.42 && (now - (l.mediaEl._lastSync || 0) > 1200)) {
              l.mediaEl._lastSync = now;
              try { l.mediaEl.currentTime = lwant; } catch (e) {}
            }
            if (l.type === 'audio') {
              const env = envelopeAt(l, S.curTime);
              if (l.mediaEl._gain) l.mediaEl._gain.gain.value = env;
              else try { l.mediaEl.volume = Math.max(0, Math.min(1, env)); } catch (e) {}
            }
          } else if (!l.mediaEl.paused) {
            try { l.mediaEl.pause(); } catch (e) {}
          }
        }
      });

      if (S.exporting) {
        const pct = Math.max(0, Math.min(100, Math.round((S.curTime / Math.max(0.1, projEnd)) * 100)));
        const ep = document.getElementById('expPct'), ef = document.getElementById('expFill'), es = document.getElementById('expSub');
        if (ep) ep.textContent = pct + '%';
        if (ef) ef.style.width = pct + '%';
        if (es && !document.hidden) es.textContent = `Rendering ${fmtTc(S.curTime)} / ${fmtTc(projEnd)} · Editor locked`;
      }

      if (S.curTime >= projEnd) {
        if (S.exporting) {
          finishExport();
        } else {
          S.curTime = projEnd;
          togglePlay(false);
          updateTimeUI();
          try { drawFrame(S.curTime); } catch (e) {}
        }
        requestAnimationFrame(loop);
        return;
      }
      if (S.analyser && S.waveState === 'live' && S.wavePeaks) {
        S.analyser.getByteFrequencyData(S.freqData);
        const avg = S.freqData.reduce((a, b) => a + b, 0) / (S.freqData.length * 255);
        const bi = Math.min(S.wavePeaks.length - 1, Math.floor((S.curTime / Math.max(0.1, S.duration)) * S.wavePeaks.length));
        if (avg > S.wavePeaks[bi]) { S.wavePeaks[bi] = avg; drawTimelineWave(); }
      }
      updateTimeUI();
      try { drawFrame(S.curTime); } catch (e) {}
    }
    requestAnimationFrame(loop);
  }

  /* ============================================================================
     PROJECT MEDIA BIN (Multi-Video, Multi-Audio, Multi-Image — Zero Overwrite!)
  ============================================================================ */
  function renderMediaBin() {
    const box = document.getElementById('mediaBin');
    if (!box) return;
    if (!S.mediaBin.length) {
      box.innerHTML = '<div style="font-size:11px;color:var(--muted);text-align:center;padding:6px;">Project Bin empty — import multiple videos, audio &amp; images above.</div>';
      return;
    }
    box.innerHTML = '';
    S.mediaBin.forEach((m, idx) => {
      const icon = m.kind === 'video' ? '🎬' : (m.kind === 'audio' ? '🎵' : '🖼️');
      const durTxt = m.offline ? '⚠ OFFLINE · drop file to relink' : (m.duration ? `${m.duration.toFixed(1)}s` : m.kind.toUpperCase());
      const row = document.createElement('div');
      row.className = 'mc-bin-item';
      row.draggable = !m.offline;
      row.title = m.offline
        ? `Offline placeholder — drop "${m.name}" into Media Bin to relink automatically`
        : 'Drag straight onto Timeline (V1 or Overlay) — or click + V1 / + Layer';
      row.addEventListener('dragstart', ev => {
        if (m.offline) { ev.preventDefault(); return; }
        ev.dataTransfer.setData('text/miacut-bin', String(m.id));
        document.getElementById('tlInfo').textContent = `Drop "${m.name}" onto Timeline to place at cursor!`;
      });
      const thumbHtml = m.thumb
        ? `<img src="${m.thumb}" alt="" style="width:36px;height:26px;object-fit:cover;border-radius:4px;border:1px solid rgba(255,255,255,.15);flex-shrink:0;${m.offline ? 'opacity:.4;' : ''}" />`
        : `<span style="font-size:16px;">${m.offline ? '⚠️' : icon}</span>`;
      row.innerHTML = `${thumbHtml}<div class="meta"><b title="${esc(m.name)}">${esc(m.name)}</b><span style="${m.offline ? 'color:#fda4af;' : ''}">${durTxt}</span></div><div class="mc-bin-act"></div>`;
      const act = row.querySelector('.mc-bin-act');
      if (!m.offline && m.kind === 'video') {
        const bV1 = document.createElement('button'); bV1.type = 'button'; bV1.textContent = '+ V1'; bV1.title = 'Append video onto main V1 track';
        bV1.onclick = () => appendBinVideoToV1(m);
        act.appendChild(bV1);
      }
      if (!m.offline) {
        const bLay = document.createElement('button'); bLay.type = 'button'; bLay.textContent = '+ Layer'; bLay.title = 'Add as overlay/audio layer at playhead';
        bLay.onclick = () => addBinItemAsLayer(m);
        act.appendChild(bLay);
      }
      const bRm = document.createElement('button'); bRm.type = 'button'; bRm.className = 'rm'; bRm.textContent = '×'; bRm.title = 'Remove from bin & free memory';
      bRm.onclick = () => {
        const inUse = S.clips.some(c => c.mediaId === m.id) || S.layers.some(l => l.mediaId === m.id) || S.audioClips.some(a => a.mediaId === m.id);
        if (inUse && !confirm(`"${m.name}" is used on the timeline. Remove it from the Bin and Timeline?`)) return;
        pushUndo();
        S.clips = S.clips.filter(c => c.mediaId !== m.id);
        S.audioClips = S.audioClips.filter(a => a.mediaId !== m.id);
        for (let i = S.layers.length - 1; i >= 0; i--) {
          if (S.layers[i].mediaId === m.id) {
            if (S.layers[i].mediaEl && !(S.layers[i].type === 'video' && S.layers[i].isImg)) releaseMediaEl(S.layers[i].mediaEl);
            S.layers.splice(i, 1);
          }
        }
        idbDel('media_' + m.id);
        releaseMediaItem(m);
        S.mediaBin.splice(idx, 1);
        if (S.videoEl === m.el || !hasRealClips()) {
          const nextM = S.clips.map(getClipMedia).find(x => x && !x.offline && x.kind === 'video');
          S.videoEl = nextM ? ensurePlayEl(nextM) : null;
        }
        S.mode = baseMode();
        S.selected = null; S.canvasSel = null;
        renderMediaBin(); renderAllTimeline(); syncLayerInspector(); drawFrame(S.curTime);
      };
      act.appendChild(bRm);
      box.appendChild(row);
    });
  }

  async function importFilesToBin(fileList) {
    if (!fileList || !fileList.length) return;
    for (const file of [...fileList]) {
      const item = await registerMediaFile(file);
      if (!item) continue;
      if (item.relinked) {
        S.mode = baseMode();
        const firstReal = S.clips.map(getClipMedia).find(m => m && !m.offline && m.kind === 'video');
        if (firstReal && !S.videoEl) S.videoEl = ensurePlayEl(firstReal);
        document.getElementById('tlInfo').textContent = `🔗 Relinked offline media "${item.name}"!`;
        renderAllTimeline(); seekTo(S.curTime);
        continue;
      }
      if (item.kind === 'video' && !hasRealClips()) {
        // First real video replaces initial demo placeholders cleanly!
        S.clips = [];
        S.cues = S.cues.filter(c => !c.demo);
        S.videoName = item.name;
        S.videoEl = ensurePlayEl(item);
        const dur = Math.max(0.5, item.duration || 5);
        S.duration = dur; S.trimIn = 0; S.trimOut = dur;
        S.clips.push({
          id: S.nextClipId++, label: item.name, start: 0, end: +dur.toFixed(2),
          srcOffset: 0, srcDur: dur, mediaId: item.id, speed: 1, vol: 100, transIn: 'none'
        });
        S.mode = 'video';
        const tIn = document.getElementById('trimIn'), tOut = document.getElementById('trimOut');
        if (tIn && tOut) {
          tIn.max = dur; tIn.value = 0; tOut.max = dur; tOut.value = dur;
          document.getElementById('lblTrimIn').textContent = '0.0s';
          document.getElementById('lblTrimOut').textContent = dur.toFixed(1) + 's';
        }
        document.getElementById('tlInfo').textContent = `🎬 Loaded "${item.name}" onto V1 (${dur.toFixed(1)}s) · Auto-Saved locally!`;
        renderCueEditor(); renderAllTimeline(); seekTo(0);
      } else {
        document.getElementById('tlInfo').textContent = `📁 Added "${item.name}" to Project Bin! Drag onto Timeline or click + V1 / + Layer.`;
      }
    }
  }

  function appendBinVideoToV1(m, atSec) {
    if (!m || m.offline) {
      document.getElementById('tlInfo').textContent = '⚠️ This file is offline — drop the original file into Media Bin to relink.';
      return;
    }
    pushUndo();
    if (!hasRealClips()) {
      S.clips = [];
      S.cues = S.cues.filter(c => !c.demo);
    }
    const dur = Math.max(0.5, m.duration || 5);
    let newStart;
    if (typeof atSec === 'number' && isFinite(atSec)) {
      let cand = Math.max(0, snapTime(atSec));
      const sorted = S.clips.slice().sort((a, b) => a.start - b.start);
      for (const c of sorted) {
        if (cand < c.end - 0.02 && cand + dur > c.start + 0.02) {
          cand = c.end;
        }
      }
      newStart = +cand.toFixed(2);
    } else {
      const prevEnd = S.clips.length ? Math.max(...S.clips.map(c => c.end)) : 0;
      newStart = +prevEnd.toFixed(2);
    }
    const newEnd = +(newStart + dur).toFixed(2);
    const vEl = ensurePlayEl(m);
    S.clips.push({
      id: S.nextClipId++, label: m.name, start: newStart, end: newEnd,
      srcOffset: 0, srcDur: dur, mediaId: m.id, speed: 1, vol: 100, transIn: 'none'
    });
    S.clips.sort((a, b) => a.start - b.start);
    if (!S.audioLinked) {
      S.audioClips.push({
        id: Date.now() + Math.floor(Math.random() * 999), label: m.name,
        start: newStart, end: newEnd, srcOffset: 0, srcDur: dur, mediaId: m.id, speed: 1, vol: 100
      });
      S.audioClips.sort((a, b) => a.start - b.start);
    }
    S.duration = Math.max(S.duration, newEnd);
    S.trimOut = S.duration;
    S.mode = 'video';
    if (!S.videoEl && vEl) S.videoEl = vEl;
    if (!S.videoName || S.videoName === 'Demo Sequence') S.videoName = m.name;
    document.getElementById('tlInfo').textContent = `🎬 Added "${m.name}" to V1 (${fmtTc(newStart)} → ${fmtTc(newEnd)})!`;
    renderCueEditor(); renderAllTimeline(); drawTimelineWave(); drawFrame(S.curTime);
  }

  function deleteLayerAt(idx) {
    const l = S.layers[idx];
    if (!l) return;
    if (l.mediaEl && !(l.type === 'video' && l.isImg)) releaseMediaEl(l.mediaEl);
    const lid = (l.linkId && l.linked) ? l.linkId : null;
    S.layers.splice(idx, 1);
    if (lid) {
      const pi = S.layers.findIndex(x => x.linkId === lid && x.linked);
      if (pi >= 0) {
        const pl = S.layers[pi];
        if (pl.mediaEl && !(pl.type === 'video' && pl.isImg)) releaseMediaEl(pl.mediaEl);
        S.layers.splice(pi, 1);
      }
    }
    S.selected = null; S.canvasSel = null;
    renderAllTimeline(); drawFrame(S.curTime); syncLayerInspector();
  }

  function createVideoWithLinkedAudio(label, url, dur, s, srcOffset, thumb, peaks, mediaId, srcDur, speed) {
    const lid = 'lnk_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    const vClone = document.createElement('video');
    vClone.src = url; vClone.preload = 'auto'; vClone.muted = true; vClone.playsInline = true; vClone.crossOrigin = 'anonymous';
    const endT = +(s + Math.max(0.5, dur)).toFixed(2);
    const realSrcDur = srcDur || dur;
    const sp = speed || 1;
    const vObj = {
      id: S.nextLayerId++, type: 'video', isImg: false, label,
      mediaId: mediaId ?? null, mediaEl: vClone, srcDur: realSrcDur, srcOffset: srcOffset || 0, speed: sp,
      thumb: thumb || null, alpha: 1, start: +s.toFixed(2), end: endT, x: 0.5, y: 0.5, scale: 1, linkId: lid, linked: true
    };
    vClone.addEventListener('loadeddata', () => {
      try { vClone.currentTime = Math.max(0.02, (S.curTime - vObj.start) * (vObj.speed || 1) + (vObj.srcOffset || 0)); } catch (e) {}
      if (!S.playing) drawFrame(S.curTime);
    });
    vClone.addEventListener('seeked', () => { if (!S.playing) drawFrame(S.curTime); });
    vClone.load();
    S.layers.push(vObj);

    // Auto-create linked companion Audio Track (A2+) routed cleanly to S.musBus!
    const aClone = makeLayerAudioEl(url);
    const aObj = {
      id: S.nextLayerId++, type: 'audio', label,
      mediaId: mediaId ?? null, mediaEl: aClone, peaks: peaks || null, srcDur: realSrcDur, srcOffset: srcOffset || 0, speed: sp,
      vol: 100, fadeIn: 0, fadeOut: 0, alpha: 1, start: +s.toFixed(2), end: endT, x: 0.5, y: 0.5, scale: 1, linkId: lid, linked: true
    };
    S.layers.push(aObj);
    return vObj;
  }

  function addBinItemAsLayer(m) {
    if (!m || m.offline) return;
    pushUndo();
    const s = Math.max(0, S.curTime);
    const dur = m.duration || 4;
    if (m.kind === 'image') {
      S.layers.push({
        id: S.nextLayerId++, type: 'video', isImg: true, label: m.name,
        mediaId: m.id, mediaEl: m.el, thumb: m.thumb || m.url,
        alpha: 1, start: +s.toFixed(2), end: +(s + Math.max(0.5, dur)).toFixed(2), x: 0.5, y: 0.5, scale: 1
      });
    } else if (m.kind === 'video') {
      createVideoWithLinkedAudio(m.name, m.url, dur, s, 0, m.thumb, m.peaks, m.id, dur, 1);
    } else if (m.kind === 'audio') {
      const aClone = makeLayerAudioEl(m.url);
      S.layers.push({
        id: S.nextLayerId++, type: 'audio', label: m.name,
        mediaId: m.id, mediaEl: aClone, peaks: m.peaks || null, srcDur: dur, srcOffset: 0, speed: 1,
        vol: 100, fadeIn: 0, fadeOut: 0, alpha: 1,
        start: +s.toFixed(2), end: +(s + Math.max(0.4, dur)).toFixed(2), x: 0.5, y: 0.5, scale: 1
      });
    }
    const ni = m.kind === 'video' ? S.layers.length - 2 : S.layers.length - 1;
    S.selected = { type: 'layer', index: ni };
    if (m.kind !== 'audio') S.canvasSel = { kind: 'layer', idx: ni };
    renderAllTimeline(); seekTo(S.curTime); syncLayerInspector();
  }

  function getClipVideoEl(clip) {
    if (!clip) return null;
    const m = getClipMedia(clip);
    if (m) return ensurePlayEl(m);
    return (S.videoEl && typeof S.videoEl.play === 'function') ? S.videoEl : null;
  }

  /* VIDEO & MUSIC LOADERS (Unified through v13 Media Bin!) */
  async function loadVideoFile(file) {
    if (!file) return;
    await importFilesToBin([file]);
  }

  async function loadMusicFile(file) {
    if (!file) return;
    const item = await registerMediaFile(file);
    if (!item) return;
    const mn = document.getElementById('musicName');
    if (mn) mn.textContent = `Added "${file.name}" to Audio Track!`;
    addBinItemAsLayer(item);
    document.getElementById('tlInfo').textContent = `🎵 Added "${file.name}" as independent A${S.layers.length + 1} Audio Track (mixes over video audio)!`;
  }

  /* AI CUTOUT STUDIO */
  function renderCutoutComposite(targetCtx, tw, th) {
    targetCtx.clearRect(0, 0, tw, th);
    if (S.cutBgMode === 'solid') { targetCtx.fillStyle = S.cutBgCol; targetCtx.fillRect(0, 0, tw, th); }
    else if (S.cutBgMode === 'gradient') {
      const g = targetCtx.createLinearGradient(0, 0, tw, th);
      g.addColorStop(0, '#09090a'); g.addColorStop(0.5, '#1d1610'); g.addColorStop(1, '#2b1b12');
      targetCtx.fillStyle = g; targetCtx.fillRect(0, 0, tw, th);
    } else if (S.cutBgMode === 'blur' && S.cutOrigImg) {
      targetCtx.save(); targetCtx.filter = 'blur(18px) brightness(72%)';
      const sc = Math.max(tw / S.cutOrigImg.width, th / S.cutOrigImg.height);
      targetCtx.drawImage(S.cutOrigImg, (tw - S.cutOrigImg.width * sc) / 2, (th - S.cutOrigImg.height * sc) / 2, S.cutOrigImg.width * sc, S.cutOrigImg.height * sc);
      targetCtx.restore();
    } else {
      const sz = 16;
      for (let y = 0; y < th; y += sz) for (let x = 0; x < tw; x += sz) {
        targetCtx.fillStyle = ((x / sz + y / sz) % 2 === 0) ? '#17171a' : '#101012';
        targetCtx.fillRect(x, y, sz, sz);
      }
    }
    if (!S.cutResultCanvas) return;
    const sc = Math.min((tw * 0.88) / S.cutResultCanvas.width, (th * 0.88) / S.cutResultCanvas.height);
    const dw = S.cutResultCanvas.width * sc, dh = S.cutResultCanvas.height * sc;
    const dx = (tw - dw) / 2, dy = (th - dh) / 2;
    targetCtx.save();
    if (S.cutShadow > 0) { targetCtx.shadowColor = 'rgba(0,0,0,0.75)'; targetCtx.shadowBlur = S.cutShadow; targetCtx.shadowOffsetY = S.cutShadow * 0.25; }
    if (S.cutOutline > 0) {
      const off = document.createElement('canvas'); off.width = Math.round(dw); off.height = Math.round(dh);
      const octx = off.getContext('2d'); octx.drawImage(S.cutResultCanvas, 0, 0, off.width, off.height);
      octx.globalCompositeOperation = 'source-in'; octx.fillStyle = S.cutOutlineCol; octx.fillRect(0, 0, off.width, off.height);
      for (let a = 0; a < 16; a++) targetCtx.drawImage(off, dx + Math.cos((a / 16) * Math.PI * 2) * S.cutOutline, dy + Math.sin((a / 16) * Math.PI * 2) * S.cutOutline);
    }
    targetCtx.drawImage(S.cutResultCanvas, dx, dy, dw, dh);
    targetCtx.restore();
  }

  async function processCutoutImage(file) {
    if (!file) return;
    const st = document.getElementById('cutoutStatus'); st.classList.add('show');
    st.textContent = '⏳ Loading neural cutout AI model (runs 100% locally)...';
    const img = new Image(); img.src = URL.createObjectURL(file);
    await new Promise(r => img.onload = r);
    S.cutOrigImg = img; S.mode = 'cutout';
    try {
      const { AutoModel, AutoProcessor, env, RawImage } = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.4.0');
      env.allowLocalModels = false;
      st.textContent = '🧠 Running RMBG-1.4 neural segmentation on your device...';
      const model = await AutoModel.from_pretrained('briaai/RMBG-1.4', { config: { model_type: 'custom' } });
      const processor = await AutoProcessor.from_pretrained('briaai/RMBG-1.4', {
        config: { do_normalize: true, do_pad: false, do_rescale: true, do_resize: true, image_mean: [0.5,0.5,0.5], feature_extractor_type: 'ImageFeatureExtractor', image_std: [1,1,1], resample: 2, rescale_factor: 0.00392156862745098, size: { width: 1024, height: 1024 } }
      });
      const rimg = await RawImage.fromURL(img.src);
      const { pixel_values } = await processor(rimg);
      const { output } = await model({ input: pixel_values });
      const mask = await RawImage.fromTensor(output[0].mul(255).to('uint8')).resize(img.width, img.height);
      const outC = document.createElement('canvas'); outC.width = img.width; outC.height = img.height;
      const octx = outC.getContext('2d'); octx.drawImage(img, 0, 0);
      const idata = octx.getImageData(0, 0, img.width, img.height);
      for (let i = 0; i < mask.data.length; i++) idata.data[i * 4 + 3] = mask.data[i];
      octx.putImageData(idata, 0, 0);
      S.cutResultCanvas = outC;
      st.textContent = '✅ Neural AI Cutout Ready! Adjust outline/background & Download HD PNG.';
    } catch (err) {
      const outC = document.createElement('canvas'); outC.width = img.width; outC.height = img.height;
      const octx = outC.getContext('2d'); octx.drawImage(img, 0, 0);
      const idata = octx.getImageData(0, 0, img.width, img.height);
      const d = idata.data, br = d[0], bg = d[1], bb = d[2];
      for (let i = 0; i < d.length; i += 4) if (Math.hypot(d[i] - br, d[i + 1] - bg, d[i + 2] - bb) < 42) d[i + 3] = 0;
      octx.putImageData(idata, 0, 0); S.cutResultCanvas = outC;
      st.textContent = '✓ Fast Local Cutout Ready! Adjust outline/background below.';
    }
    drawFrame(S.curTime);
  }

  async function runWhisperAutoCaption() {
    const st = document.getElementById('whisperStatus'); st.classList.add('show');
    const realClips = S.clips
      .filter(c => { const m = getClipMedia(c); return m && !m.offline && m.url; })
      .slice()
      .sort((a, b) => a.start - b.start);
    if (!realClips.length && !(S.videoEl && S.videoEl.src)) {
      st.textContent = '⚠️ Load a video in the Media tab first.';
      return;
    }
    const targets = realClips.length
      ? realClips
      : [{ start: 0, end: S.duration, srcOffset: 0, speed: 1, _fallbackUrl: S.videoEl.src, label: S.videoName || 'Video' }];

    st.textContent = '⏳ Loading Whisper Base AI (~75MB once, cached locally)...';
    try {
      const { pipeline, env } = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.4.0');
      env.allowLocalModels = false;
      const transcriber = await pipeline('automatic-speech-recognition', 'Xenova/whisper-base', { dtype: 'q8' });
      const langVal = (document.getElementById('whisperLang') || {}).value || 'english';
      const decodedCache = new Map();
      const built = [];
      const WHISPER_LEAD = -0.06;

      for (let ci = 0; ci < targets.length; ci++) {
        const c = targets[ci];
        const m = getClipMedia(c);
        const url = (m && m.url) || c._fallbackUrl;
        const cacheKey = m ? m.id : url;
        st.textContent = `🎙️ Clip ${ci + 1}/${targets.length} ("${c.label}"): 16kHz Vocal Isolation...`;

        let decoded = decodedCache.get(cacheKey);
        if (!decoded) {
          const ab = m && m.file ? await m.file.arrayBuffer() : await (await fetch(url)).arrayBuffer();
          const decCtx = new OfflineAudioContext(1, 1, 44100);
          decoded = await decCtx.decodeAudioData(ab.slice(0));
          decodedCache.set(cacheKey, decoded);
        }

        const sp = c.speed || 1;
        const tlDur = Math.max(0.25, c.end - c.start);
        const srcStart = Math.max(0, Math.min(decoded.duration - 0.1, c.srcOffset || 0));
        const srcSpan = Math.max(0.2, Math.min(decoded.duration - srcStart, tlDur * sp));
        const targetLen = Math.max(1600, Math.ceil(srcSpan * 16000));
        const offCtx = new OfflineAudioContext(1, targetLen, 16000);
        const src = offCtx.createBufferSource();
        src.buffer = decoded;
        const hp = offCtx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 200;
        const lp = offCtx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 4200;
        src.connect(hp); hp.connect(lp); lp.connect(offCtx.destination);
        src.start(0, srcStart, srcSpan);
        const resampled = await offCtx.startRendering();
        const pcm = resampled.getChannelData(0);

        const win = 800; // 50ms windows
        let firstVoice = 0, lastVoice = srcSpan;
        const rmsList = [];
        let peakRms = 0.001;
        for (let i = 0; i < pcm.length; i += win) {
          let sum = 0, cnt = 0;
          for (let j = 0; j < win && i + j < pcm.length; j += 4) { sum += pcm[i + j] * pcm[i + j]; cnt++; }
          const r = Math.sqrt(sum / Math.max(1, cnt));
          rmsList.push(r); if (r > peakRms) peakRms = r;
        }
        if (peakRms < 0.004) continue; // Silent clip
        const vThresh = peakRms * 0.12;
        for (let i = 0; i < rmsList.length; i++) { if (rmsList[i] >= vThresh) { firstVoice = Math.max(0, (i * win) / 16000 - 0.06); break; } }
        for (let i = rmsList.length - 1; i >= 0; i--) { if (rmsList[i] >= vThresh) { lastVoice = Math.min(srcSpan, ((i + 1) * win) / 16000 + 0.12); break; } }

        const opts = { return_timestamps: 'word', chunk_length_s: 20, stride_length_s: 4, no_repeat_ngram_size: 3, repetition_penalty: 1.2 };
        if (langVal !== 'auto') { opts.language = langVal; opts.task = 'transcribe'; }
        st.textContent = `🧠 Transcribing Clip ${ci + 1}/${targets.length} ("${c.label}")...`;
        let out;
        try { out = await transcriber(pcm, opts); }
        catch (wErr) { opts.return_timestamps = true; out = await transcriber(pcm, opts); }

        const rawChunks = (out && Array.isArray(out.chunks) && out.chunks.length)
          ? out.chunks
          : (out && out.text ? [{ timestamp: [firstVoice, lastVoice], text: out.text }] : []);
        const validWordChunks = rawChunks.filter(ch => {
          const w = String(ch.text || '').trim();
          return w && ch.timestamp && typeof ch.timestamp[0] === 'number' && typeof ch.timestamp[1] === 'number' && ch.timestamp[1] > ch.timestamp[0] + 0.02 && ch.timestamp[1] <= srcSpan + 0.5;
        });
        const totalWordsAll = rawChunks.map(x => String(x.text || '').trim()).join(' ').split(/\s+/).filter(Boolean).length;
        const isWordLevel = validWordChunks.length >= 3 && validWordChunks.length >= totalWordsAll * 0.85 && validWordChunks.every(ch => String(ch.text || '').trim().split(/\s+/).length <= 2);

        let lastText = '', repeatCount = 0;
        const pushBlock = (localS, localE, textStr) => {
          const txt = String(textStr || '').replace(/\s+/g, ' ').trim().toUpperCase();
          if (!txt) return;
          if (txt === lastText) { repeatCount++; if (repeatCount >= 1) return; }
          else { lastText = txt; repeatCount = 0; }
          const cs = Math.max(c.start, Math.min(c.end - 0.15, c.start + (localS / sp) + WHISPER_LEAD));
          const ce = Math.max(cs + 0.20, Math.min(c.end, c.start + (localE / sp) + WHISPER_LEAD));
          built.push({ start: +cs.toFixed(2), end: +ce.toFixed(2), text: txt });
        };

        if (isWordLevel) {
          let grp = [];
          let isFirstBlockOfClip = true;
          const flushGrp = () => {
            if (!grp.length) return;
            let gs = grp[0].timestamp[0], ge = grp[grp.length - 1].timestamp[1];
            // Anchor first word against detected vocal energy onset so Whisper never puts 0.00s captions over leading silence/breath!
            if (isFirstBlockOfClip && firstVoice > 0.12 && gs < firstVoice) {
              gs = Math.min(Math.max(gs, ge - 0.16), firstVoice);
            }
            isFirstBlockOfClip = false;
            pushBlock(gs, ge, grp.map(g => g.text.trim()).join(' '));
            grp = [];
          };
          validWordChunks.forEach((wc, wi) => {
            const prev = grp[grp.length - 1];
            const pauseGap = prev ? (wc.timestamp[0] - prev.timestamp[1]) : 0;
            if (grp.length && (grp.length >= 3 || pauseGap > 0.28 || /[.!?,;:]$/.test(prev.text.trim()))) flushGrp();
            grp.push(wc);
            if (wi === validWordChunks.length - 1) flushGrp();
          });
        } else {
          const wordWeight = (w) => Math.max(2, w.replace(/[^a-zA-Z0-9À-ÿ]/g, '').length) + (/[.!?]$/.test(w) ? 3.5 : (/[,;:]$/.test(w) ? 1.8 : 0));
          rawChunks.forEach(ch => {
            const words = String(ch.text || '').trim().split(/\s+/).filter(Boolean);
            if (!words.length) return;
            let ts0 = (ch.timestamp && typeof ch.timestamp[0] === 'number' && !isNaN(ch.timestamp[0])) ? ch.timestamp[0] : firstVoice;
            let ts1 = (ch.timestamp && typeof ch.timestamp[1] === 'number' && !isNaN(ch.timestamp[1])) ? ch.timestamp[1] : lastVoice;
            if (rawChunks.length === 1) { ts0 = Math.max(firstVoice, ts0); ts1 = Math.min(lastVoice, ts1); }
            if (ts1 <= ts0 + 0.15 || ts1 > srcSpan + 0.5) { ts0 = firstVoice; ts1 = lastVoice; }
            const groups = [];
            let cur = [];
            words.forEach(w => {
              cur.push(w);
              if (cur.length >= 3 || (cur.length >= 2 && /[.!?,;:]$/.test(w))) { groups.push(cur); cur = []; }
            });
            if (cur.length) groups.push(cur);
            const weights = groups.map(g => g.reduce((acc, w) => acc + wordWeight(w), 0));
            const totalW = weights.reduce((a, b) => a + b, 0) || 1;
            let cursor = ts0;
            const span = Math.max(0.4, ts1 - ts0);
            groups.forEach((g, gi) => {
              const gDur = span * (weights[gi] / totalW);
              pushBlock(cursor, cursor + gDur, g.join(' '));
              cursor += gDur;
            });
          });
        }
      }

      if (built.length) {
        built.sort((a, b) => a.start - b.start);
        for (let i = 0; i < built.length - 1; i++) {
          if (built[i].end > built[i + 1].start - 0.01) {
            built[i].end = +Math.max(built[i].start + 0.10, built[i + 1].start - 0.01).toFixed(2);
          }
        }
        pushUndo();
        capTotalShift = 0;
        const lb = document.getElementById('lblCapShift'); if (lb) lb.textContent = '0.00s';
        S.cues = built;
        renderAllTimeline();
        renderCueEditor();
        seekTo(targets[0].start);
        st.textContent = `✅ Synced ${built.length} caption blocks across ${targets.length} clip(s) (16kHz exact)!`;
      } else {
        st.textContent = '⚠️ Loud music / no clear speech detected — import .SRT or click + Add Cue.';
      }
    } catch (e) {
      st.textContent = '⚠️ Whisper error — use Import .SRT or drag cues on timeline.';
    }
  }

  /* PRO 3-STAGE DELIVER EXPORT (Settings + Folder Picker -> Locked Render -> Save As / Mobile Share) */
  let recorder = null, recChunks = [], saveFileHandle = null;
  let lastExportBlob = null, lastExportName = 'MIACUT_Export.webm', lastExportMime = 'video/webm';

  function showExpStage(stage) {
    document.getElementById('expSetup').style.display = stage === 'setup' ? '' : 'none';
    document.getElementById('expProgress').style.display = stage === 'progress' ? '' : 'none';
    document.getElementById('expDone').style.display = stage === 'done' ? '' : 'none';
  }

  function openExportDialog() {
    if (S.exporting) return;
    togglePlay(false);
    const fn = document.getElementById('expFileName');
    if (fn) fn.value = `MIACUT_${S.ratio.replace(':', 'x')}_${new Date().toISOString().slice(11, 19).replace(/:/g, '')}`;
    showExpStage('setup');
    document.getElementById('exportModal').classList.add('show');
  }

  async function waitForMediaReadyAt(t) {
    seekTo(t);
    const vids = [];
    const c = clipAt(t);
    const v1 = c ? getClipVideoEl(c) : null;
    if (v1) vids.push(v1);
    S.layers.forEach(l => {
      if (!l.hidden && l.type === 'video' && !l.isImg && l.mediaEl && t >= l.start && t < l.end) vids.push(l.mediaEl);
    });
    await Promise.all(vids.map(v => new Promise(res => {
      if (!v.seeking && v.readyState >= 2) { res(); return; }
      let settled = false;
      const done = () => { if (settled) return; settled = true; v.removeEventListener('seeked', done); v.removeEventListener('canplay', done); res(); };
      v.addEventListener('seeked', done, { once: true });
      v.addEventListener('canplay', done, { once: true });
      setTimeout(done, 800);
    })));
    drawFrame(t);
  }

  document.addEventListener('visibilitychange', () => {
    if (!S.exporting) return;
    const es = document.getElementById('expSub');
    if (document.hidden) {
      if (recorder && recorder.state === 'recording') {
        try { recorder.pause(); } catch (e) {}
        togglePlay(false);
        S._expPausedByTab = true;
        if (es) es.textContent = '⏸ Paused while tab is hidden — return to this tab to resume render!';
      }
    } else if (S._expPausedByTab) {
      S._expPausedByTab = false;
      try { if (recorder && recorder.state === 'paused') recorder.resume(); } catch (e) {}
      togglePlay(true);
    }
  });

  async function startExport() {
    if (S.exporting) return;
    S.exportCancelled = false;
    S._expPausedByTab = false;
    S.canvasSel = null;
    S.mode = baseMode();
    lastExportBlob = null;

    const rawName = (document.getElementById('expFileName')?.value || 'MIACUT_Video').trim().replace(/[^a-zA-Z0-9_\-\. ]/g, '_');
    const fps = parseInt(document.getElementById('expFps')?.value || '30', 10);
    const bps = parseInt(document.getElementById('expBitrate')?.value || '12000000', 10);
    const prefFmt = document.getElementById('expFormat')?.value || 'auto';

    let mime = 'video/webm';
    let ext = '.webm';
    if (prefFmt === 'auto' && MediaRecorder.isTypeSupported('video/mp4;codecs=avc1.42E01E,mp4a.40.2')) {
      mime = 'video/mp4;codecs=avc1.42E01E,mp4a.40.2'; ext = '.mp4';
    } else if (prefFmt === 'auto' && MediaRecorder.isTypeSupported('video/mp4')) {
      mime = 'video/mp4'; ext = '.mp4';
    } else if (MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')) {
      mime = 'video/webm;codecs=vp9,opus'; ext = '.webm';
    }
    lastExportMime = mime;
    lastExportName = rawName.endsWith(ext) ? rawName : (rawName + ext);

    // Trigger native OS Save As folder picker RIGHT NOW inside fresh user gesture!
    saveFileHandle = null;
    if (typeof window.showSaveFilePicker === 'function') {
      try {
        saveFileHandle = await window.showSaveFilePicker({
          suggestedName: lastExportName,
          types: [{
            description: ext === '.mp4' ? 'MP4 Video' : 'WebM Video',
            accept: ext === '.mp4' ? { 'video/mp4': ['.mp4'] } : { 'video/webm': ['.webm'] }
          }]
        });
        if (saveFileHandle && saveFileHandle.name) lastExportName = saveFileHandle.name;
      } catch (e) {
        if (e && e.name === 'AbortError') return; // User clicked Cancel in Save As folder dialog
      }
    }

    ensureAudio();
    // Ensure every V1 bin video is pre-routed to S.vidBus before captureStream starts!
    S.mediaBin.forEach(m => { if (m.kind === 'video' && !m.offline) ensurePlayEl(m); });

    const modal = document.getElementById('exportModal');
    showExpStage('progress');
    document.getElementById('expTitle').textContent = 'Rendering Your Video...';
    document.getElementById('expPct').textContent = '0%';
    document.getElementById('expFill').style.width = '0%';
    document.getElementById('expSub').textContent = saveFileHandle
      ? `Preparing frame 0 · Destination: "${saveFileHandle.name}"`
      : `Preparing frame 0 · ${fps}fps (keep tab active)`;
    modal.classList.add('show');

    // Await exact seek & decoded frame 0 BEFORE starting MediaRecorder (prevents black/stale first frame!)
    await waitForMediaReadyAt(0);
    if (S.exportCancelled) { modal.classList.remove('show'); return; }

    const cStream = canvas.captureStream(fps);
    const tracks = [...cStream.getVideoTracks()];
    if (S.mediaDest) tracks.push(...S.mediaDest.stream.getAudioTracks());
    recChunks = [];
    recorder = new MediaRecorder(new MediaStream(tracks), { mimeType: mime, videoBitsPerSecond: bps });
    recorder.ondataavailable = e => { if (e.data.size > 0) recChunks.push(e.data); };
    recorder.onstop = async () => {
      S.exporting = false;
      S._expPausedByTab = false;
      if (S.exportCancelled) {
        saveFileHandle = null;
        modal.classList.remove('show');
        document.getElementById('tlInfo').textContent = 'Export cancelled — back to editing.';
        return;
      }
      lastExportBlob = new Blob(recChunks, { type: mime });
      const mb = (lastExportBlob.size / (1024 * 1024)).toFixed(2);
      let autoSavedToFolder = false;
      if (saveFileHandle) {
        try {
          const writable = await saveFileHandle.createWritable();
          await writable.write(lastExportBlob);
          await writable.close();
          autoSavedToFolder = true;
        } catch (err) {}
        saveFileHandle = null;
      }
      showExpStage('done');
      document.getElementById('expDoneInfo').textContent = autoSavedToFolder
        ? `Saved directly to "${lastExportName}" (${mb} MB · Zero Watermark).`
        : `Rendered "${lastExportName}" (${mb} MB · Zero Watermark) — choose where to save below:`;
      const btnShare = document.getElementById('btnShareMobile');
      if (btnShare) btnShare.style.display = (navigator.share && navigator.canShare) ? '' : 'none';
      const btnSaveAs = document.getElementById('btnSaveAsFolder');
      if (btnSaveAs) btnSaveAs.style.display = (typeof window.showSaveFilePicker === 'function') ? '' : 'none';
    };
    S.exporting = true;
    recorder.start(250);
    togglePlay(true);
  }

  async function saveExportedBlobAs() {
    if (!lastExportBlob) return;
    if (typeof window.showSaveFilePicker === 'function') {
      try {
        const ext = lastExportName.endsWith('.mp4') ? '.mp4' : '.webm';
        const fh = await window.showSaveFilePicker({
          suggestedName: lastExportName,
          types: [{
            description: ext === '.mp4' ? 'MP4 Video' : 'WebM Video',
            accept: ext === '.mp4' ? { 'video/mp4': ['.mp4'] } : { 'video/webm': ['.webm'] }
          }]
        });
        const w = await fh.createWritable();
        await w.write(lastExportBlob);
        await w.close();
        document.getElementById('expDoneInfo').textContent = `✅ Saved cleanly to "${fh.name}"!`;
        return;
      } catch (e) {
        if (e && e.name === 'AbortError') return;
      }
    }
    downloadExportedBlob();
  }

  async function shareExportedBlobMobile() {
    if (!lastExportBlob) return;
    try {
      const f = new File([lastExportBlob], lastExportName, { type: lastExportMime });
      if (navigator.canShare && navigator.canShare({ files: [f] })) {
        await navigator.share({ files: [f], title: lastExportName });
        return;
      }
    } catch (e) {}
    downloadExportedBlob();
  }

  function downloadExportedBlob() {
    if (!lastExportBlob) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(lastExportBlob);
    a.download = lastExportName;
    a.click();
  }
  function finishExport() {
    togglePlay(false);
    if (recorder && recorder.state !== 'inactive') recorder.stop();
  }
  function cancelExport() {
    S.exportCancelled = true;
    togglePlay(false);
    if (recorder && recorder.state !== 'inactive') recorder.stop();
    else { S.exporting = false; document.getElementById('exportModal').classList.remove('show'); }
  }

  /* UI WIRING */
  document.querySelectorAll('.mc-rail-btn').forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll('.mc-rail-btn').forEach(b => b.classList.toggle('active', b === btn));
      document.querySelectorAll('.mc-pane').forEach(p => p.classList.toggle('active', p.id === 'pane-' + btn.dataset.pane));
      if (btn.dataset.pane === 'cutout' && S.cutResultCanvas) { S.mode = 'cutout'; drawFrame(S.curTime); }
      else if (btn.dataset.pane !== 'cutout' && S.mode === 'cutout') { S.mode = baseMode(); drawFrame(S.curTime); }
    };
  });
  document.querySelectorAll('.mc-ratio-btn').forEach(b => b.onclick = () => setRatio(b.dataset.ratio));
  document.getElementById('btnPlay').onclick = () => togglePlay();
  document.getElementById('btnPrevFrame').onclick = () => seekTo(S.curTime - 1);
  document.getElementById('btnNextFrame').onclick = () => seekTo(S.curTime + 1);
  document.getElementById('btnExport').onclick = openExportDialog;
  document.getElementById('btnCloseSetup').onclick = () => document.getElementById('exportModal').classList.remove('show');
  document.getElementById('btnStartRender').onclick = startExport;
  document.getElementById('btnSaveAsFolder').onclick = saveExportedBlobAs;
  document.getElementById('btnShareMobile').onclick = shareExportedBlobMobile;
  document.getElementById('btnDirectDl').onclick = downloadExportedBlob;
  document.getElementById('btnCancelExport').onclick = cancelExport;
  document.getElementById('btnCloseExport').onclick = () => document.getElementById('exportModal').classList.remove('show');
  document.getElementById('btnNewProj').onclick = startNewProject;
  document.getElementById('btnSaveProj').onclick = exportProjectFile;
  document.getElementById('inpOpenProj').onchange = e => { if (e.target.files[0]) importProjectFile(e.target.files[0]); e.target.value = ''; };

  // CapCut / DaVinci Ripple Trim Left (Q) & Right (W) to Playhead + Magnetic Snap Toggle (N)
  function toggleSnap() {
    S.snap = !S.snap;
    const b = document.getElementById('btnSnapToggle');
    if (b) { b.style.borderColor = S.snap ? 'var(--gold)' : ''; b.style.color = S.snap ? 'var(--gold)' : ''; }
    document.getElementById('tlInfo').textContent = S.snap ? '🧲 Magnetic Snapping ON (N)' : 'Magnetic Snapping OFF (N)';
  }
  function rippleTrimSide(side) {
    const t = S.curTime;
    const idx = S.clips.findIndex(c => t > c.start + 0.15 && t < c.end - 0.15);
    if (idx < 0) { document.getElementById('tlInfo').textContent = 'Move playhead inside a V1 clip to Ripple Trim (Q / W)!'; return; }
    pushUndo();
    const c = S.clips[idx];
    if (side === 'left') {
      const shift = +(t - c.start).toFixed(2);
      c.srcOffset = +((c.srcOffset || 0) + shift * (c.speed || 1)).toFixed(2);
      c.start = +t.toFixed(2);
      // Close gap magnetically on V1!
      for (let i = idx; i < S.clips.length; i++) {
        S.clips[i].start = +Math.max(0, S.clips[i].start - shift).toFixed(2);
        S.clips[i].end = +Math.max(0.2, S.clips[i].end - shift).toFixed(2);
      }
      seekTo(S.clips[idx].start);
      document.getElementById('tlInfo').textContent = `✂️ Ripple Trimmed Left [Q] (-${shift}s)`;
    } else {
      const cut = +(c.end - t).toFixed(2);
      c.end = +t.toFixed(2);
      for (let i = idx + 1; i < S.clips.length; i++) {
        S.clips[i].start = +Math.max(0, S.clips[i].start - cut).toFixed(2);
        S.clips[i].end = +Math.max(0.2, S.clips[i].end - cut).toFixed(2);
      }
      document.getElementById('tlInfo').textContent = `✂️ Ripple Trimmed Right [W] (-${cut}s)`;
    }
    renderAllTimeline(); drawFrame(S.curTime);
  }
  document.getElementById('btnSnapToggle').onclick = toggleSnap;
  document.getElementById('btnTrimL').onclick = () => rippleTrimSide('left');
  document.getElementById('btnTrimR').onclick = () => rippleTrimSide('right');

  // Pro Timeline Toolbar
  document.getElementById('btnSplit').onclick = splitAtPlayhead;
  document.getElementById('btnDelSel').onclick = deleteSelected;
  document.getElementById('btnUndo').onclick = doUndo;
  document.getElementById('btnRedo').onclick = doRedo;
  document.getElementById('selTrans').onchange = e => { S.cutTrans = e.target.value; drawFrame(S.curTime); };
  document.getElementById('selMotion').onchange = e => { S.motionFx = e.target.value; drawFrame(S.curTime); };
  function setTlZoom(z) {
    S.tlZoom = Math.max(1, Math.min(6, +z.toFixed(1)));
    const lz = document.getElementById('lblTlZoom');
    if (lz) lz.textContent = Math.round(S.tlZoom * 100) + '%';
    const sl = document.getElementById('tlZoomSlider');
    if (sl) sl.value = S.tlZoom;
    renderAllTimeline();
    drawTimelineWave();
  }
  document.getElementById('btnZoomIn').onclick = () => setTlZoom(S.tlZoom + 0.5);
  document.getElementById('btnZoomOut').onclick = () => setTlZoom(S.tlZoom - 0.5);
  const tlZSl = document.getElementById('tlZoomSlider');
  if (tlZSl) tlZSl.oninput = e => setTlZoom(parseFloat(e.target.value));
  const tlZFit = document.getElementById('btnZoomFit');
  if (tlZFit) tlZFit.onclick = () => {
    const viewW = Math.max(300, document.getElementById('mcScroll').clientWidth - 150);
    const fitZ = Math.max(0.4, Math.min(6, (viewW / Math.max(2, getProjectEnd())) / 32));
    setTlZoom(fitZ);
    document.getElementById('mcScroll').scrollLeft = 0;
  };
  const btnExt = document.getElementById('btnExtendTl');
  if (btnExt) btnExt.onclick = () => {
    S.duration = +(S.duration + 5).toFixed(1);
    S.trimOut = S.duration;
    renderAllTimeline(); drawTimelineWave();
    document.getElementById('tlInfo').textContent = `⏱ Timeline extended to ${fmtTc(S.duration)}!`;
  };
  document.getElementById('btnJumpStart').onclick = () => { seekTo(0); document.getElementById('mcScroll').scrollLeft = 0; };
  document.getElementById('btnStepBack').onclick = () => seekTo(S.curTime - 0.5);
  document.getElementById('btnStepFwd').onclick = () => seekTo(S.curTime + 0.5);
  // Smooth Horizontal Pan (Wheel) & Zoom (Ctrl+Wheel) on Infinite NLE Timeline!
  document.getElementById('mcScroll').addEventListener('wheel', (e) => {
    if (e.ctrlKey) {
      e.preventDefault();
      setTlZoom(S.tlZoom + (e.deltaY < 0 ? 0.5 : -0.5));
    } else if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.preventDefault();
      e.currentTarget.scrollLeft += e.deltaY;
    }
  }, { passive: false });
  document.getElementById('btnSnap').onclick = () => {
    const a = document.createElement('a'); a.href = canvas.toDataURL('image/png'); a.download = `MIACUT_Frame_${fmtTc(S.curTime).replace(':', '-')}.png`; a.click();
  };

  // Smooth Scrubbing on Timeline
  const mcTracks = document.getElementById('mcTracks');
  let scrubbing = false;
  const scrubAt = (clientX) => {
    const rect = mcTracks.getBoundingClientRect();
    const { offsetX, pxPerSec, span } = getTrackMetrics();
    const sec = Math.max(0, Math.min(span, (clientX - rect.left - offsetX) / pxPerSec));
    seekTo(sec);
  };
  mcTracks.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.mc-vclip, .mc-sub-seg, .mc-lseg, .mc-track-lbl, button')) return;
    scrubbing = true; S.selected = null; renderAllTimeline(); scrubAt(e.clientX);
  });
  // Direct Drag-and-Drop from Project Bin, FX Library & Audio SFX straight onto the Timeline!
  mcTracks.addEventListener('dragover', (e) => {
    const t = e.dataTransfer.types;
    if (t.includes('text/miacut-bin') || t.includes('text/miacut-fx') || t.includes('text/miacut-sfx') || t.includes('text/miacut-stk')) {
      e.preventDefault(); mcTracks.style.outline = '1px dashed var(--gold)';
    }
  });
  mcTracks.addEventListener('dragleave', () => { mcTracks.style.outline = ''; });
  mcTracks.addEventListener('drop', (e) => {
    mcTracks.style.outline = '';
    const rect = mcTracks.getBoundingClientRect();
    const { offsetX, pxPerSec, span } = getTrackMetrics();
    const dropSec = +Math.max(0, Math.min(span, (e.clientX - rect.left - offsetX) / pxPerSec)).toFixed(2);

    const stkId = e.dataTransfer.getData('text/miacut-stk');
    if (stkId) {
      e.preventDefault(); e.stopPropagation();
      const stk = REAL_STICKERS.find(x => x.id === stkId);
      if (stk) addGraphicStickerLayer(stk, dropSec);
      return;
    }
    const fxId = e.dataTransfer.getData('text/miacut-fx');
    if (fxId) {
      e.preventDefault(); e.stopPropagation();
      const fx = FX_LAYER_LIB.find(x => x.id === fxId);
      if (fx) {
        S.layers.push({ id: S.nextLayerId++, type: 'fx', fxId: fx.id, label: fx.name, start: dropSec, end: +(dropSec + fx.dur).toFixed(2), x: 0.5, y: 0.5, scale: 1 });
        S.selected = { type: 'layer', index: S.layers.length - 1 };
        document.getElementById('tlInfo').textContent = `✨ Dropped FX "${fx.name}" at ${fmtTc(dropSec)}!`;
        renderAllTimeline(); drawFrame(S.curTime);
      }
      return;
    }
    const sfxId = e.dataTransfer.getData('text/miacut-sfx');
    if (sfxId) {
      e.preventDefault(); e.stopPropagation();
      const item = SFX_CATALOG.find(x => x.id === sfxId);
      if (item) {
        pushUndo();
        const asset = getSfx(item);
        const a = makeLayerAudioEl(asset.url);
        S.layers.push({ id: S.nextLayerId++, type: 'audio', sfxId: item.id, label: item.name, mediaEl: a, peaks: asset.peaks, srcDur: asset.dur, srcOffset: 0, speed: 1, vol: 100, fadeIn: 0, fadeOut: 0, start: dropSec, end: +(dropSec + asset.dur).toFixed(2), x: 0.5, y: 0.5, scale: 1 });
        document.getElementById('tlInfo').textContent = `🎵 Dropped "${item.name}" at ${fmtTc(dropSec)}!`;
        renderAllTimeline();
      }
      return;
    }
    const binId = e.dataTransfer.getData('text/miacut-bin');
    if (!binId) return;
    e.preventDefault(); e.stopPropagation();
    const m = S.mediaBin.find(x => String(x.id) === binId);
    if (!m || m.offline) return;
    S.curTime = dropSec;
    if (e.target.closest('#v1Track') && m.kind === 'video') {
      appendBinVideoToV1(m, dropSec);
    } else {
      addBinItemAsLayer(m);
      document.getElementById('tlInfo').textContent = `✅ Dropped "${m.name}" onto ${m.kind === 'audio' ? 'Audio' : 'Overlay'} Layer at ${fmtTc(S.curTime)}!`;
    }
  });

  // Unified V1 & T1 Track Controls (👁 Hide/Show + ▲/▼ Front/Back — matching V2+/T2+!)
  function syncCoreTrackOrder() {
    const mc = document.getElementById('mcTracks');
    const exV = document.getElementById('extraVisualTracks');
    const t1 = document.getElementById('t1Track');
    const v1 = document.getElementById('v1Track');
    const a1 = document.getElementById('a1Track');
    if (!mc || !exV || !t1 || !v1 || !a1) return;
    t1.style.opacity = S.t1Hidden ? '0.42' : '';
    v1.style.opacity = S.v1Hidden ? '0.42' : '';
    const te = document.getElementById('t1Eye'); if (te) te.textContent = S.t1Hidden ? '🚫' : '👁';
    const ve = document.getElementById('v1Eye'); if (ve) ve.textContent = S.v1Hidden ? '🚫' : '👁';
    // Visually order tracks in DOM to match exact render Z-order!
    const topOrder = [];
    if (S.t1OnTop) topOrder.push(t1);
    if (S.v1OnTop) topOrder.push(v1);
    topOrder.push(exV);
    if (!S.t1OnTop) topOrder.push(t1);
    if (!S.v1OnTop) topOrder.push(v1);
    topOrder.forEach(node => mc.insertBefore(node, a1));
  }
  const stopH = (id, fn) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('pointerdown', ev => ev.stopPropagation());
    el.onclick = ev => { ev.stopPropagation(); fn(); syncCoreTrackOrder(); drawFrame(S.curTime); scheduleSave(); };
  };
  stopH('t1Eye', () => { S.t1Hidden = !S.t1Hidden; });
  stopH('t1Up', () => { S.t1OnTop = true; document.getElementById('tlInfo').textContent = '⬆ T1 Captions moved to Front (Top)!'; });
  stopH('t1Down', () => { S.t1OnTop = false; document.getElementById('tlInfo').textContent = '⬇ T1 Captions moved Behind Overlays!'; });
  stopH('v1Eye', () => { S.v1Hidden = !S.v1Hidden; });
  stopH('v1Up', () => { S.v1OnTop = true; document.getElementById('tlInfo').textContent = '⬆ V1 moved Above Overlays!'; });
  stopH('v1Down', () => { S.v1OnTop = false; document.getElementById('tlInfo').textContent = '⬇ V1 set as Base Video Layer!'; });
  syncCoreTrackOrder();
  window.addEventListener('pointermove', (e) => { if (scrubbing) scrubAt(e.clientX); });
  window.addEventListener('pointerup', () => { scrubbing = false; });

  // Global Window Drag-and-Drop (Multiple Videos, Audio, Images -> Project Bin, or .miacut project!)
  window.addEventListener('dragover', e => e.preventDefault());
  window.addEventListener('drop', e => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (!files || !files.length) return;
    if (files.length === 1 && files[0].name && (files[0].name.endsWith('.miacut') || files[0].name.endsWith('.json'))) {
      importProjectFile(files[0]);
    } else {
      importFilesToBin(files);
    }
  });

  // Pro NLE Keyboard Shortcuts (Strict Ctrl/Cmd guard so Ctrl+C / Ctrl+S never split clips + Escape closes modals!)
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.getElementById('textEditModal')?.classList.remove('show');
      document.getElementById('mcCtxMenu')?.classList.remove('show');
      if (!S.exporting) document.getElementById('exportModal')?.classList.remove('show');
      S.selected = null; S.canvasSel = null;
      syncLayerInspector(); renderAllTimeline(); drawFrame(S.curTime);
      return;
    }
    if (S.exporting) { e.preventDefault(); return; }
    if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
    const k = e.key.toLowerCase();
    const mod = e.ctrlKey || e.metaKey || e.altKey;
    if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); doUndo(); return; }
    if ((e.ctrlKey || e.metaKey) && k === 'y') { e.preventDefault(); doRedo(); return; }
    if (mod) return; // Never trigger single-key NLE tools when Ctrl/Cmd/Alt is held!
    if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
    else if (k === 's' || k === 'b' || k === 'c') { e.preventDefault(); splitAtPlayhead(); }
    else if (k === 'q') { e.preventDefault(); rippleTrimSide('left'); }
    else if (k === 'w') { e.preventDefault(); rippleTrimSide('right'); }
    else if (k === 'n') { e.preventDefault(); toggleSnap(); }
    else if (k === 'v') { e.preventDefault(); setCanvasTool('select'); }
    else if (k === 'h') { e.preventDefault(); setCanvasTool('hand'); }
    else if (k === 'j') { e.preventDefault(); togglePlay(false); seekTo(S.curTime - 1); }
    else if (k === 'k') { e.preventDefault(); togglePlay(false); }
    else if (k === 'l') { e.preventDefault(); togglePlay(true); }
    else if (e.key === ',') { e.preventDefault(); seekTo(S.curTime - 0.04); }
    else if (e.key === '.') { e.preventDefault(); seekTo(S.curTime + 0.04); }
    else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); deleteSelected(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); seekTo(S.curTime - (e.shiftKey ? 1 : 0.2)); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); seekTo(S.curTime + (e.shiftKey ? 1 : 0.2)); }
  });

  // Project Media Bin Multi-File Import (Never erases existing videos!)
  const dropV = document.getElementById('dropVideo'), inpV = document.getElementById('inpVideo');
  dropV.onclick = () => inpV.click();
  inpV.onchange = () => { importFilesToBin(inpV.files); inpV.value = ''; };
  document.getElementById('btnLoadDemo').onclick = () => {
    S.mode = 'demo'; S.videoEl = null; S.videoName = 'Demo Sequence'; S.duration = 10; S.trimIn = 0; S.trimOut = 10;
    S.clips = [{ id: 1, label: 'Demo Sequence', start: 0, end: 10 }]; S.wavePeaks = null;
    drawTimelineWave(); renderAllTimeline(); seekTo(0); togglePlay(true);
  };
  document.getElementById('trimIn').oninput = e => { S.trimIn = Math.min(S.trimOut - 0.5, parseFloat(e.target.value)); document.getElementById('lblTrimIn').textContent = S.trimIn.toFixed(1) + 's'; if (S.clips[0]) { S.clips[0].start = S.trimIn; renderAllTimeline(); } };
  document.getElementById('trimOut').oninput = e => { S.trimOut = Math.max(S.trimIn + 0.5, parseFloat(e.target.value)); document.getElementById('lblTrimOut').textContent = S.trimOut.toFixed(1) + 's'; if (S.clips.length) { S.clips[S.clips.length - 1].end = S.trimOut; renderAllTimeline(); } };
  document.getElementById('vidSpeed').oninput = e => { S.speed = parseFloat(e.target.value); document.getElementById('lblSpeed').textContent = S.speed.toFixed(2) + '×'; if (S.videoEl) S.videoEl.playbackRate = S.speed; };
  document.getElementById('chkChroma').onchange = e => { S.chroma = e.target.checked; drawFrame(S.curTime); };
  document.getElementById('chromaSens').oninput = e => { S.chromaSens = +e.target.value; document.getElementById('lblChroma').textContent = S.chromaSens; drawFrame(S.curTime); };

  document.getElementById('btnWhisper').onclick = runWhisperAutoCaption;
  document.querySelectorAll('#capStyles .mc-chip').forEach(b => b.onclick = () => {
    S.capStyle = b.dataset.cs;
    document.querySelectorAll('#capStyles .mc-chip').forEach(x => x.classList.toggle('active', x === b));
    drawFrame(S.curTime);
  });
  document.getElementById('capSize').oninput = e => { S.capSize = +e.target.value; document.getElementById('lblCapSize').textContent = S.capSize + 'px'; drawFrame(S.curTime); };
  document.getElementById('capY').oninput = e => { S.capY = +e.target.value; S.elPos.cap.y = S.capY / 100; document.getElementById('lblCapY').textContent = S.capY + '%'; drawFrame(S.curTime); scheduleSave(); };
  document.getElementById('capAccent').oninput = e => { S.capAccent = e.target.value; drawFrame(S.curTime); };
  let capTotalShift = 0;
  const shiftAllCaptions = (delta) => {
    if (!S.cues.length) return;
    pushUndo();
    capTotalShift = +(capTotalShift + delta).toFixed(2);
    S.cues.forEach(c => {
      if (c._baseStart === undefined) { c._baseStart = c.start; c._baseEnd = c.end; }
      const dur = Math.max(0.2, c._baseEnd - c._baseStart);
      c.start = +Math.max(0, c._baseStart + capTotalShift).toFixed(2);
      c.end = +(c.start + dur).toFixed(2);
    });
    const lb = document.getElementById('lblCapShift');
    if (lb) lb.textContent = (capTotalShift >= 0 ? '+' : '') + capTotalShift.toFixed(2) + 's';
    renderAllTimeline(); renderCueEditor(); drawFrame(S.curTime);
  };
  document.getElementById('btnCapEarlier')?.addEventListener('click', () => shiftAllCaptions(-0.15));
  document.getElementById('btnCapLater')?.addEventListener('click', () => shiftAllCaptions(0.15));
  document.getElementById('btnAddCue').onclick = () => {
    pushUndo();
    const lastEnd = S.cues.length ? S.cues[S.cues.length - 1].end : 0;
    S.cues.push({ start: Math.min(S.duration - 1, lastEnd), end: Math.min(S.duration, lastEnd + 2.2), text: 'NEW KINETIC CAPTION' });
    renderCueEditor(); drawFrame(S.curTime);
  };
  document.getElementById('btnExportSrt').onclick = () => {
    const toSrt = s => { const h=Math.floor(s/3600), m=Math.floor((s%3600)/60), sec=Math.floor(s%60), ms=Math.round((s%1)*1000); return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')},${String(ms).padStart(3,'0')}`; };
    const txt = S.cues.map((c,i)=>`${i+1}\n${toSrt(c.start)} --> ${toSrt(c.end)}\n${c.text}\n`).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], {type:'text/plain'})); a.download = 'MIACUT_captions.srt'; a.click();
  };
  document.getElementById('inpSrt').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    const raw = await f.text(), parsed = [];
    raw.split(/\r?\n\r?\n/).forEach(blk => {
      const m = blk.match(/(\d+):(\d+):(\d+)[,.](\d+)\s*-->\s*(\d+):(\d+):(\d+)[,.](\d+)\s*\r?\n([\s\S]+)/);
      if (m) parsed.push({ start: +m[1]*3600 + +m[2]*60 + +m[3] + +m[4]/1000, end: +m[5]*3600 + +m[6]*60 + +m[7] + +m[8]/1000, text: m[9].replace(/\r?\n/g, ' ').trim() });
    });
    if (parsed.length) { pushUndo(); S.cues = parsed; renderCueEditor(); drawFrame(S.curTime); }
  };

  const dropC = document.getElementById('dropCutout'), inpC = document.getElementById('inpCutout');
  dropC.onclick = () => inpC.click();
  inpC.onchange = () => processCutoutImage(inpC.files[0]);
  document.getElementById('cutBgMode').onchange = e => { S.cutBgMode = e.target.value; drawFrame(S.curTime); };
  document.getElementById('cutBgCol').oninput = e => { S.cutBgCol = e.target.value; drawFrame(S.curTime); };
  document.getElementById('cutOutline').oninput = e => { S.cutOutline = +e.target.value; document.getElementById('lblOutline').textContent = S.cutOutline + 'px'; drawFrame(S.curTime); };
  document.getElementById('cutOutlineCol').oninput = e => { S.cutOutlineCol = e.target.value; drawFrame(S.curTime); };
  document.getElementById('cutShadow').oninput = e => { S.cutShadow = +e.target.value; document.getElementById('lblShadow').textContent = S.cutShadow + 'px'; drawFrame(S.curTime); };
  document.getElementById('btnDlCutout').onclick = () => {
    if (!S.cutResultCanvas) return;
    const out = document.createElement('canvas'); out.width = S.cutResultCanvas.width; out.height = S.cutResultCanvas.height;
    const octx = out.getContext('2d');
    if (S.cutBgMode === 'transparent') {
      if (S.cutOutline > 0) {
        const sil = document.createElement('canvas'); sil.width = out.width; sil.height = out.height;
        const sctx = sil.getContext('2d'); sctx.drawImage(S.cutResultCanvas, 0, 0);
        sctx.globalCompositeOperation = 'source-in'; sctx.fillStyle = S.cutOutlineCol; sctx.fillRect(0, 0, out.width, out.height);
        for (let a = 0; a < 16; a++) octx.drawImage(sil, Math.cos(a / 16 * Math.PI * 2) * S.cutOutline, Math.sin(a / 16 * Math.PI * 2) * S.cutOutline);
      }
      octx.drawImage(S.cutResultCanvas, 0, 0);
    } else renderCutoutComposite(octx, out.width, out.height);
    const a = document.createElement('a'); a.href = out.toDataURL('image/png'); a.download = 'MIACUT_HD_Cutout.png'; a.click();
  };
  document.getElementById('btnCutToVid').onclick = () => { if (!S.cutResultCanvas) return; S.pipCutout = S.cutResultCanvas; S.mode = baseMode(); drawFrame(S.curTime); };

  document.querySelectorAll('#lutGrid .mc-chip').forEach(b => b.onclick = () => {
    S.lut = b.dataset.lut; document.querySelectorAll('#lutGrid .mc-chip').forEach(x => x.classList.toggle('active', x === b)); drawFrame(S.curTime);
  });
  const bindSl = (id, key, lbl, suf) => { document.getElementById(id).oninput = e => { S[key] = +e.target.value; document.getElementById(lbl).textContent = S[key] + suf; drawFrame(S.curTime); }; };
  bindSl('fxBri', 'bri', 'lblBri', '%'); bindSl('fxCon', 'con', 'lblCon', '%'); bindSl('fxSat', 'sat', 'lblSat', '%'); bindSl('fxVig', 'vig', 'lblVig', '%'); bindSl('fxZoom', 'zoom', 'lblZoom', '%');
  document.getElementById('btnResetColor').onclick = () => {
    S.lut = 'none'; S.bri = 100; S.con = 100; S.sat = 100; S.vig = 25; S.zoom = 100;
    ['fxBri', 'fxCon', 'fxSat', 'fxZoom'].forEach(i => document.getElementById(i).value = 100);
    document.getElementById('fxVig').value = 25;
    document.querySelectorAll('#lutGrid .mc-chip').forEach((x, i) => x.classList.toggle('active', i === 0));
    drawFrame(S.curTime);
  };

  const dropM = document.getElementById('dropMusic'), inpM = document.getElementById('inpMusic');
  dropM.onclick = () => inpM.click(); inpM.onchange = () => loadMusicFile(inpM.files[0]);
  document.getElementById('volVid').oninput = e => { document.getElementById('lblVolVid').textContent = e.target.value + '%'; if (S.vidBus && !S.muted) S.vidBus.gain.value = e.target.value / 100; };
  document.getElementById('volMus').oninput = e => { document.getElementById('lblVolMus').textContent = e.target.value + '%'; if (S.musBus) S.musBus.gain.value = e.target.value / 100; };
  document.getElementById('chkWaveBar').onchange = e => { S.waveBar = e.target.checked; drawFrame(S.curTime); scheduleSave(); };
  document.getElementById('waveStyle').onchange = e => { S.waveStyle = e.target.value; drawFrame(S.curTime); scheduleSave(); };

  // Built-In Royalty-Free SFX & Beats Studio Generator (100% Real Synthesized PCM WAV + Peaks!)
  function encodeWavBlob(samples, sr) {
    const buf = new ArrayBuffer(44 + samples.length * 2);
    const v = new DataView(buf);
    const ws = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    ws(0, 'RIFF'); v.setUint32(4, 36 + samples.length * 2, true); ws(8, 'WAVE'); ws(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    ws(36, 'data'); v.setUint32(40, samples.length * 2, true);
    for (let i = 0; i < samples.length; i++) {
      const s = Math.max(-1, Math.min(1, samples[i]));
      v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
    }
    return new Blob([buf], { type: 'audio/wav' });
  }
  function synthSfxAsset(id, dur) {
    const sr = 24000, n = Math.floor(sr * dur), out = new Float32Array(n);
    let lp = 0;
    for (let i = 0; i < n; i++) {
      const t = i / sr, p = t / dur;
      let val = 0;
      if (id === 'boom') {
        const f = 140 * Math.pow(0.22, p) + 32;
        val = (Math.sin(2 * Math.PI * f * t) + 0.35 * Math.sin(2 * Math.PI * f * 2 * t)) * Math.exp(-p * 4.5);
      } else if (id === 'whoosh') {
        const noise = Math.random() * 2 - 1;
        const env = Math.sin(Math.PI * p);
        lp += (noise - lp) * (0.04 + 0.32 * env);
        val = lp * env * 1.4;
      } else if (id === 'glitch') {
        const step = Math.floor(t * 28);
        const f = 180 + ((step * 173) % 920);
        val = (Math.sign(Math.sin(2 * Math.PI * f * t)) * 0.45 + (Math.random() * 0.3 - 0.15)) * (1 - p);
      } else if (id === 'pop') {
        const f = 520 + 680 * Math.exp(-p * 8);
        val = (Math.sin(2 * Math.PI * f * t) + 0.4 * Math.sin(2 * Math.PI * f * 1.5 * t)) * Math.exp(-p * 6.5);
      } else if (id === 'alert') {
        const f = (Math.floor(t * 6) % 2 === 0) ? 880 : 660;
        val = Math.sin(2 * Math.PI * f * t) * 0.65 * Math.sin(Math.PI * ((t * 6) % 1));
      } else if (id === 'shutter') {
        const env = (t < 0.04 ? Math.exp(-t * 90) : (t > 0.09 && t < 0.16 ? Math.exp(-(t - 0.09) * 80) : 0));
        val = (Math.random() * 2 - 1) * env * 0.9;
      } else if (id === 'lofi') {
        const chords = [[220, 261.6, 329.6, 392], [174.6, 220, 261.6, 329.6], [196, 246.9, 293.7, 349.2], [164.8, 196, 246.9, 329.6]];
        const ch = chords[Math.floor(t / 1.5) % chords.length];
        const env = Math.min(1, ((t % 1.5) / 0.15)) * Math.exp(-((t % 1.5) * 0.8));
        ch.forEach(f => { val += Math.sin(2 * Math.PI * f * t) * 0.18; });
        val *= env;
      } else if (id === 'trap') {
        const bt = t % 0.5;
        const kick = Math.sin(2 * Math.PI * (120 * Math.exp(-bt * 18) + 42) * bt) * Math.exp(-bt * 9);
        const hat = ((t % 0.125) < 0.03) ? (Math.random() * 2 - 1) * Math.exp(-(t % 0.125) * 110) * 0.28 : 0;
        val = kick * 0.72 + hat;
      } else if (id === 'piano') {
        const notes = [261.6, 329.6, 392, 523.3, 493.9, 392, 329.6, 293.7];
        const nt = t % 0.5, f = notes[Math.floor(t / 0.5) % notes.length];
        val = (Math.sin(2 * Math.PI * f * nt) + 0.3 * Math.sin(2 * Math.PI * f * 2 * nt)) * Math.exp(-nt * 4.2) * 0.6;
      } else if (id === 'rain') {
        const noise = Math.random() * 2 - 1;
        lp += (noise - lp) * 0.12;
        val = lp * 0.55 * Math.min(1, t * 4, (dur - t) * 4);
      }
      out[i] = val;
    }
    const buckets = Math.max(80, Math.round(dur * 30)), blk = Math.max(1, Math.floor(n / buckets)), peaks = new Float32Array(buckets);
    let mx = 0.001;
    for (let i = 0; i < buckets; i++) {
      let s = 0; for (let j = 0; j < blk && i * blk + j < n; j += 4) s += out[i * blk + j] * out[i * blk + j];
      peaks[i] = Math.sqrt(s / Math.max(1, blk / 4)); if (peaks[i] > mx) mx = peaks[i];
    }
    for (let i = 0; i < buckets; i++) peaks[i] = Math.min(1, peaks[i] / mx);
    return { url: URL.createObjectURL(encodeWavBlob(out, sr)), peaks, dur };
  }
  const SFX_CATALOG = [
    { id: 'boom', name: '💥 Cinematic Boom', dur: 1.4, cat: 'SFX' },
    { id: 'whoosh', name: '💨 Fast Whoosh', dur: 0.6, cat: 'SFX' },
    { id: 'glitch', name: '⚡ Glitch Zap', dur: 0.45, cat: 'SFX' },
    { id: 'pop', name: '🔔 Viral Pop Ding', dur: 0.7, cat: 'SFX' },
    { id: 'alert', name: '🚨 Breaking Alert', dur: 1.0, cat: 'SFX' },
    { id: 'shutter', name: '📸 Camera Shutter', dur: 0.25, cat: 'SFX' },
    { id: 'lofi', name: '🌙 Lo-Fi Midnight Pad', dur: 6.0, cat: 'BEAT' },
    { id: 'trap', name: '🔥 Trap 808 Groove', dur: 6.0, cat: 'BEAT' },
    { id: 'piano', name: '✨ Luxury Quiet Piano', dur: 6.0, cat: 'BEAT' },
    { id: 'rain', name: '🌧️ Studio Rain Ambience', dur: 6.0, cat: 'LOOP' }
  ];
  const sfxCache = {};
  const getSfx = (item) => sfxCache[item.id] || (sfxCache[item.id] = synthSfxAsset(item.id, item.dur));
  const sfxBox = document.getElementById('sfxLibList');
  if (sfxBox) {
    SFX_CATALOG.forEach(item => {
      const row = document.createElement('div');
      row.className = 'mc-bin-item';
      row.draggable = true;
      row.title = 'Drag straight onto Timeline or click + Add!';
      row.addEventListener('dragstart', ev => { ev.dataTransfer.setData('text/miacut-sfx', item.id); });
      row.innerHTML = `<div class="meta"><b>${item.name}</b><span>${item.cat} · ${item.dur.toFixed(1)}s · WAV</span></div><div class="mc-bin-act"><button type="button" class="prv" title="Preview Sound">▶</button><button type="button" class="add" title="Add to Audio Track at Playhead">+ Add</button></div>`;
      row.querySelector('.prv').onclick = () => {
        const asset = getSfx(item);
        const a = new Audio(asset.url); a.play().catch(() => {});
      };
      row.querySelector('.add').onclick = () => {
        pushUndo();
        const asset = getSfx(item);
        const a = makeLayerAudioEl(asset.url);
        const s = +Math.max(0, S.curTime).toFixed(2);
        S.layers.push({ id: S.nextLayerId++, type: 'audio', sfxId: item.id, label: item.name, mediaEl: a, peaks: asset.peaks, srcDur: asset.dur, srcOffset: 0, speed: 1, vol: 100, fadeIn: 0, fadeOut: 0, start: s, end: +(s + asset.dur).toFixed(2), x: 0.5, y: 0.5, scale: 1 });
        renderAllTimeline();
        document.getElementById('tlInfo').textContent = `🎵 Added "${item.name}" to Audio Track at ${fmtTc(s)}!`;
      };
      sfxBox.appendChild(row);
    });
  }

  document.getElementById('ovTopText').oninput = e => { S.topText = e.target.value; drawFrame(S.curTime); };
  document.getElementById('ovHandle').oninput = e => { S.handle = e.target.value; drawFrame(S.curTime); };
  document.getElementById('chkProgBar').onchange = e => { S.progBar = e.target.checked; drawFrame(S.curTime); };
  document.getElementById('chkSafeZone').onchange = e => { document.getElementById('safeOverlay').classList.toggle('show', e.target.checked); };

  // Build 16 Drag-and-Drop Transitions Library & 10 Stackable Video FX
  const transGrid = document.getElementById('transLibGrid');
  TRANS_LIB.forEach(tr => {
    const card = document.createElement('div');
    card.className = 'mc-tr-card';
    card.draggable = true;
    card.innerHTML = `<span>${tr.icon}</span><span>${tr.name}</span>`;
    card.addEventListener('dragstart', ev => {
      ev.dataTransfer.setData('text/miacut-trans', tr.id);
      document.getElementById('v1Track')?.classList.add('tr-dragging');
      document.getElementById('tlInfo').textContent = `Drop "${tr.name}" onto any glowing [+] junction between V1 clips!`;
    });
    card.addEventListener('dragend', () => {
      document.getElementById('v1Track')?.classList.remove('tr-dragging');
    });
    card.onclick = () => {
      pushUndo();
      S.cutTrans = tr.id;
      S.clips.forEach((c, idx) => { if (idx > 0) c.transIn = tr.id; });
      document.getElementById('tlInfo').textContent = `🎞️ Applied "${tr.name}" to all V1 cuts!`;
      renderAllTimeline(); drawFrame(S.curTime);
    };
    transGrid.appendChild(card);
  });
  document.getElementById('trDur').oninput = e => {
    S.trDur = parseFloat(e.target.value);
    document.getElementById('lblTrDur').textContent = S.trDur.toFixed(2) + 's';
  };

  const FX_LAYER_LIB = [
    { id: 'dip_from_black', name: '🌅 Dip from Black (Fade In)', dur: 1.5 },
    { id: 'dip_to_black', name: '🌑 Dip to Black (Fade Out)', dur: 1.5 },
    { id: 'shake', name: '📳 Balançar (Camera Shake)', dur: 2.5 },
    { id: 'blur', name: '🌫️ Desfocar (Motion Blur)', dur: 2.5 },
    { id: 'flash_w', name: '⚡ Flash White Hit', dur: 0.6 },
    { id: 'rgbSplit', name: '🌈 RGB Glitch Split', dur: 2.0 },
    { id: 'glow', name: '✨ Dream Gold Glow', dur: 3.0 },
    { id: 'scanlines', name: '📺 CRT Scanlines', dur: 3.0 },
    { id: 'grain', name: '🎞️ 35mm Film Grain', dur: 3.0 },
    { id: 'letterbox', name: '🎬 Cinema 2.39:1 Bars', dur: 4.0 },
    { id: 'invert', name: '🧪 Negative Flash', dur: 1.0 }
  ];
  const vfxGrid = document.getElementById('vfxGrid');
  FX_LAYER_LIB.forEach(fx => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'mc-chip'; b.textContent = '+ ' + fx.name;
    b.draggable = true;
    b.title = 'Drag straight onto Timeline anywhere — or click to add at playhead!';
    b.addEventListener('dragstart', ev => {
      ev.dataTransfer.setData('text/miacut-fx', fx.id);
      document.getElementById('tlInfo').textContent = `Drop "${fx.name}" anywhere on the Timeline!`;
    });
    b.onclick = () => {
      const s = +Math.max(0, S.curTime).toFixed(2);
      S.layers.push({ id: S.nextLayerId++, type: 'fx', fxId: fx.id, label: fx.name, start: s, end: +(s + fx.dur).toFixed(2), x: 0.5, y: 0.5, scale: 1 });
      S.selected = { type: 'layer', index: S.layers.length - 1 };
      document.getElementById('tlInfo').textContent = `✨ Added FX Layer "${fx.name}" at ${fmtTc(s)} — drag or resize its duration!`;
      renderAllTimeline(); drawFrame(S.curTime);
    };
    vfxGrid.appendChild(b);
  });

  // 8 Real Cinematic Looks & Visual Starter Kits (NEVER overrides your aspect ratio — applies real Grading + FX Layers!)
  const TPL_LIB = [
    { name: '🎬 Cinema 35mm Film', meta: 'Film LUT · 2.39:1 Bars · Dip In', lut: 'film35', bri: 102, con: 112, sat: 94, vig: 35, cap: 'cinema', fx: ['dip_from_black', 'letterbox', 'grain'] },
    { name: '🔥 Viral Podcast Pop', meta: 'OLED Punch · Hormozi Caps · Glow', lut: 'oled', bri: 105, con: 115, sat: 118, vig: 20, cap: 'hormozi', fx: ['glow'] },
    { name: '🎮 Cyber Gaming Hit', meta: 'Neon Cyber · RGB Split · Glitch', lut: 'cyber', bri: 104, con: 120, sat: 130, vig: 28, cap: 'neon', fx: ['rgbSplit'] },
    { name: '👑 Quiet Luxury Gold', meta: 'Warm Dream · Gold Glow · Fade In', lut: 'dream', bri: 103, con: 106, sat: 96, vig: 30, cap: 'minimal', fx: ['dip_from_black', 'glow'] },
    { name: '📼 Retro 90s VHS', meta: 'VHS Color · Scanlines · Grain', lut: 'vhs', bri: 98, con: 112, sat: 82, vig: 42, cap: 'crimson', fx: ['scanlines', 'grain'] },
    { name: '🖤 Noir Black & White', meta: 'High-Contrast B&W · Cinema Bars', lut: 'bw', bri: 102, con: 128, sat: 0, vig: 45, cap: 'cinema', fx: ['dip_from_black', 'letterbox'] },
    { name: '🌊 Teal & Orange Action', meta: 'Blockbuster Teal · Shake Hit', lut: 'teal', bri: 102, con: 116, sat: 115, vig: 30, cap: 'hormozi', fx: ['shake'] },
    { name: '✨ Clean Natural Reset', meta: 'Reset Color & Remove FX Layers', lut: 'none', bri: 100, con: 100, sat: 100, vig: 0, cap: 'minimal', fx: [] }
  ];
  const tplGrid = document.getElementById('tplGrid');
  TPL_LIB.forEach(tpl => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'mc-tpl-card';
    b.innerHTML = `<b>${tpl.name}</b><span>${tpl.meta}</span>`;
    b.onclick = () => {
      pushUndo();
      S.lut = tpl.lut; S.bri = tpl.bri; S.con = tpl.con; S.sat = tpl.sat; S.vig = tpl.vig; S.capStyle = tpl.cap;
      // Sync Color UI sliders & active LUT chip!
      const syncC = (id, lbl, val) => { const el = document.getElementById(id); if (el) el.value = val; const lb = document.getElementById(lbl); if (lb) lb.textContent = val + '%'; };
      syncC('fxBri', 'lblBri', S.bri); syncC('fxCon', 'lblCon', S.con); syncC('fxSat', 'lblSat', S.sat); syncC('fxVig', 'lblVig', S.vig);
      document.querySelectorAll('#lutGrid .mc-chip').forEach(x => x.classList.toggle('active', x.dataset.lut === S.lut));
      document.querySelectorAll('#capStyles .mc-chip').forEach(x => x.classList.toggle('active', x.dataset.cs === S.capStyle));
      // Remove previous template FX layers & add real FX layers for this cinematic look!
      S.layers = S.layers.filter(l => !(l.type === 'fx' && l._fromTpl));
      const pEnd = Math.max(4, getProjectEnd());
      tpl.fx.forEach(fxId => {
        const def = FX_LAYER_LIB.find(x => x.id === fxId);
        if (!def) return;
        const dur = (fxId === 'dip_from_black' || fxId === 'shake') ? Math.min(2.0, pEnd) : pEnd;
        S.layers.push({ id: S.nextLayerId++, type: 'fx', fxId, label: def.name, start: 0, end: +dur.toFixed(2), x: 0.5, y: 0.5, scale: 1, _fromTpl: true });
      });
      document.getElementById('tlInfo').textContent = `✨ Applied Cinematic Look: ${tpl.name} (kept your ${S.ratio} ratio)!`;
      renderAllTimeline(); drawFrame(S.curTime);
    };
    tplGrid.appendChild(b);
  });

  // 12 REAL CRISP SVG GRAPHIC STICKERS (Added as real draggable/resizable Timeline Layers with Pop Animation!)
  const makeSvgUri = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 120">${svg}</svg>`);
  const REAL_STICKERS = [
    { id: 'sub', name: '🔴 SUBSCRIBE', uri: makeSvgUri('<rect x="8" y="20" width="244" height="80" rx="18" fill="#e11d48" stroke="#fff" stroke-width="5"/><polygon points="44,44 44,76 72,60" fill="#fff"/><text x="155" y="70" text-anchor="middle" font-family="Arial Black,sans-serif" font-size="26" font-weight="900" fill="#fff">SUBSCRIBE</text>') },
    { id: 'like', name: '👍 LIKE', uri: makeSvgUri('<rect x="20" y="20" width="220" height="80" rx="40" fill="#2563eb" stroke="#fff" stroke-width="5"/><text x="130" y="72" text-anchor="middle" font-family="Arial Black,sans-serif" font-size="34" font-weight="900" fill="#fff">👍 LIKE!</text>') },
    { id: 'fire', name: '🔥 HOT / VIRAL', uri: makeSvgUri('<rect x="14" y="22" width="232" height="76" rx="18" fill="#09090b" stroke="#f59e0b" stroke-width="6"/><text x="130" y="72" text-anchor="middle" font-family="Arial Black,sans-serif" font-size="32" font-weight="900" fill="#fbbf24">🔥 VIRAL</text>') },
    { id: 'new', name: '✨ NEW DROP', uri: makeSvgUri('<rect x="18" y="22" width="224" height="76" rx="16" fill="#e8c97e" stroke="#09090b" stroke-width="5"/><text x="130" y="71" text-anchor="middle" font-family="Arial Black,sans-serif" font-size="30" font-weight="900" fill="#09090b">✨ NEW!</text>') },
    { id: 'arrow', name: '⬇️ ARROW', uri: makeSvgUri('<path d="M130 12 L130 88 M92 56 L130 98 L168 56" fill="none" stroke="#e8c97e" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>') },
    { id: 'check', name: '✅ VERIFIED', uri: makeSvgUri('<circle cx="130" cy="60" r="46" fill="#16a34a" stroke="#fff" stroke-width="6"/><path d="M106 62 L123 78 L156 44" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>') },
    { id: 'cross', name: '❌ NO / WRONG', uri: makeSvgUri('<circle cx="130" cy="60" r="46" fill="#dc2626" stroke="#fff" stroke-width="6"/><path d="M108 38 L152 82 M152 38 L108 82" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round"/>') },
    { id: 'warn', name: '⚠️ WARNING', uri: makeSvgUri('<polygon points="130,10 210,106 50,106" fill="#facc15" stroke="#09090b" stroke-width="7" stroke-linejoin="round"/><text x="130" y="92" text-anchor="middle" font-family="Arial Black,sans-serif" font-size="52" font-weight="900" fill="#09090b">!</text>') },
    { id: 'heart', name: '❤️ LOVE', uri: makeSvgUri('<path d="M130 102 C130 102 62 62 62 36 C62 18 78 10 96 10 C112 10 124 20 130 30 C136 20 148 10 164 10 C182 10 198 18 198 36 C198 62 130 102 130 102 Z" fill="#f43f5e" stroke="#fff" stroke-width="5"/>') },
    { id: 'bell', name: '🔔 NOTIFY', uri: makeSvgUri('<rect x="14" y="22" width="232" height="76" rx="38" fill="#18181b" stroke="#e8c97e" stroke-width="5"/><text x="130" y="71" text-anchor="middle" font-family="Arial Black,sans-serif" font-size="26" font-weight="900" fill="#e8c97e">🔔 TURN ON</text>') },
    { id: '100', name: '💯 100% FACT', uri: makeSvgUri('<rect x="20" y="18" width="220" height="84" rx="18" fill="#09090b" stroke="#4ade80" stroke-width="6"/><text x="130" y="72" text-anchor="middle" font-family="Arial Black,sans-serif" font-size="34" font-weight="900" fill="#4ade80">💯 FACT</text>') },
    { id: 'crown', name: '👑 VIP / PRO', uri: makeSvgUri('<polygon points="60,96 74,34 108,66 130,22 152,66 186,34 200,96" fill="#e8c97e" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>') }
  ];
  function addGraphicStickerLayer(stk, atSec) {
    const im = new Image();
    im.src = stk.uri;
    im.onload = () => {
      const s = +(atSec !== undefined ? atSec : Math.max(0, S.curTime)).toFixed(2);
      S.layers.push({ id: S.nextLayerId++, type: 'video', isImg: true, label: stk.name, mediaEl: im, thumb: stk.uri, alpha: 1, start: s, end: +(s + 3.5).toFixed(2), x: 0.5, y: 0.32, scale: 0.75, animIn: 'pop', animOut: 'fade', animDur: 0.35 });
      const ni = S.layers.length - 1;
      S.selected = { type: 'layer', index: ni };
      S.canvasSel = { kind: 'layer', idx: ni };
      renderAllTimeline(); drawFrame(S.curTime); syncLayerInspector();
      document.getElementById('tlInfo').textContent = `✨ Added Sticker "${stk.name}" on its own layer — drag & resize on monitor!`;
    };
  }
  const stkGrid = document.getElementById('stkGrid');
  REAL_STICKERS.forEach(stk => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'mc-stk-btn';
    b.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 6px;';
    b.draggable = true;
    b.title = 'Click or Drag onto Timeline/Monitor!';
    b.innerHTML = `<img src="${stk.uri}" alt="${stk.name}" style="height:34px;max-width:100%;object-fit:contain;pointer-events:none;" /><span style="font-size:10px;color:#d4d6da;">${stk.name}</span>`;
    b.addEventListener('dragstart', ev => { ev.dataTransfer.setData('text/miacut-stk', stk.id); });
    b.onclick = () => addGraphicStickerLayer(stk);
    stkGrid.appendChild(b);
  });
  document.getElementById('btnAddCustomStk').onclick = () => {
    const inp = document.getElementById('stkCustom');
    if (inp.value.trim()) {
      const txt = inp.value.trim().toUpperCase().slice(0, 22);
      const customUri = makeSvgUri(`<rect x="10" y="20" width="240" height="80" rx="18" fill="#09090b" stroke="#e8c97e" stroke-width="6"/><text x="130" y="70" text-anchor="middle" font-family="Arial Black,sans-serif" font-size="24" font-weight="900" fill="#e8c97e">${txt.replace(/[<>&]/g, '')}</text>`);
      addGraphicStickerLayer({ id: 'custom', name: txt, uri: customUri });
      inp.value = '';
    }
  };
  document.getElementById('btnClearStk').onclick = () => {
    S.stickers = [];
    S.layers = S.layers.filter(l => !(l.thumb && String(l.thumb).startsWith('data:image/svg+xml')));
    renderAllTimeline(); drawFrame(S.curTime);
  };

  // Live Inline Layer & V1 Clip Inspector Controls
  const getCurLayerIdx = () => (S.selected && S.selected.type === 'layer') ? S.selected.index : (S.canvasSel && S.canvasSel.kind === 'layer' ? S.canvasSel.idx : -1);
  const getCurEditableObj = () => {
    const li = getCurLayerIdx();
    if (li >= 0 && S.layers[li]) return S.layers[li];
    const ci = (S.selected && S.selected.type === 'clip') ? S.selected.index : (S.canvasSel && S.canvasSel.kind === 'clip' ? S.canvasSel.idx : -1);
    if (ci >= 0 && S.clips[ci]) return S.clips[ci];
    return null;
  };
  document.getElementById('liText').oninput = e => {
    const i = getCurLayerIdx(); if (i < 0) return;
    S.layers[i].text = e.target.value; renderExtraLayers(); drawFrame(S.curTime); scheduleSave();
  };
  document.getElementById('liColor').oninput = e => {
    const i = getCurLayerIdx(); if (i < 0) return;
    S.layers[i].color = e.target.value; drawFrame(S.curTime); scheduleSave();
  };
  document.getElementById('liScale').oninput = e => {
    const obj = getCurEditableObj(); if (!obj) return;
    obj.scale = parseFloat(e.target.value);
    const ls = document.getElementById('lblLiScale'); if (ls) ls.textContent = Math.round(obj.scale * 100) + '%';
    if (obj.kfs && obj.kfs.length) { upsertLayerKeyframe(obj, S.curTime); renderExtraLayers(); }
    drawFrame(S.curTime); scheduleSave();
  };
  document.getElementById('liRot').oninput = e => {
    const obj = getCurEditableObj(); if (!obj) return;
    obj.rot = parseFloat(e.target.value);
    const lrl = document.getElementById('lblLiRot'); if (lrl) lrl.textContent = Math.round(obj.rot) + '°';
    if (obj.kfs && obj.kfs.length) { upsertLayerKeyframe(obj, S.curTime); renderExtraLayers(); }
    drawFrame(S.curTime); scheduleSave();
  };
  document.getElementById('liAlpha').oninput = e => {
    const obj = getCurEditableObj(); if (!obj) return;
    obj.alpha = parseFloat(e.target.value);
    const la = document.getElementById('lblLiAlpha'); if (la) la.textContent = Math.round(obj.alpha * 100) + '%';
    if (obj.kfs && obj.kfs.length) { upsertLayerKeyframe(obj, S.curTime); renderExtraLayers(); }
    drawFrame(S.curTime); scheduleSave();
  };
  document.getElementById('liRot0').onclick = () => { const obj = getCurEditableObj(); if (!obj) return; obj.rot = 0; syncLayerInspector(); drawFrame(S.curTime); scheduleSave(); };
  document.getElementById('liRot90').onclick = () => { const obj = getCurEditableObj(); if (!obj) return; obj.rot = (((obj.rot || 0) + 90 + 180) % 360) - 180; syncLayerInspector(); drawFrame(S.curTime); scheduleSave(); };
  document.getElementById('liFlipH').onclick = () => { const obj = getCurEditableObj(); if (!obj) return; obj.flipH = !obj.flipH; syncLayerInspector(); drawFrame(S.curTime); scheduleSave(); };
  document.getElementById('liResetTf').onclick = () => { const obj = getCurEditableObj(); if (!obj) return; Object.assign(obj, { x: 0.5, y: 0.5, scale: 1, rot: 0, alpha: 1, flipH: false, blend: 'source-over' }); syncLayerInspector(); drawFrame(S.curTime); scheduleSave(); };
  document.getElementById('liBlend').onchange = e => { const obj = getCurEditableObj(); if (!obj) return; obj.blend = e.target.value; drawFrame(S.curTime); scheduleSave(); };
  document.getElementById('liAnimIn').onchange = e => { const obj = getCurEditableObj(); if (!obj) return; obj.animIn = e.target.value; drawFrame(S.curTime); scheduleSave(); };
  document.getElementById('liAnimOut').onchange = e => { const obj = getCurEditableObj(); if (!obj) return; obj.animOut = e.target.value; drawFrame(S.curTime); scheduleSave(); };
  document.getElementById('liAnimDur').oninput = e => { const obj = getCurEditableObj(); if (!obj) return; obj.animDur = parseFloat(e.target.value); document.getElementById('lblLiAnimDur').textContent = obj.animDur.toFixed(1) + 's'; drawFrame(S.curTime); scheduleSave(); };
  const getCurAudioObj = () => {
    if (S.selected && S.selected.type === 'aclip') return S.audioClips[S.selected.index] || null;
    if (S.selected && S.selected.type === 'layer' && S.layers[S.selected.index]?.type === 'audio') return S.layers[S.selected.index];
    const ci = (S.selected && S.selected.type === 'clip') ? S.selected.index : (S.canvasSel && S.canvasSel.kind === 'clip' ? S.canvasSel.idx : -1);
    if (ci >= 0 && S.clips[ci] && S.audioLinked) return S.clips[ci];
    return null;
  };
  const getCurSpeedObj = () => {
    if (S.selected && S.selected.type === 'aclip') return { obj: S.audioClips[S.selected.index], kind: 'aclip', idx: S.selected.index };
    const li = getCurLayerIdx();
    if (li >= 0 && S.layers[li] && !S.layers[li].isImg && (S.layers[li].type === 'video' || S.layers[li].type === 'audio')) return { obj: S.layers[li], kind: 'layer', idx: li };
    const ci = (S.selected && S.selected.type === 'clip') ? S.selected.index : (S.canvasSel && S.canvasSel.kind === 'clip' ? S.canvasSel.idx : -1);
    if (ci >= 0 && S.clips[ci]) return { obj: S.clips[ci], kind: 'clip', idx: ci };
    return null;
  };
  const applyClipSpeed = (rawVal) => {
    const ref = getCurSpeedObj();
    if (!ref || !ref.obj) return;
    const { obj, kind } = ref;
    const oldSp = obj.speed || 1;
    const newSp = Math.max(0.5, Math.min(2.0, +parseFloat(rawVal).toFixed(2)));
    if (Math.abs(newSp - oldSp) < 0.005) return;
    const curSrcSpan = Math.max(0.2, (obj.end - obj.start) * oldSp);
    let newDur = Math.max(0.25, curSrcSpan / newSp);
    const maxSrc = getMaxClipDuration(obj, kind === 'layer' ? 'layer' : 'clip');
    if (maxSrc !== Infinity) {
      newDur = Math.min(newDur, Math.max(0.25, (maxSrc - (obj.srcOffset || 0)) / newSp));
    }
    // Prevent non-overlap track collision when slowing down a clip that sits before another clip
    if (kind === 'clip' || kind === 'aclip') {
      const arr = kind === 'clip' ? S.clips : S.audioClips;
      const next = arr.filter(x => x !== obj && x.start >= obj.end - 0.02).sort((a, b) => a.start - b.start)[0];
      if (next) newDur = Math.min(newDur, Math.max(0.25, next.start - obj.start));
    }
    obj.speed = newSp;
    obj.end = +(obj.start + newDur).toFixed(2);
    if (kind === 'layer' && obj.linkId && obj.linked) {
      const p = S.layers.find(x => x !== obj && x.linkId === obj.linkId && x.linked);
      if (p) { p.speed = newSp; p.end = obj.end; }
    }
    if (obj.end > S.duration) { S.duration = +(obj.end + 1).toFixed(2); S.trimOut = S.duration; }
    const spLbl = document.getElementById('lblLiSpeed'); if (spLbl) spLbl.textContent = newSp.toFixed(2) + '×';
    const spInp = document.getElementById('liSpeed'); if (spInp) spInp.value = newSp;
    document.querySelectorAll('#liSpeedChips button').forEach(b => b.classList.toggle('active', Math.abs(parseFloat(b.dataset.sp) - newSp) < 0.02));
    renderAllTimeline(); seekTo(S.curTime); scheduleSave();
  };
  const liSpInp = document.getElementById('liSpeed');
  if (liSpInp) liSpInp.onchange = e => { pushUndo(); applyClipSpeed(e.target.value); };
  if (liSpInp) liSpInp.oninput = e => { const lb = document.getElementById('lblLiSpeed'); if (lb) lb.textContent = parseFloat(e.target.value).toFixed(2) + '×'; };
  document.querySelectorAll('#liSpeedChips button').forEach(b => {
    b.onclick = () => { pushUndo(); applyClipSpeed(b.dataset.sp); };
  });

  document.getElementById('liVol').oninput = e => {
    const a = getCurAudioObj(); if (!a) return;
    a.vol = +e.target.value;
    document.getElementById('lblLiVol').textContent = a.vol + '%';
    syncA1AudioAt(S.curTime, S.playing);
    renderA1AudioClips();
    scheduleSave();
  };
  document.getElementById('liFadeIn').oninput = e => { const a = getCurAudioObj(); if (!a) return; a.fadeIn = parseFloat(e.target.value); document.getElementById('lblLiFadeIn').textContent = a.fadeIn.toFixed(1) + 's'; scheduleSave(); };
  document.getElementById('liFadeOut').oninput = e => { const a = getCurAudioObj(); if (!a) return; a.fadeOut = parseFloat(e.target.value); document.getElementById('lblLiFadeOut').textContent = a.fadeOut.toFixed(1) + 's'; scheduleSave(); };
  const btnCloseInsp = document.getElementById('btnCloseInsp');
  if (btnCloseInsp) btnCloseInsp.onclick = () => {
    S.selected = null; S.canvasSel = null;
    syncLayerInspector(); renderAllTimeline(); drawFrame(S.curTime);
  };
  document.getElementById('liKf').onclick = () => {
    const obj = getCurEditableObj(); if (!obj) return;
    upsertLayerKeyframe(obj, S.curTime);
    document.getElementById('tlInfo').textContent = `◆ Keyframe set at ${fmtTc(S.curTime)}! Move playhead & drag/scale/rotate to animate.`;
    renderAllTimeline(); drawFrame(S.curTime); scheduleSave();
  };
  document.getElementById('liKfClr').onclick = () => {
    const obj = getCurEditableObj(); if (!obj) return;
    obj.kfs = [];
    renderAllTimeline(); drawFrame(S.curTime); scheduleSave();
  };
  document.getElementById('liFront').onclick = () => { const i = getCurLayerIdx(); if (i >= 0) moveLayer(i, 1); };
  document.getElementById('liBack').onclick = () => { const i = getCurLayerIdx(); if (i >= 0) moveLayer(i, -1); };
  document.getElementById('liDel').onclick = () => deleteSelected();

  // Instant Text Layer Popup Editor (Double-click text on canvas/timeline, click ✏️, or + Text!)
  let teLayerIdx = -1;
  function openTextEditModal(idx) {
    const l = S.layers[idx];
    if (!l || l.type !== 'text') return;
    teLayerIdx = idx;
    S.selected = { type: 'layer', index: idx };
    S.canvasSel = { kind: 'layer', idx };
    const inp = document.getElementById('teInput');
    const col = document.getElementById('teColor');
    const sc = document.getElementById('teScale');
    const scl = document.getElementById('teScaleLbl');
    inp.value = l.text || '';
    col.value = l.color || '#ffffff';
    sc.value = l.scale || 1;
    if (scl) scl.textContent = Math.round((l.scale || 1) * 100) + '%';
    document.getElementById('textEditModal').classList.add('show');
    setTimeout(() => { inp.focus(); inp.select(); }, 30);
  }
  function closeTextEditModal() {
    document.getElementById('textEditModal').classList.remove('show');
    teLayerIdx = -1;
  }
  document.getElementById('teScale').oninput = e => {
    const v = parseFloat(e.target.value);
    document.getElementById('teScaleLbl').textContent = Math.round(v * 100) + '%';
    if (teLayerIdx >= 0 && S.layers[teLayerIdx]) { S.layers[teLayerIdx].scale = v; drawFrame(S.curTime); }
  };
  document.getElementById('teColor').oninput = e => {
    if (teLayerIdx >= 0 && S.layers[teLayerIdx]) { S.layers[teLayerIdx].color = e.target.value; drawFrame(S.curTime); }
  };
  document.getElementById('teInput').oninput = e => {
    if (teLayerIdx >= 0 && S.layers[teLayerIdx]) { S.layers[teLayerIdx].text = e.target.value; drawFrame(S.curTime); }
  };
  document.getElementById('btnTeSave').onclick = () => {
    if (teLayerIdx >= 0 && S.layers[teLayerIdx]) {
      const l = S.layers[teLayerIdx];
      l.text = document.getElementById('teInput').value || 'TEXT';
      l.color = document.getElementById('teColor').value;
      l.scale = parseFloat(document.getElementById('teScale').value);
      renderAllTimeline(); drawFrame(S.curTime); syncLayerInspector(); scheduleSave();
    }
    closeTextEditModal();
  };
  document.getElementById('btnTeCancel').onclick = closeTextEditModal;
  document.getElementById('teInput').addEventListener('keydown', e => {
    if (e.key === 'Escape') closeTextEditModal();
    else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') document.getElementById('btnTeSave').click();
  });

  // + Add Independent Text / Video-Img / Audio Layers (persisted cleanly via v13 Media Bin!)
  document.getElementById('btnAddTextLayer').onclick = () => {
    pushUndo();
    const s = +Math.max(0, S.curTime).toFixed(2);
    const e = +(s + 4).toFixed(2);
    S.layers.push({ id: S.nextLayerId++, type: 'text', label: 'Text', text: 'YOUR TEXT HERE', color: '#ffffff', alpha: 1, start: s, end: e, x: 0.5, y: 0.25, scale: 1 });
    const ni = S.layers.length - 1;
    S.selected = { type: 'layer', index: ni };
    S.canvasSel = { kind: 'layer', idx: ni };
    renderAllTimeline(); drawFrame(S.curTime); syncLayerInspector();
    openTextEditModal(ni);
  };
  document.getElementById('inpAddVidLayer').onchange = async (ev) => {
    const f = ev.target.files[0]; if (!f) return; ev.target.value = '';
    const item = await registerMediaFile(f);
    if (item) addBinItemAsLayer(item);
  };
  document.getElementById('inpAddAudLayer').onchange = async (ev) => {
    const f = ev.target.files[0]; if (!f) return; ev.target.value = '';
    const item = await registerMediaFile(f);
    if (item) {
      addBinItemAsLayer(item);
      document.getElementById('tlInfo').textContent = `🎵 Added Audio Layer "${f.name}" at ${fmtTc(S.curTime)}!`;
    }
  };

  // UNIFIED PIXEL-ACCURATE CANVAS DRAG, 4-CORNER RESIZE & ROTATE (CapCut / Canva Class — Zero 9:16 Distortion!)
  function getCanvasTargetObj(sel) {
    if (!sel) return null;
    if (sel.kind === 'sticker') return S.stickers[sel.idx] || null;
    if (sel.kind === 'layer') return S.layers[sel.idx] || null;
    if (sel.kind === 'clip') return S.clips[sel.idx] || null;
    return S.elPos[sel.kind] || null;
  }
  function getTargetBoxPx(sel, obj) {
    const cx = (obj._rx !== undefined ? obj._rx : obj.x) * S.w;
    const cy = (obj._ry !== undefined ? obj._ry : obj.y) * S.h;
    const rotRad = ((obj._rrot !== undefined ? obj._rrot : (obj.rot || 0)) * Math.PI) / 180;
    const bw = obj._bw || ((sel.kind === 'wave' ? S.w * 0.46 : (sel.kind === 'cap' ? S.w * 0.62 : S.w * 0.30)) * (obj.scale || 1));
    const bh = obj._bh || ((sel.kind === 'cutout' ? S.h * 0.42 : 96) * (obj.scale || 1));
    return { cx, cy, bw, bh, rotRad };
  }
  function toLocalPx(px, py, box) {
    const dx = px - box.cx, dy = py - box.cy;
    const c = Math.cos(-box.rotRad), s = Math.sin(-box.rotRad);
    return { lx: dx * c - dy * s, ly: dx * s + dy * c };
  }
  function hitTestSelectedHandles(px, py, sel, obj) {
    const box = getTargetBoxPx(sel, obj);
    const { lx, ly } = toLocalPx(px, py, box);
    // Big generous hitboxes in real canvas pixels (matching clamped knobY!)
    const knobY = (box.cy - box.bh / 2 - 42 < 24) ? (-box.bh / 2 + 28) : (-box.bh / 2 - 42);
    if (Math.hypot(lx, ly - knobY) <= 34) return { mode: 'rotate', box };
    const corners = [
      { id: 'tl', x: -box.bw / 2, y: -box.bh / 2, cur: 'nwse-resize' },
      { id: 'tr', x:  box.bw / 2, y: -box.bh / 2, cur: 'nesw-resize' },
      { id: 'bl', x: -box.bw / 2, y:  box.bh / 2, cur: 'nesw-resize' },
      { id: 'br', x:  box.bw / 2, y:  box.bh / 2, cur: 'nwse-resize' }
    ];
    for (const cn of corners) {
      if (Math.hypot(lx - cn.x, ly - cn.y) <= 28) return { mode: 'resize', corner: cn, box };
    }
    return null;
  }
  function getCanvasCandidatesTopFirst() {
    const list = [];
    // Topmost rendered elements first (reverse order of drawFrame!)
    for (let i = S.stickers.length - 1; i >= 0; i--) list.push({ sel: { kind: 'sticker', idx: i }, obj: S.stickers[i] });
    for (let i = S.layers.length - 1; i >= 0; i--) {
      const l = S.layers[i];
      if (!l.hidden && (l.type === 'text' || l.type === 'video') && S.curTime >= l.start && S.curTime <= l.end) {
        list.push({ sel: { kind: 'layer', idx: i }, obj: l });
      }
    }
    if (S.cues.length) list.push({ sel: { kind: 'cap' }, obj: S.elPos.cap });
    if (S.waveBar) list.push({ sel: { kind: 'wave' }, obj: S.elPos.wave });
    if (S.topText.trim()) list.push({ sel: { kind: 'hook' }, obj: S.elPos.hook });
    if (S.pipCutout) list.push({ sel: { kind: 'cutout' }, obj: S.elPos.cutout });
    // Main V1 active video clip is ALSO selectable, resizable & rotatable directly on the monitor!
    if (!S.v1Hidden && S.mode === 'video') {
      const ci = S.clips.findIndex(c => S.curTime >= c.start && S.curTime <= c.end);
      if (ci >= 0) {
        const c = S.clips[ci];
        if (c.x === undefined) c.x = 0.5;
        if (c.y === undefined) c.y = 0.5;
        if (c.scale === undefined) c.scale = 1;
        list.push({ sel: { kind: 'clip', idx: ci }, obj: c });
      }
    }
    return list;
  }

  let cDrag = null;
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * S.w;
    const py = ((e.clientY - r.top) / r.height) * S.h;

    // 1. Check Rotate & 4 Corner Resize handles of selected element FIRST (pixel-exact!)
    if (S.canvasSel) {
      const cur = getCanvasTargetObj(S.canvasSel);
      if (cur && !cur.hidden && !cur.locked) {
        const hh = hitTestSelectedHandles(px, py, S.canvasSel, cur);
        if (hh) {
          const startDist = Math.max(20, Math.hypot(px - hh.box.cx, py - hh.box.cy));
          cDrag = {
            sel: S.canvasSel, mode: hh.mode,
            startPx: px, startPy: py, startDist,
            origX: cur.x, origY: cur.y, origS: cur.scale || 1
          };
          drawFrame(S.curTime);
          return;
        }
      }
    }

    // 2. Exact rotated bounding-box hit-test (topmost layer wins!)
    const cands = getCanvasCandidatesTopFirst();
    let hit = null;
    for (const c of cands) {
      const box = getTargetBoxPx(c.sel, c.obj);
      const { lx, ly } = toLocalPx(px, py, box);
      if (Math.abs(lx) <= box.bw / 2 + 16 && Math.abs(ly) <= box.bh / 2 + 16) { hit = c; break; }
    }
    if (hit) {
      if (hit.obj.locked) {
        document.getElementById('tlInfo').textContent = '🔒 Layer is locked — unlock 🔒 on timeline to move/edit!';
        return;
      }
      S.canvasSel = hit.sel;
      if (hit.sel.kind === 'layer') S.selected = { type: 'layer', index: hit.sel.idx };
      else if (hit.sel.kind === 'clip') S.selected = { type: 'clip', index: hit.sel.idx };
      cDrag = {
        sel: hit.sel, mode: 'move',
        startPx: px, startPy: py, startDist: 100,
        origX: hit.obj.x, origY: hit.obj.y, origS: hit.obj.scale || 1
      };
      document.getElementById('tlInfo').textContent = `🖐️ Drag to move · Any ⚪ corner to resize · Top ↻ knob to rotate!`;
      syncLayerInspector();
      drawFrame(S.curTime);
    } else {
      S.canvasSel = null;
      syncLayerInspector();
      drawFrame(S.curTime);
    }
  });

  window.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * S.w;
    const py = ((e.clientY - r.top) / r.height) * S.h;

    if (!cDrag) {
      // Dynamic cursor feedback on hover (grab / resize / move)
      if (e.target === canvas) {
        let curStyle = 'default';
        if (S.canvasSel) {
          const cur = getCanvasTargetObj(S.canvasSel);
          if (cur && !cur.hidden && !cur.locked) {
            const hh = hitTestSelectedHandles(px, py, S.canvasSel, cur);
            if (hh) curStyle = hh.mode === 'rotate' ? 'grab' : hh.corner.cur;
          }
        }
        if (curStyle === 'default') {
          for (const c of getCanvasCandidatesTopFirst()) {
            const box = getTargetBoxPx(c.sel, c.obj);
            const { lx, ly } = toLocalPx(px, py, box);
            if (Math.abs(lx) <= box.bw / 2 + 12 && Math.abs(ly) <= box.bh / 2 + 12) { curStyle = 'move'; break; }
          }
        }
        canvas.style.cursor = curStyle;
      }
      return;
    }

    const obj = getCanvasTargetObj(cDrag.sel);
    if (!obj) return;
    if (cDrag.mode === 'move') {
      let nx = Math.max(0.02, Math.min(0.98, cDrag.origX + (px - cDrag.startPx) / S.w));
      let ny = Math.max(0.02, Math.min(0.98, cDrag.origY + (py - cDrag.startPy) / S.h));
      // Soft center-screen magnetic snap (CapCut / Canva feel!)
      if (Math.abs(nx - 0.5) < 0.018) nx = 0.5;
      if (Math.abs(ny - 0.5) < 0.018) ny = 0.5;
      obj.x = nx; obj.y = ny;
    } else if (cDrag.mode === 'rotate') {
      const cx = (obj._rx !== undefined ? obj._rx : obj.x) * S.w;
      const cy = (obj._ry !== undefined ? obj._ry : obj.y) * S.h;
      let deg = Math.atan2(py - cy, px - cx) * (180 / Math.PI) + 90;
      deg = ((deg + 180) % 360 + 360) % 360 - 180;
      // Soft magnetic snap to 0°, ±90°, ±180°
      for (const sAng of [-180, -90, 0, 90, 180]) {
        if (Math.abs(deg - sAng) < 4) { deg = sAng; break; }
      }
      obj.rot = Math.round(deg);
      const lr = document.getElementById('liRot'); if (lr) lr.value = obj.rot;
      const lrl = document.getElementById('lblLiRot'); if (lrl) lrl.textContent = obj.rot + '°';
    } else if (cDrag.mode === 'resize') {
      const cx = (obj._rx !== undefined ? obj._rx : obj.x) * S.w;
      const cy = (obj._ry !== undefined ? obj._ry : obj.y) * S.h;
      const curDist = Math.max(15, Math.hypot(px - cx, py - cy));
      obj.scale = Math.max(0.2, Math.min(3.5, +(cDrag.origS * (curDist / cDrag.startDist)).toFixed(2)));
      const ls = document.getElementById('liScale'); if (ls) ls.value = obj.scale;
      const lsl = document.getElementById('lblLiScale'); if (lsl) lsl.textContent = Math.round(obj.scale * 100) + '%';
    }
    if (cDrag.sel.kind === 'layer' && obj.kfs && obj.kfs.length) {
      upsertLayerKeyframe(obj, S.curTime);
      renderExtraLayers();
    }
    drawFrame(S.curTime);
  });
  window.addEventListener('pointerup', () => {
    if (cDrag) { cDrag = null; drawFrame(S.curTime); scheduleSave(); }
  });
  // Allow dragging a Sticker directly onto the Video Preview Monitor!
  canvas.addEventListener('dragover', e => { if (e.dataTransfer.types.includes('text/miacut-stk')) e.preventDefault(); });
  canvas.addEventListener('drop', e => {
    const stkId = e.dataTransfer.getData('text/miacut-stk');
    if (!stkId) return;
    e.preventDefault(); e.stopPropagation();
    const stk = REAL_STICKERS.find(x => x.id === stkId);
    if (!stk) return;
    const r = canvas.getBoundingClientRect();
    const nx = Math.max(0.08, Math.min(0.92, (e.clientX - r.left) / r.width));
    const ny = Math.max(0.08, Math.min(0.92, (e.clientY - r.top) / r.height));
    const im = new Image(); im.src = stk.uri;
    im.onload = () => {
      const s = +Math.max(0, S.curTime).toFixed(2);
      S.layers.push({ id: S.nextLayerId++, type: 'video', isImg: true, label: stk.name, mediaEl: im, thumb: stk.uri, alpha: 1, start: s, end: +(s + 3.5).toFixed(2), x: nx, y: ny, scale: 0.75, animIn: 'pop', animOut: 'fade', animDur: 0.35 });
      const ni = S.layers.length - 1;
      S.selected = { type: 'layer', index: ni }; S.canvasSel = { kind: 'layer', idx: ni };
      renderAllTimeline(); drawFrame(S.curTime); syncLayerInspector();
    };
  });
  canvas.addEventListener('dblclick', (e) => {
    const r = canvas.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * S.w;
    const py = ((e.clientY - r.top) / r.height) * S.h;
    for (let i = S.layers.length - 1; i >= 0; i--) {
      const l = S.layers[i];
      if (!l.hidden && l.type === 'text' && S.curTime >= l.start && S.curTime <= l.end) {
        const box = getTargetBoxPx({ kind: 'layer', idx: i }, l);
        const { lx, ly } = toLocalPx(px, py, box);
        if (Math.abs(lx) <= box.bw / 2 + 20 && Math.abs(ly) <= box.bh / 2 + 20) {
          openTextEditModal(i);
          return;
        }
      }
    }
  });
  canvas.addEventListener('wheel', (e) => {
    if (!S.canvasSel) return;
    e.preventDefault();
    const obj = getCanvasTargetObj(S.canvasSel);
    if (!obj) return;
    obj.scale = Math.max(0.35, Math.min(2.6, +((obj.scale || 1) + (e.deltaY < 0 ? 0.08 : -0.08)).toFixed(2)));
    drawFrame(S.curTime); scheduleSave();
  }, { passive: false });

  // 1-Click AutoCut Dead Silences (Multi-Clip v13 aware — preserves mediaId, srcOffset & closes silent gaps!)
  document.getElementById('btnAutoCut').onclick = () => {
    const validClips = S.clips.filter(c => (getClipMedia(c)?.peaks) || S.wavePeaks).slice().sort((a, b) => a.start - b.start);
    if (!validClips.length) {
      document.getElementById('tlInfo').textContent = '⚠️ Load a real video with audio first so MIACUT can detect silent pauses!';
      return;
    }
    pushUndo();
    const thresh = 0.12;
    const outSegs = [];
    let cursorT = validClips[0].start;
    validClips.forEach(c => {
      const m = getClipMedia(c);
      const peaks = (m && m.peaks) || S.wavePeaks;
      const totalSrcDur = (m && m.duration) || c.srcDur || S.duration;
      if (!peaks || !peaks.length || !totalSrcDur) {
        const d = c.end - c.start;
        outSegs.push({ ...cleanForSave(c), start: +cursorT.toFixed(2), end: +(cursorT + d).toFixed(2) });
        cursorT += d;
        return;
      }
      const sp = c.speed || 1;
      const cOff = c.srcOffset || 0;
      const cSrcSpan = Math.min(totalSrcDur - cOff, (c.end - c.start) * sp);
      const secPerBucket = totalSrcDur / peaks.length;
      const i0 = Math.max(0, Math.floor(cOff / secPerBucket));
      const i1 = Math.min(peaks.length, Math.ceil((cOff + cSrcSpan) / secPerBucket));
      let inSeg = false, sSrcStart = cOff;
      const pushSeg = (srcA, srcB) => {
        const tlLen = (srcB - srcA) / sp;
        if (tlLen < 0.4) return;
        const baseName = String(c.label || 'Clip').replace(/ #\d+$/, '');
        outSegs.push({
          ...cleanForSave(c),
          id: S.nextClipId++,
          label: `${baseName} #${outSegs.length + 1}`,
          start: +cursorT.toFixed(2),
          end: +(cursorT + tlLen).toFixed(2),
          srcOffset: +srcA.toFixed(2),
          srcDur: totalSrcDur,
          transIn: 'none'
        });
        cursorT += tlLen;
      };
      for (let i = i0; i < i1; i++) {
        const loud = peaks[i] >= thresh;
        if (loud && !inSeg) {
          inSeg = true;
          sSrcStart = Math.max(cOff, i * secPerBucket - 0.10);
        } else if (!loud && inSeg) {
          const sSrcEnd = Math.min(cOff + cSrcSpan, i * secPerBucket + 0.10);
          pushSeg(sSrcStart, sSrcEnd);
          inSeg = false;
        }
      }
      if (inSeg) pushSeg(sSrcStart, cOff + cSrcSpan);
    });

    if (outSegs.length) {
      S.clips = outSegs;
      document.getElementById('tlInfo').textContent = `✂️ AutoCut kept ${outSegs.length} speech segments & ripple-closed silent pauses!`;
      renderAllTimeline(); seekTo(outSegs[0].start);
    } else {
      S.undoStack.pop();
      document.getElementById('tlInfo').textContent = '✓ Audio is below threshold or already continuous — no cuts applied!';
    }
  };

  // Studio Voice Enhancer Toggle
  document.getElementById('chkVoicePro').onchange = (e) => {
    S.voicePro = e.target.checked;
    if (S.vidBus && S.hpNode && S.analyser) {
      try {
        S.vidBus.disconnect();
        S.vidBus.connect(S.voicePro ? S.hpNode : S.analyser);
      } catch (err) {}
    }
    scheduleSave();
  };

  const a1Mute = document.getElementById('a1MuteBtn');
  if (a1Mute) {
    a1Mute.addEventListener('pointerdown', e => e.stopPropagation());
    a1Mute.onclick = (e) => {
      e.stopPropagation();
      S.muted = !S.muted;
      a1Mute.textContent = S.muted ? '🔇' : '🔊';
      // Mute ONLY A1/V1 dialogue bus — A2+ Music & SFX tracks keep playing independently!
      if (S.vidBus) S.vidBus.gain.value = S.muted ? 0 : (parseFloat(document.getElementById('volVid')?.value || 100) / 100);
      syncA1AudioAt(S.curTime, S.playing);
      waveCache.clear();
      renderAllTimeline();
    };
  }
  const a1Link = document.getElementById('a1LinkBtn');
  if (a1Link) {
    a1Link.addEventListener('pointerdown', e => e.stopPropagation());
    a1Link.onclick = (e) => {
      e.stopPropagation();
      pushUndo();
      S.audioLinked = !S.audioLinked;
      a1Link.textContent = S.audioLinked ? '🔗' : '🔓';
      a1Link.style.color = S.audioLinked ? 'var(--gold)' : '#4ade80';
      if (!S.audioLinked) {
        S.audioClips = S.clips.map(c => ({
          id: c.id + 1000, label: c.label, start: c.start, end: c.end,
          srcOffset: c.srcOffset || 0, srcDur: c.srcDur, mediaId: c.mediaId,
          speed: c.speed || 1, vol: c.vol ?? 100, fadeIn: c.fadeIn || 0, fadeOut: c.fadeOut || 0
        }));
        document.getElementById('tlInfo').textContent = '🔓 Audio UNLINKED from V1! Drag, trim, split (S) or delete A1 audio independently.';
      } else {
        document.getElementById('tlInfo').textContent = '🔗 Audio LINKED to V1 clips again!';
      }
      syncA1AudioAt(S.curTime, S.playing);
      renderAllTimeline();
    };
  }

  // Collapsible Left Panel (‹ / ›) + Monitor Zoom & Hand Pan Tool (↖ Select vs ✋ Hand)!
  const btnTL = document.getElementById('btnToggleLeft');
  if (btnTL) btnTL.onclick = () => {
    const app = document.querySelector('.mc-app');
    const col = app.classList.toggle('left-collapsed');
    btnTL.textContent = col ? '›' : '‹';
  };
  let monZoom = 1, monPanX = 0, monPanY = 0, canvasTool = 'select', handDrag = null;
  const applyMonZoom = () => {
    canvas.style.transform = (monZoom === 1 && !monPanX && !monPanY) ? '' : `translate(${monPanX}px, ${monPanY}px) scale(${monZoom})`;
    canvas.style.transformOrigin = 'center center';
    document.getElementById('btnMonFit').textContent = monZoom === 1 ? 'Fit' : Math.round(monZoom * 100) + '%';
  };
  const setCanvasTool = (mode) => {
    canvasTool = mode;
    document.getElementById('btnToolSelect')?.classList.toggle('active', mode === 'select');
    document.getElementById('btnToolHand')?.classList.toggle('active', mode === 'hand');
    canvas.style.cursor = mode === 'hand' ? 'grab' : 'default';
  };
  document.getElementById('btnToolSelect')?.addEventListener('click', () => setCanvasTool('select'));
  document.getElementById('btnToolHand')?.addEventListener('click', () => setCanvasTool('hand'));
  canvas.addEventListener('pointerdown', (e) => {
    if (canvasTool === 'hand' || e.altKey) {
      e.stopImmediatePropagation();
      handDrag = { sx: e.clientX, sy: e.clientY, ox: monPanX, oy: monPanY };
      canvas.style.cursor = 'grabbing';
    }
  }, true);
  window.addEventListener('pointermove', (e) => {
    if (!handDrag) return;
    monPanX = handDrag.ox + (e.clientX - handDrag.sx);
    monPanY = handDrag.oy + (e.clientY - handDrag.sy);
    applyMonZoom();
  });
  window.addEventListener('pointerup', () => {
    if (handDrag) { handDrag = null; canvas.style.cursor = canvasTool === 'hand' ? 'grab' : 'default'; }
  });
  document.getElementById('btnMonIn').onclick = () => { monZoom = Math.min(2.25, +(monZoom + 0.25).toFixed(2)); applyMonZoom(); };
  document.getElementById('btnMonOut').onclick = () => { monZoom = Math.max(0.5, +(monZoom - 0.25).toFixed(2)); applyMonZoom(); };
  document.getElementById('btnMonFit').onclick = () => { monZoom = 1; monPanX = 0; monPanY = 0; applyMonZoom(); };

  // Pro Right-Click Context Menu on Timeline Clips & Layers!
  const ctxMenu = document.getElementById('mcCtxMenu');
  const hideCtx = () => ctxMenu && ctxMenu.classList.remove('show');
  window.addEventListener('click', hideCtx);
  mcTracks.addEventListener('contextmenu', (e) => {
    const seg = e.target.closest('.mc-vclip, .mc-lseg, .mc-sub-seg');
    if (!seg || !ctxMenu) return;
    e.preventDefault();
    const items = [
      { label: '✂️ Split at Playhead', key: 'S', fn: () => splitAtPlayhead() },
      { label: '🔗 Link / Unlink A1', key: '', fn: () => document.getElementById('a1LinkBtn')?.click() },
      { label: '⬆ Bring Layer Front', key: '', fn: () => { const i = getCurLayerIdx(); if (i >= 0) moveLayer(i, 1); } },
      { label: '⬇ Send Layer Back', key: '', fn: () => { const i = getCurLayerIdx(); if (i >= 0) moveLayer(i, -1); } },
      { sep: true },
      { label: '🗑 Delete Selected', key: 'Del', danger: true, fn: () => deleteSelected() }
    ];
    if (S.selected && S.selected.type === 'layer' && S.layers[S.selected.index]?.type === 'text') {
      items.unshift({ label: '✏️ Edit Text Popup', key: 'Dbl', fn: () => openTextEditModal(S.selected.index) });
    }
    ctxMenu.innerHTML = '';
    items.forEach(it => {
      if (it.sep) { ctxMenu.appendChild(document.createElement('hr')); return; }
      const b = document.createElement('button');
      b.type = 'button'; if (it.danger) b.className = 'danger';
      b.innerHTML = `<span>${it.label}</span><span style="opacity:.5;font-size:10px;">${it.key}</span>`;
      b.onclick = () => { hideCtx(); it.fn(); };
      ctxMenu.appendChild(b);
    });
    ctxMenu.style.left = Math.min(window.innerWidth - 200, e.clientX) + 'px';
    ctxMenu.style.top = Math.min(window.innerHeight - 220, e.clientY) + 'px';
    ctxMenu.classList.add('show');
  });

  // Auto-associate <label for="..."> & aria-labels on all static studio controls (zero DevTools a11y issues!)
  document.querySelectorAll('.mc-field').forEach(f => {
    const lb = f.querySelector('label');
    const inp = f.querySelector('input, select, textarea');
    if (lb && inp && inp.id && !lb.htmlFor && !lb.contains(inp)) lb.htmlFor = inp.id;
  });
  document.querySelectorAll('input, select, textarea').forEach((el, i) => {
    if (!el.id && !el.name) el.name = 'mc_ctrl_' + i;
    if (!(el.labels && el.labels.length) && !el.getAttribute('aria-label')) {
      el.setAttribute('aria-label', el.title || el.placeholder || el.id || el.name);
    }
  });

  renderMediaBin();
  drawTimelineWave();
  renderCueEditor();
  renderAllTimeline();
  drawFrame(0.4);
  restoreProject();
  requestAnimationFrame(loop);
})();
