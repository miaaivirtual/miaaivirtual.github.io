/* MIACUT — Pro Browser NLE, Kinetic Captions, Whisper AI & Neural Cutout Studio */
(function () {
  'use strict';

  const canvas = document.getElementById('mcCanvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const waveCanvas = document.getElementById('mcWaveCanvas');
  const wctx = waveCanvas.getContext('2d');

  const S = {
    mode: 'demo', // 'demo' | 'video' | 'cutout'
    ratio: '16:9',
    w: 1280,
    h: 720,
    playing: false,
    curTime: 0,
    duration: 10,
    trimIn: 0,
    trimOut: 10,
    speed: 1,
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
    // Captions
    capStyle: 'hormozi',
    capSize: 54,
    capY: 78,
    capAccent: '#e8c97e',
    cues: [
      { start: 0.2, end: 2.6, text: 'WELCOME TO MIACUT PRO STUDIO' },
      { start: 2.7, end: 5.2, text: 'KINETIC CAPTIONS SYNCED TO SOUND' },
      { start: 5.3, end: 7.7, text: 'AI CUTOUT + COLOR LUTS + ZERO WATERMARK' },
      { start: 7.8, end: 9.8, text: '100% FREE IN YOUR BROWSER' }
    ],
    // Color & FX
    lut: 'none',
    bri: 100, con: 100, sat: 100, vig: 25, zoom: 100,
    chroma: false, chromaSens: 55,
    // Overlays
    topText: '', handle: '', progBar: true, waveBar: true,
    // Cutout Studio
    cutOrigImg: null,
    cutMaskCanvas: null,
    cutResultCanvas: null,
    cutBgMode: 'transparent',
    cutBgCol: '#090909',
    cutOutline: 0,
    cutOutlineCol: '#e8c97e',
    cutShadow: 20,
    pipCutout: null,
    // Export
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

  function setRatio(r) {
    S.ratio = r;
    if (r === '16:9') { S.w = 1280; S.h = 720; }
    else if (r === '9:16') { S.w = 720; S.h = 1280; }
    else { S.w = 1080; S.h = 1080; }
    canvas.width = S.w;
    canvas.height = S.h;
    document.querySelectorAll('.mc-ratio-btn').forEach(b => b.classList.toggle('active', b.dataset.ratio === r));
    drawFrame(S.curTime);
  }

  function ensureAudio() {
    if (!S.audioCtx) {
      S.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      S.analyser = S.audioCtx.createAnalyser();
      S.analyser.fftSize = 64;
      S.freqData = new Uint8Array(S.analyser.frequencyBinCount);
      S.mediaDest = S.audioCtx.createMediaStreamDestination();
      S.analyser.connect(S.audioCtx.destination);
      S.analyser.connect(S.mediaDest);
    }
    if (S.audioCtx.state === 'suspended') S.audioCtx.resume();
  }

  function fmtTc(t) {
    const m = Math.floor(t / 60);
    const s = (t % 60).toFixed(1).padStart(4, '0');
    return `${String(m).padStart(2, '0')}:${s}`;
  }

  function updateTimeUI() {
    document.getElementById('mcTimecode').textContent = `${fmtTc(S.curTime)} / ${fmtTc(S.duration)}`;
    const pct = S.duration > 0 ? Math.max(0, Math.min(1, S.curTime / S.duration)) : 0;
    const tracks = document.getElementById('mcTracks');
    const usable = tracks.clientWidth - 56;
    document.getElementById('mcPlayhead').style.left = (48 + pct * Math.max(0, usable)) + 'px';
  }

  function drawTimelineWave() {
    const w = waveCanvas.width, h = waveCanvas.height;
    wctx.clearRect(0, 0, w, h);
    for (let x = 0; x < w; x += 5) {
      const amp = 0.25 + 0.65 * Math.abs(Math.sin(x * 0.045) * Math.cos(x * 0.017));
      const bh = Math.max(4, amp * (h - 4));
      wctx.fillStyle = 'rgba(232,201,126,0.55)';
      wctx.fillRect(x, (h - bh) / 2, 3, bh);
    }
  }

  function renderTimelineSubs() {
    const t1 = document.getElementById('t1Track');
    t1.querySelectorAll('.mc-sub-seg').forEach(e => e.remove());
    S.cues.forEach(c => {
      const el = document.createElement('div');
      el.className = 'mc-sub-seg';
      const l = (c.start / Math.max(0.1, S.duration)) * 100;
      const w = Math.max(2, ((c.end - c.start) / Math.max(0.1, S.duration)) * 100);
      el.style.left = `calc(48px + ${l * 0.92}%)`;
      el.style.width = `${w * 0.92}%`;
      el.textContent = c.text;
      el.title = c.text;
      el.onclick = (ev) => { ev.stopPropagation(); seekTo(c.start + 0.05); };
      t1.appendChild(el);
    });
  }

  function renderCueEditor() {
    const box = document.getElementById('cueList');
    box.innerHTML = '';
    S.cues.forEach((c, idx) => {
      const row = document.createElement('div');
      row.className = 'mc-cue';
      row.innerHTML = `
        <input type="number" step="0.1" value="${c.start.toFixed(1)}" title="Start (s)" />
        <input type="number" step="0.1" value="${c.end.toFixed(1)}" title="End (s)" />
        <input type="text" value="${c.text.replace(/"/g, '&quot;')}" />
        <button type="button" style="background:none;border:0;color:#e04856;cursor:pointer;font-size:14px;" title="Delete">×</button>`;
      const inps = row.querySelectorAll('input');
      inps[0].onchange = () => { c.start = Math.max(0, parseFloat(inps[0].value) || 0); renderTimelineSubs(); drawFrame(S.curTime); };
      inps[1].onchange = () => { c.end = Math.max(c.start + 0.2, parseFloat(inps[1].value) || c.start + 1); renderTimelineSubs(); drawFrame(S.curTime); };
      inps[2].oninput = () => { c.text = inps[2].value; renderTimelineSubs(); drawFrame(S.curTime); };
      row.querySelector('button').onclick = () => { S.cues.splice(idx, 1); renderCueEditor(); renderTimelineSubs(); drawFrame(S.curTime); };
      box.appendChild(row);
    });
    renderTimelineSubs();
  }

  function drawKineticCaption(t) {
    const cue = S.cues.find(c => t >= c.start && t <= c.end);
    if (!cue || !cue.text.trim()) return;
    const words = cue.text.trim().split(/\s+/);
    const prog = Math.max(0, Math.min(0.999, (t - cue.start) / Math.max(0.1, cue.end - cue.start)));
    const activeIdx = Math.floor(prog * words.length);
    const scale = S.w / 1280;
    const fsize = Math.round(S.capSize * Math.max(0.62, scale));
    const y = (S.capY / 100) * S.h;

    ctx.save();
    ctx.textBaseline = 'middle';
    const fontWeight = S.capStyle === 'minimal' || S.capStyle === 'cinema' ? '600' : '900';
    ctx.font = `${fontWeight} ${fsize}px Inter, system-ui, sans-serif`;

    // Wrap into max 2 lines cleanly
    const maxW = S.w * 0.86;
    const lines = [];
    let curLine = [];
    words.forEach((w, idx) => {
      const test = [...curLine.map(x => x.w), w].join(' ');
      if (ctx.measureText(test).width > maxW && curLine.length) {
        lines.push(curLine);
        curLine = [{ w, idx }];
      } else {
        curLine.push({ w, idx });
      }
    });
    if (curLine.length) lines.push(curLine);

    const lineH = fsize * 1.24;
    const startY = y - ((lines.length - 1) * lineH) / 2;

    lines.forEach((line, li) => {
      const ly = startY + li * lineH;
      const fullStr = line.map(x => x.w).join(' ');
      const totalW = ctx.measureText(fullStr).width;
      let x = (S.w - totalW) / 2;

      if (S.capStyle === 'karaoke' || S.capStyle === 'minimal') {
        const padX = fsize * 0.36, padY = fsize * 0.24;
        ctx.fillStyle = S.capStyle === 'karaoke' ? 'rgba(9,9,9,0.84)' : 'rgba(9,9,9,0.68)';
        ctx.beginPath();
        ctx.roundRect(x - padX, ly - fsize / 2 - padY, totalW + padX * 2, fsize + padY * 2, 14);
        ctx.fill();
      }

      line.forEach(item => {
        const isAct = item.idx === activeIdx;
        const wordStr = item.w + ' ';
        const ww = ctx.measureText(wordStr).width;
        ctx.save();
        if (isAct && (S.capStyle === 'hormozi' || S.capStyle === 'crimson')) {
          const cx = x + ww / 2;
          ctx.translate(cx, ly);
          ctx.scale(1.12, 1.12);
          ctx.translate(-cx, -ly);
        }
        if (S.capStyle === 'neon') {
          ctx.shadowColor = isAct ? S.capAccent : '#38bdf8';
          ctx.shadowBlur = isAct ? 26 : 12;
        } else if (S.capStyle === 'hormozi' || S.capStyle === 'crimson') {
          ctx.lineWidth = Math.max(4, fsize * 0.14);
          ctx.strokeStyle = '#000';
          ctx.lineJoin = 'round';
          ctx.strokeText(item.w, x, ly);
        } else if (S.capStyle === 'cinema') {
          ctx.shadowColor = 'rgba(0,0,0,0.9)';
          ctx.shadowBlur = 10;
        }
        if (isAct) {
          ctx.fillStyle = S.capStyle === 'crimson' ? '#e04856' : S.capAccent;
        } else {
          ctx.fillStyle = '#ffffff';
        }
        ctx.fillText(item.w, x, ly);
        ctx.restore();
        x += ww;
      });
    });
    ctx.restore();
  }

  function drawAudioBars(t) {
    if (!S.waveBar) return;
    const bars = 28;
    const bw = (S.w * 0.42) / bars;
    const startX = (S.w - bars * bw) / 2;
    const baseY = S.h - 24;
    if (S.analyser && S.playing) S.analyser.getByteFrequencyData(S.freqData);
    ctx.save();
    for (let i = 0; i < bars; i++) {
      let val = 0.25 + 0.55 * Math.abs(Math.sin(t * 7 + i * 0.55));
      if (S.freqData && S.playing && S.mode === 'video') {
        val = Math.max(0.08, S.freqData[i % S.freqData.length] / 255);
      }
      const bh = Math.max(4, val * 44);
      ctx.fillStyle = i % 3 === 0 ? S.capAccent : 'rgba(247,249,250,0.75)';
      ctx.fillRect(startX + i * bw, baseY - bh, Math.max(2, bw - 3), bh);
    }
    ctx.restore();
  }

  function drawFrame(t) {
    ctx.clearRect(0, 0, S.w, S.h);
    ctx.fillStyle = '#09090a';
    ctx.fillRect(0, 0, S.w, S.h);

    // Cutout Studio preview mode
    if (S.mode === 'cutout' && S.cutResultCanvas) {
      renderCutoutComposite(ctx, S.w, S.h);
      return;
    }

    const baseFilter = `${LUT_FILTERS[S.lut] || ''} brightness(${S.bri}%) contrast(${S.con}%) saturate(${S.sat}%)`.trim();
    ctx.save();
    ctx.filter = baseFilter || 'none';
    const z = S.zoom / 100;
    ctx.translate(S.w / 2, S.h / 2);
    ctx.scale(z, z);
    ctx.translate(-S.w / 2, -S.h / 2);

    if (S.mode === 'video' && S.videoEl && S.videoEl.readyState >= 2) {
      const vw = S.videoEl.videoWidth || S.w, vh = S.videoEl.videoHeight || S.h;
      const scale = Math.max(S.w / vw, S.h / vh);
      const dw = vw * scale, dh = vh * scale;
      ctx.drawImage(S.videoEl, (S.w - dw) / 2, (S.h - dh) / 2, dw, dh);
    } else {
      // Sleek animated 2035 Demo Studio canvas
      const g = ctx.createRadialGradient(S.w * 0.5, S.h * 0.42, 40, S.w * 0.5, S.h * 0.5, Math.max(S.w, S.h) * 0.72);
      g.addColorStop(0, '#1c1812');
      g.addColorStop(0.55, '#0b0b0e');
      g.addColorStop(1, '#050506');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, S.w, S.h);
      // Orbiting golden light ring
      ctx.strokeStyle = 'rgba(232,201,126,0.22)';
      ctx.lineWidth = 2;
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

    // Optional live Green Screen Chroma Key
    if (S.chroma && S.mode === 'video') {
      const imgData = ctx.getImageData(0, 0, S.w, S.h);
      const d = imgData.data, sens = S.chromaSens;
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i], g = d[i + 1], b = d[i + 2];
        if (g > 90 && g - r > sens && g - b > sens) {
          d[i] = 10; d[i + 1] = 10; d[i + 2] = 14; // swap to obsidian studio void
        }
      }
      ctx.putImageData(imgData, 0, 0);
    }

    // Optional Cutout PiP subject added to video
    if (S.pipCutout) {
      const ph = S.h * 0.42;
      const pw = ph * (S.pipCutout.width / Math.max(1, S.pipCutout.height));
      ctx.drawImage(S.pipCutout, S.w - pw - 26, S.h - ph - 36, pw, ph);
    }

    // Vignette
    if (S.vig > 0) {
      const vg = ctx.createRadialGradient(S.w / 2, S.h / 2, S.w * 0.25, S.w / 2, S.h / 2, S.w * 0.72);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, `rgba(0,0,0,${S.vig / 100})`);
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, S.w, S.h);
    }

    // Top hook banner
    if (S.topText.trim()) {
      const pad = 14, fs = Math.round(S.w * 0.028);
      ctx.save();
      ctx.font = `800 ${fs}px Inter, sans-serif`;
      const tw = ctx.measureText(S.topText).width;
      ctx.fillStyle = 'rgba(232,201,126,0.95)';
      ctx.beginPath();
      ctx.roundRect((S.w - tw) / 2 - pad * 1.4, 24, tw + pad * 2.8, fs + pad * 1.3, 10);
      ctx.fill();
      ctx.fillStyle = '#090909';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(S.topText, S.w / 2, 24 + (fs + pad * 1.3) / 2);
      ctx.restore();
    }

    // Creator handle
    if (S.handle.trim()) {
      ctx.save();
      ctx.font = `600 ${Math.round(S.w * 0.018)}px JetBrains Mono, monospace`;
      ctx.fillStyle = 'rgba(247,249,250,0.68)';
      ctx.fillText(S.handle, 24, 38);
      ctx.restore();
    }

    drawAudioBars(t);
    drawKineticCaption(t);

    // Animated bottom progress bar
    if (S.progBar) {
      const span = Math.max(0.1, S.trimOut - S.trimIn);
      const p = Math.max(0, Math.min(1, (t - S.trimIn) / span));
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.fillRect(0, S.h - 6, S.w, 6);
      ctx.fillStyle = S.capAccent;
      ctx.fillRect(0, S.h - 6, S.w * p, 6);
    }
  }

  function seekTo(t) {
    S.curTime = Math.max(S.trimIn, Math.min(S.trimOut, t));
    if (S.videoEl) S.videoEl.currentTime = S.curTime;
    if (S.musicEl) S.musicEl.currentTime = Math.max(0, S.curTime - S.trimIn);
    updateTimeUI();
    drawFrame(S.curTime);
  }

  function togglePlay(force) {
    S.playing = typeof force === 'boolean' ? force : !S.playing;
    document.getElementById('btnPlay').textContent = S.playing ? '⏸ Pause' : '▶ Play';
    if (S.playing) {
      ensureAudio();
      if (S.curTime >= S.trimOut - 0.05) seekTo(S.trimIn);
      if (S.videoEl) { S.videoEl.playbackRate = S.speed; S.videoEl.play().catch(() => {}); }
      if (S.musicEl) { S.musicEl.currentTime = Math.max(0, S.curTime - S.trimIn); S.musicEl.play().catch(() => {}); }
      S.lastRaf = performance.now();
    } else {
      if (S.videoEl) S.videoEl.pause();
      if (S.musicEl) S.musicEl.pause();
    }
  }

  function loop(now) {
    const dt = (now - S.lastRaf) / 1000;
    S.lastRaf = now;
    if (S.playing) {
      if (S.mode === 'video' && S.videoEl) {
        S.curTime = S.videoEl.currentTime;
      } else {
        S.curTime += dt * S.speed;
      }
      if (S.curTime >= S.trimOut) {
        if (S.exporting) {
          finishExport();
        } else {
          seekTo(S.trimIn);
        }
      }
      updateTimeUI();
      drawFrame(S.curTime);
    }
    requestAnimationFrame(loop);
  }

  /* ============================================================================
     VIDEO & MUSIC LOADERS
  ============================================================================ */
  function loadVideoFile(file) {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const v = document.createElement('video');
    v.src = url; v.playsInline = true; v.crossOrigin = 'anonymous';
    v.onloadedmetadata = () => {
      S.videoEl = v;
      S.mode = 'video';
      S.duration = Math.max(0.5, v.duration || 10);
      S.trimIn = 0; S.trimOut = S.duration;
      const tIn = document.getElementById('trimIn'), tOut = document.getElementById('trimOut');
      tIn.max = S.duration; tIn.value = 0;
      tOut.max = S.duration; tOut.value = S.duration;
      document.getElementById('lblTrimIn').textContent = '0.0s';
      document.getElementById('lblTrimOut').textContent = S.duration.toFixed(1) + 's';
      document.getElementById('v1Bar').textContent = `${file.name} (${S.duration.toFixed(1)}s)`;
      document.getElementById('tlInfo').textContent = `Loaded: ${file.name} (${v.videoWidth}×${v.videoHeight})`;
      ensureAudio();
      try {
        S.videoSrcNode = S.audioCtx.createMediaElementSource(v);
        S.vidGain = S.audioCtx.createGain();
        S.videoSrcNode.connect(S.vidGain);
        S.vidGain.connect(S.analyser);
      } catch (e) {}
      seekTo(0);
    };
  }

  function loadMusicFile(file) {
    if (!file) return;
    ensureAudio();
    const a = document.createElement('audio');
    a.src = URL.createObjectURL(file); a.loop = true;
    S.musicEl = a;
    document.getElementById('musicName').textContent = file.name;
    try {
      S.musicSrcNode = S.audioCtx.createMediaElementSource(a);
      S.musGain = S.audioCtx.createGain();
      S.musGain.gain.value = (parseFloat(document.getElementById('volMus').value) || 30) / 100;
      S.musicSrcNode.connect(S.musGain);
      S.musGain.connect(S.analyser);
    } catch (e) {}
  }

  /* ============================================================================
     PRO AI CUTOUT & BACKGROUND STUDIO (ON-DEMAND TRANSFORMERS.JS + SMART FALLBACK)
  ============================================================================ */
  function renderCutoutComposite(targetCtx, tw, th) {
    targetCtx.clearRect(0, 0, tw, th);
    if (S.cutBgMode === 'solid') {
      targetCtx.fillStyle = S.cutBgCol;
      targetCtx.fillRect(0, 0, tw, th);
    } else if (S.cutBgMode === 'gradient') {
      const g = targetCtx.createLinearGradient(0, 0, tw, th);
      g.addColorStop(0, '#09090a'); g.addColorStop(0.5, '#1d1610'); g.addColorStop(1, '#2b1b12');
      targetCtx.fillStyle = g; targetCtx.fillRect(0, 0, tw, th);
    } else if (S.cutBgMode === 'blur' && S.cutOrigImg) {
      targetCtx.save();
      targetCtx.filter = 'blur(18px) brightness(72%)';
      const sc = Math.max(tw / S.cutOrigImg.width, th / S.cutOrigImg.height);
      targetCtx.drawImage(S.cutOrigImg, (tw - S.cutOrigImg.width * sc) / 2, (th - S.cutOrigImg.height * sc) / 2, S.cutOrigImg.width * sc, S.cutOrigImg.height * sc);
      targetCtx.restore();
    } else {
      // Checkerboard preview for transparent PNG
      const sz = 16;
      for (let y = 0; y < th; y += sz) {
        for (let x = 0; x < tw; x += sz) {
          targetCtx.fillStyle = ((x / sz + y / sz) % 2 === 0) ? '#17171a' : '#101012';
          targetCtx.fillRect(x, y, sz, sz);
        }
      }
    }
    if (!S.cutResultCanvas) return;
    const sc = Math.min((tw * 0.88) / S.cutResultCanvas.width, (th * 0.88) / S.cutResultCanvas.height);
    const dw = S.cutResultCanvas.width * sc, dh = S.cutResultCanvas.height * sc;
    const dx = (tw - dw) / 2, dy = (th - dh) / 2;

    targetCtx.save();
    if (S.cutShadow > 0) {
      targetCtx.shadowColor = 'rgba(0,0,0,0.75)';
      targetCtx.shadowBlur = S.cutShadow;
      targetCtx.shadowOffsetY = S.cutShadow * 0.25;
    }
    if (S.cutOutline > 0) {
      // Crisp YouTube sticker border around alpha silhouette
      const off = document.createElement('canvas');
      off.width = Math.round(dw); off.height = Math.round(dh);
      const octx = off.getContext('2d');
      octx.drawImage(S.cutResultCanvas, 0, 0, off.width, off.height);
      octx.globalCompositeOperation = 'source-in';
      octx.fillStyle = S.cutOutlineCol;
      octx.fillRect(0, 0, off.width, off.height);
      const r = S.cutOutline;
      for (let a = 0; a < 16; a++) {
        const ang = (a / 16) * Math.PI * 2;
        targetCtx.drawImage(off, dx + Math.cos(ang) * r, dy + Math.sin(ang) * r);
      }
    }
    targetCtx.drawImage(S.cutResultCanvas, dx, dy, dw, dh);
    targetCtx.restore();
  }

  async function processCutoutImage(file) {
    if (!file) return;
    const st = document.getElementById('cutoutStatus');
    st.classList.add('show');
    st.textContent = '⏳ Loading neural cutout AI model (runs 100% locally)...';
    const img = new Image();
    img.src = URL.createObjectURL(file);
    await new Promise(r => img.onload = r);
    S.cutOrigImg = img;
    S.mode = 'cutout';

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
      const outC = document.createElement('canvas');
      outC.width = img.width; outC.height = img.height;
      const octx = outC.getContext('2d');
      octx.drawImage(img, 0, 0);
      const idata = octx.getImageData(0, 0, img.width, img.height);
      for (let i = 0; i < mask.data.length; i++) idata.data[i * 4 + 3] = mask.data[i];
      octx.putImageData(idata, 0, 0);
      S.cutResultCanvas = outC;
      st.textContent = '✅ Neural AI Cutout Ready! Adjust outline/background & Download HD PNG.';
    } catch (err) {
      // Smart edge-contrast fallback if offline/CDN blocked
      const outC = document.createElement('canvas');
      outC.width = img.width; outC.height = img.height;
      const octx = outC.getContext('2d');
      octx.drawImage(img, 0, 0);
      const idata = octx.getImageData(0, 0, img.width, img.height);
      const d = idata.data, br = d[0], bg = d[1], bb = d[2];
      for (let i = 0; i < d.length; i += 4) {
        const dist = Math.hypot(d[i] - br, d[i + 1] - bg, d[i + 2] - bb);
        if (dist < 42) d[i + 3] = 0;
      }
      octx.putImageData(idata, 0, 0);
      S.cutResultCanvas = outC;
      st.textContent = '✓ Fast Local Cutout Ready! Adjust outline/background below.';
    }
    drawFrame(S.curTime);
  }

  /* ============================================================================
     WHISPER LOCAL AI AUTO-CAPTIONING
  ============================================================================ */
  async function runWhisperAutoCaption() {
    const st = document.getElementById('whisperStatus');
    st.classList.add('show');
    if (!S.videoEl) {
      st.textContent = '⚠️ Load a video in the Media tab first (or edit the demo captions below).';
      return;
    }
    st.textContent = '⏳ Loading Whisper Tiny AI in browser (~40MB once, cached locally)...';
    try {
      const { pipeline, env } = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.4.0');
      env.allowLocalModels = false;
      const transcriber = await pipeline('automatic-speech-recognition', 'Xenova/whisper-tiny', { dtype: 'q8' });
      st.textContent = '🎙️ Decoding video audio track locally...';
      const resp = await fetch(S.videoEl.src);
      const ab = await resp.arrayBuffer();
      const actx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 16000 });
      const decoded = await actx.decodeAudioData(ab);
      const pcm = decoded.getChannelData(0);
      st.textContent = '🧠 Transcribing speech with timestamps...';
      const out = await transcriber(pcm, { return_timestamps: true, chunk_length_s: 30, stride_length_s: 5 });
      if (out && Array.isArray(out.chunks) && out.chunks.length) {
        S.cues = out.chunks.map(ch => ({
          start: (ch.timestamp && ch.timestamp[0]) || 0,
          end: (ch.timestamp && ch.timestamp[1]) || ((ch.timestamp && ch.timestamp[0]) || 0) + 2.5,
          text: (ch.text || '').trim().toUpperCase()
        })).filter(c => c.text);
        renderCueEditor();
        drawFrame(S.curTime);
        st.textContent = `✅ Generated ${S.cues.length} synced captions locally!`;
      } else {
        st.textContent = '⚠️ No clear speech detected — you can edit or import .SRT below.';
      }
    } catch (e) {
      st.textContent = '⚠️ Browser blocked AI model download — use Import .SRT or edit cues below.';
    }
  }

  /* ============================================================================
     REAL ZERO-WATERMARK VIDEO + AUDIO EXPORT (MEDIARECORDER)
  ============================================================================ */
  let recorder = null, recChunks = [];
  function startExport() {
    if (S.exporting) return;
    S.mode = S.videoEl ? 'video' : 'demo';
    ensureAudio();
    const cStream = canvas.captureStream(30);
    const tracks = [...cStream.getVideoTracks()];
    if (S.mediaDest) tracks.push(...S.mediaDest.stream.getAudioTracks());
    const combined = new MediaStream(tracks);
    const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus') ? 'video/webm;codecs=vp9,opus' : 'video/webm';
    recChunks = [];
    recorder = new MediaRecorder(combined, { mimeType: mime, videoBitsPerSecond: 6000000 });
    recorder.ondataavailable = e => { if (e.data.size > 0) recChunks.push(e.data); };
    recorder.onstop = () => {
      const blob = new Blob(recChunks, { type: mime });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `MIACUT_${S.ratio.replace(':','x')}_${Date.now()}.webm`;
      a.click();
      document.getElementById('btnExport').textContent = '⬇ Export Video (0 Watermark)';
      document.getElementById('exportNote').textContent = '✅ Exported cleanly with zero watermark!';
      S.exporting = false;
    };
    S.exporting = true;
    document.getElementById('btnExport').textContent = '⏺ Recording Export...';
    document.getElementById('exportNote').textContent = 'Rendering real-time 1080p stream locally...';
    seekTo(S.trimIn);
    recorder.start();
    togglePlay(true);
  }
  function finishExport() {
    togglePlay(false);
    if (recorder && recorder.state !== 'inactive') recorder.stop();
  }

  /* ============================================================================
     UI WIRING
  ============================================================================ */
  document.querySelectorAll('.mc-rail-btn').forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll('.mc-rail-btn').forEach(b => b.classList.toggle('active', b === btn));
      document.querySelectorAll('.mc-pane').forEach(p => p.classList.toggle('active', p.id === 'pane-' + btn.dataset.pane));
      if (btn.dataset.pane === 'cutout' && S.cutResultCanvas) { S.mode = 'cutout'; drawFrame(S.curTime); }
      else if (btn.dataset.pane !== 'cutout' && S.mode === 'cutout') { S.mode = S.videoEl ? 'video' : 'demo'; drawFrame(S.curTime); }
    };
  });
  document.querySelectorAll('.mc-ratio-btn').forEach(b => b.onclick = () => setRatio(b.dataset.ratio));
  document.getElementById('btnPlay').onclick = () => togglePlay();
  document.getElementById('btnPrevFrame').onclick = () => seekTo(S.curTime - 1);
  document.getElementById('btnNextFrame').onclick = () => seekTo(S.curTime + 1);
  document.getElementById('btnExport').onclick = startExport;

  // Timeline click scrubbing
  document.getElementById('mcTracks').onclick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left - 48) / Math.max(1, rect.width - 56)));
    seekTo(pct * S.duration);
  };

  // Media drop & demo
  const dropV = document.getElementById('dropVideo'), inpV = document.getElementById('inpVideo');
  dropV.onclick = () => inpV.click();
  inpV.onchange = () => loadVideoFile(inpV.files[0]);
  dropV.ondragover = e => e.preventDefault();
  dropV.ondrop = e => { e.preventDefault(); loadVideoFile(e.dataTransfer.files[0]); };
  document.getElementById('btnLoadDemo').onclick = () => {
    S.mode = 'demo'; S.videoEl = null; S.duration = 10; S.trimIn = 0; S.trimOut = 10;
    document.getElementById('v1Bar').textContent = 'Demo Sequence (10.0s) · Playing Kinetic Captions';
    seekTo(0); togglePlay(true);
  };

  // Trim & Speed & Chroma
  document.getElementById('trimIn').oninput = e => { S.trimIn = Math.min(S.trimOut - 0.5, parseFloat(e.target.value)); document.getElementById('lblTrimIn').textContent = S.trimIn.toFixed(1) + 's'; };
  document.getElementById('trimOut').oninput = e => { S.trimOut = Math.max(S.trimIn + 0.5, parseFloat(e.target.value)); document.getElementById('lblTrimOut').textContent = S.trimOut.toFixed(1) + 's'; };
  document.getElementById('vidSpeed').oninput = e => { S.speed = parseFloat(e.target.value); document.getElementById('lblSpeed').textContent = S.speed.toFixed(2) + '×'; if (S.videoEl) S.videoEl.playbackRate = S.speed; };
  document.getElementById('chkChroma').onchange = e => { S.chroma = e.target.checked; drawFrame(S.curTime); };
  document.getElementById('chromaSens').oninput = e => { S.chromaSens = +e.target.value; document.getElementById('lblChroma').textContent = S.chromaSens; drawFrame(S.curTime); };

  // Captions
  document.getElementById('btnWhisper').onclick = runWhisperAutoCaption;
  document.querySelectorAll('#capStyles .mc-chip').forEach(b => b.onclick = () => {
    S.capStyle = b.dataset.cs;
    document.querySelectorAll('#capStyles .mc-chip').forEach(x => x.classList.toggle('active', x === b));
    drawFrame(S.curTime);
  });
  document.getElementById('capSize').oninput = e => { S.capSize = +e.target.value; document.getElementById('lblCapSize').textContent = S.capSize + 'px'; drawFrame(S.curTime); };
  document.getElementById('capY').oninput = e => { S.capY = +e.target.value; document.getElementById('lblCapY').textContent = S.capY + '%'; drawFrame(S.curTime); };
  document.getElementById('capAccent').oninput = e => { S.capAccent = e.target.value; drawFrame(S.curTime); };
  document.getElementById('btnAddCue').onclick = () => {
    const lastEnd = S.cues.length ? S.cues[S.cues.length - 1].end : 0;
    S.cues.push({ start: Math.min(S.duration - 1, lastEnd), end: Math.min(S.duration, lastEnd + 2), text: 'NEW KINETIC CAPTION' });
    renderCueEditor(); drawFrame(S.curTime);
  };
  document.getElementById('btnExportSrt').onclick = () => {
    const toSrt = s => { const h=Math.floor(s/3600), m=Math.floor((s%3600)/60), sec=Math.floor(s%60), ms=Math.round((s%1)*1000); return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')},${String(ms).padStart(3,'0')}`; };
    const txt = S.cues.map((c,i)=>`${i+1}\n${toSrt(c.start)} --> ${toSrt(c.end)}\n${c.text}\n`).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], {type:'text/plain'})); a.download = 'MIACUT_captions.srt'; a.click();
  };
  document.getElementById('inpSrt').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    const raw = await f.text();
    const parsed = [];
    raw.split(/\r?\n\r?\n/).forEach(blk => {
      const m = blk.match(/(\d+):(\d+):(\d+)[,.](\d+)\s*-->\s*(\d+):(\d+):(\d+)[,.](\d+)\s*\r?\n([\s\S]+)/);
      if (m) {
        const s = +m[1]*3600 + +m[2]*60 + +m[3] + +m[4]/1000;
        const en = +m[5]*3600 + +m[6]*60 + +m[7] + +m[8]/1000;
        parsed.push({ start: s, end: en, text: m[9].replace(/\r?\n/g, ' ').trim() });
      }
    });
    if (parsed.length) { S.cues = parsed; renderCueEditor(); drawFrame(S.curTime); }
  };

  // Cutout Studio
  const dropC = document.getElementById('dropCutout'), inpC = document.getElementById('inpCutout');
  dropC.onclick = () => inpC.click();
  inpC.onchange = () => processCutoutImage(inpC.files[0]);
  dropC.ondragover = e => e.preventDefault();
  dropC.ondrop = e => { e.preventDefault(); processCutoutImage(e.dataTransfer.files[0]); };
  document.getElementById('cutBgMode').onchange = e => { S.cutBgMode = e.target.value; drawFrame(S.curTime); };
  document.getElementById('cutBgCol').oninput = e => { S.cutBgCol = e.target.value; drawFrame(S.curTime); };
  document.getElementById('cutOutline').oninput = e => { S.cutOutline = +e.target.value; document.getElementById('lblOutline').textContent = S.cutOutline + 'px'; drawFrame(S.curTime); };
  document.getElementById('cutOutlineCol').oninput = e => { S.cutOutlineCol = e.target.value; drawFrame(S.curTime); };
  document.getElementById('cutShadow').oninput = e => { S.cutShadow = +e.target.value; document.getElementById('lblShadow').textContent = S.cutShadow + 'px'; drawFrame(S.curTime); };
  document.getElementById('btnDlCutout').onclick = () => {
    if (!S.cutResultCanvas) return;
    const out = document.createElement('canvas');
    out.width = S.cutResultCanvas.width; out.height = S.cutResultCanvas.height;
    const octx = out.getContext('2d');
    const prevMode = S.cutBgMode;
    if (prevMode === 'transparent') {
      // Export true transparent PNG with outline/shadow
      if (S.cutOutline > 0) {
        const sil = document.createElement('canvas'); sil.width = out.width; sil.height = out.height;
        const sctx = sil.getContext('2d'); sctx.drawImage(S.cutResultCanvas, 0, 0);
        sctx.globalCompositeOperation = 'source-in'; sctx.fillStyle = S.cutOutlineCol; sctx.fillRect(0,0,out.width,out.height);
        for (let a = 0; a < 16; a++) octx.drawImage(sil, Math.cos(a/16*Math.PI*2)*S.cutOutline, Math.sin(a/16*Math.PI*2)*S.cutOutline);
      }
      octx.drawImage(S.cutResultCanvas, 0, 0);
    } else {
      renderCutoutComposite(octx, out.width, out.height);
    }
    const a = document.createElement('a'); a.href = out.toDataURL('image/png'); a.download = 'MIACUT_HD_Cutout.png'; a.click();
  };
  document.getElementById('btnCutToVid').onclick = () => {
    if (!S.cutResultCanvas) return;
    S.pipCutout = S.cutResultCanvas;
    S.mode = S.videoEl ? 'video' : 'demo';
    drawFrame(S.curTime);
  };

  // Color LUTs & Sliders
  document.querySelectorAll('#lutGrid .mc-chip').forEach(b => b.onclick = () => {
    S.lut = b.dataset.lut;
    document.querySelectorAll('#lutGrid .mc-chip').forEach(x => x.classList.toggle('active', x === b));
    drawFrame(S.curTime);
  });
  const bindSl = (id, key, lbl, suf) => {
    document.getElementById(id).oninput = e => { S[key] = +e.target.value; document.getElementById(lbl).textContent = S[key] + suf; drawFrame(S.curTime); };
  };
  bindSl('fxBri', 'bri', 'lblBri', '%');
  bindSl('fxCon', 'con', 'lblCon', '%');
  bindSl('fxSat', 'sat', 'lblSat', '%');
  bindSl('fxVig', 'vig', 'lblVig', '%');
  bindSl('fxZoom', 'zoom', 'lblZoom', '%');
  document.getElementById('btnResetColor').onclick = () => {
    S.lut='none'; S.bri=100; S.con=100; S.sat=100; S.vig=25; S.zoom=100;
    ['fxBri','fxCon','fxSat','fxZoom'].forEach(i=>document.getElementById(i).value=100);
    document.getElementById('fxVig').value=25;
    document.querySelectorAll('#lutGrid .mc-chip').forEach((x,i)=>x.classList.toggle('active', i===0));
    drawFrame(S.curTime);
  };

  // Audio
  const dropM = document.getElementById('dropMusic'), inpM = document.getElementById('inpMusic');
  dropM.onclick = () => inpM.click();
  inpM.onchange = () => loadMusicFile(inpM.files[0]);
  document.getElementById('volVid').oninput = e => { document.getElementById('lblVolVid').textContent = e.target.value + '%'; if (S.vidGain) S.vidGain.gain.value = e.target.value / 100; };
  document.getElementById('volMus').oninput = e => { document.getElementById('lblVolMus').textContent = e.target.value + '%'; if (S.musGain) S.musGain.gain.value = e.target.value / 100; };
  document.getElementById('chkWaveBar').onchange = e => { S.waveBar = e.target.checked; drawFrame(S.curTime); };

  // Overlays
  document.getElementById('ovTopText').oninput = e => { S.topText = e.target.value; drawFrame(S.curTime); };
  document.getElementById('ovHandle').oninput = e => { S.handle = e.target.value; drawFrame(S.curTime); };
  document.getElementById('chkProgBar').onchange = e => { S.progBar = e.target.checked; drawFrame(S.curTime); };
  document.getElementById('chkSafeZone').onchange = e => { document.getElementById('safeOverlay').classList.toggle('show', e.target.checked); };

  // Init
  drawTimelineWave();
  renderCueEditor();
  updateTimeUI();
  drawFrame(0.4);
  requestAnimationFrame(loop);
})();
