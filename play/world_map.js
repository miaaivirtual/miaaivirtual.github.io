/* ==========================================================================
 * OCEAN FRONTIER (v6.2 POLISH) · PLAY/WORLD_MAP.JS
 * ARK-STYLE PROGRESSIVE FOG-OF-WAR EXPLORATION MAP [M]
 * - 64x64 persistent discovery grid (-200m..+200m) saved in v:5 Cloud Save!
 * - Pre-renders crisp island topography & -38m ocean bathymetry contours once!
 * - Reveals terrain, coral lagoons, tunnels, wrecks & abyssal trenches LIVE
 *   as the explorer walks, swims, dives or flies!
 * ========================================================================== */

const WORLD_MIN = -200;
const WORLD_SPAN = 400;
const GRID_N = 64;

export class WorldMapSystem {
  constructor(heightAtFn) {
    this.heightAt = heightAtFn;
    this.grid = new Uint8Array(GRID_N * GRID_N);
    this.exploredCount = 0;

    // Pre-render static 512x512 topographic & bathymetric terrain canvas once at boot
    this.baseCanvas = document.createElement('canvas');
    this.baseCanvas.width = 512;
    this.baseCanvas.height = 512;
    this.buildBaseTerrain();
    // Reveal immediate Starport Beach landing zone (0, 42)
    this.revealAround(0, 42, 28);
  }

  buildBaseTerrain() {
    const W = 512, ctx = this.baseCanvas.getContext('2d');
    const img = ctx.createImageData(W, W);
    const d = img.data;
    for (let py = 0; py < W; py++) {
      const wz = WORLD_MIN + (py / W) * WORLD_SPAN;
      for (let px = 0; px < W; px++) {
        const wx = WORLD_MIN + (px / W) * WORLD_SPAN;
        const h = this.heightAt(wx, wz);
        let r, g, b;
        if (h < -22) {
          // Deep Abyssal Trench
          const t = Math.max(0, Math.min(1, (-h - 22) / 16));
          r = 4 + (1 - t) * 4; g = 18 + (1 - t) * 20; b = 34 + (1 - t) * 24;
        } else if (h < -10) {
          // Giant Kelp Forest Shelf
          const t = (-h - 10) / 12;
          r = 10 + (1 - t) * 6; g = 62 + (1 - t) * 44; b = 82 + (1 - t) * 42;
        } else if (h < 0.0) {
          // Crystal Turquoise Coral Shallows & Inland River
          const t = -h / 10;
          r = 18 + (1 - t) * 26; g = 128 + (1 - t) * 66; b = 152 + (1 - t) * 48;
        } else if (h < 1.65) {
          // Golden Tropical Beach Sand
          r = 212; g = 178; b = 118;
        } else if (h < 6.4) {
          // Lush Emerald Island Meadows & Jungle
          const t = (h - 1.65) / 4.75;
          r = 42 + t * 20; g = 118 - t * 20; b = 58 + t * 14;
        } else {
          // Obsidian Highland Ridges
          const t = Math.min(1, (h - 6.4) / 7.5);
          r = 76 + t * 44; g = 86 + t * 44; b = 104 + t * 46;
        }
        // Subtle bathymetric & elevation contour rings every 5m!
        const frac = Math.abs(h % 5.0);
        if (frac < 0.16 || Math.abs(h) < 0.14) {
          r *= 0.78; g *= 0.84; b *= 0.88;
        }
        const idx = (py * W + px) * 4;
        d[idx] = Math.min(255, Math.max(0, r));
        d[idx + 1] = Math.min(255, Math.max(0, g));
        d[idx + 2] = Math.min(255, Math.max(0, b));
        d[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  worldToGrid(wx, wz) {
    const gx = Math.floor(((wx - WORLD_MIN) / WORLD_SPAN) * GRID_N);
    const gz = Math.floor(((wz - WORLD_MIN) / WORLD_SPAN) * GRID_N);
    return [Math.max(0, Math.min(GRID_N - 1, gx)), Math.max(0, Math.min(GRID_N - 1, gz))];
  }

  isRevealed(wx, wz) {
    const [gx, gz] = this.worldToGrid(wx, wz);
    return this.grid[gz * GRID_N + gx] > 0;
  }

  revealAround(wx, wz, radiusM = 30) {
    const cellM = WORLD_SPAN / GRID_N;
    const rCells = Math.ceil(radiusM / cellM);
    const [cx, cz] = this.worldToGrid(wx, wz);
    const r2 = rCells * rCells;
    for (let dz = -rCells; dz <= rCells; dz++) {
      const gz = cz + dz;
      if (gz < 0 || gz >= GRID_N) continue;
      for (let dx = -rCells; dx <= rCells; dx++) {
        const gx = cx + dx;
        if (gx < 0 || gx >= GRID_N) continue;
        if (dx * dx + dz * dz <= r2) {
          const idx = gz * GRID_N + gx;
          if (!this.grid[idx]) {
            this.grid[idx] = 1;
            this.exploredCount++;
          }
        }
      }
    }
  }

  get exploredPercent() {
    return Math.min(100, Math.round((this.exploredCount / (GRID_N * GRID_N)) * 100));
  }

  render(canvas, playerPos, playerYaw, extras = {}) {
    if (!canvas) return;
    const W = canvas.width, H = canvas.height;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, W, H);

    // 1) Draw pre-baked topographic & bathymetric ocean map
    ctx.drawImage(this.baseCanvas, 0, 0, W, H);

    // 2) Overlay sleek tactical blueprint Fog-of-War over undiscovered cells!
    const cw = W / GRID_N, ch = H / GRID_N;
    ctx.fillStyle = 'rgba(4, 9, 18, 0.92)';
    for (let gz = 0; gz < GRID_N; gz++) {
      for (let gx = 0; gx < GRID_N; gx++) {
        if (!this.grid[gz * GRID_N + gx]) {
          ctx.fillRect(Math.floor(gx * cw), Math.floor(gz * ch), Math.ceil(cw) + 1, Math.ceil(ch) + 1);
        }
      }
    }

    // 3) Subtle tactical coordinate gridlines
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 8; i++) {
      const p = (i / 8) * W;
      ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, H); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(W, p); ctx.stroke();
    }

    const toXY = (wx, wz) => [
      ((wx - WORLD_MIN) / WORLD_SPAN) * W,
      ((wz - WORLD_MIN) / WORLD_SPAN) * H,
    ];

    const drawPOI = (wx, wz, color, icon, label, forceShow = false) => {
      if (!forceShow && !this.isRevealed(wx, wz)) return;
      const [sx, sy] = toXY(wx, wz);
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(sx, sy, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#040912'; ctx.lineWidth = 1.6; ctx.stroke();
      if (label) {
        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.fillStyle = 'rgba(4, 9, 18, 0.82)';
        const tw = ctx.measureText(label).width;
        ctx.fillRect(sx + 7, sy - 7, tw + 8, 14);
        ctx.fillStyle = '#f8fafc';
        ctx.fillText(label, sx + 11, sy + 3);
      }
    };

    // 4) Plot Discovered World POIs, Tunnels, Wrecks, Alien Base, Bases & Auto-Miners!
    for (const p of extras.pois || []) {
      drawPOI(p.x, p.z, p.color, p.icon, p.label, !!p.always);
    }
    for (const s of extras.structures || []) {
      const [sx, sy] = toXY(s.x, s.z);
      ctx.fillStyle = '#34d399';
      ctx.fillRect(sx - 2.5, sy - 2.5, 5, 5);
    }
    for (const m of extras.autoMiners || []) {
      drawPOI(m.x, m.z, '#eab965', '⚙️', 'Auto-Miner', true);
    }

    // 5) Live Player Heading Arrow!
    const [px, py] = toXY(playerPos.x, playerPos.z);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-playerYaw + Math.PI);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.lineTo(6.5, 7);
    ctx.lineTo(0, 3.5);
    ctx.lineTo(-6.5, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  serialize() {
    // Pack 4096 bits into compact 1024-char hex string!
    let hex = '';
    for (let i = 0; i < this.grid.length; i += 4) {
      const n = (this.grid[i] << 3) | (this.grid[i + 1] << 2) | (this.grid[i + 2] << 1) | this.grid[i + 3];
      hex += n.toString(16);
    }
    return { fogHex: hex };
  }

  hydrate(data) {
    if (!data || typeof data.fogHex !== 'string' || data.fogHex.length !== GRID_N * GRID_N / 4) return;
    this.exploredCount = 0;
    for (let i = 0; i < data.fogHex.length; i++) {
      const n = parseInt(data.fogHex[i], 16) || 0;
      for (let b = 0; b < 4; b++) {
        const v = (n >> (3 - b)) & 1;
        this.grid[i * 4 + b] = v;
        if (v) this.exploredCount++;
      }
    }
  }

  reset() {
    this.grid.fill(0);
    this.exploredCount = 0;
    this.revealAround(0, 42, 28);
  }
}
