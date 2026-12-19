// Illustrated nature scenes that sit beside the lake set: dunes at dusk, a headland in mist, a forest clearing.
// node scenes.mjs [width] [height] [outDir] [quality] [scenes,comma,separated]
import { createRequire } from 'module';
import { writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
const require = createRequire('/Users/mohsennasiri/CGM/agent-rooms/package.json');
const { chromium } = require('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const [W = '3840', H = '2160', outDir = join(here, '..'), Q = '0.92', only = 'dunes,headland,clearing'] = process.argv.slice(2);

function draw({ w, h, q, scene }) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d');
  let s = 4242;
  const rnd = () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const lerp = (a, b, t) => a + (b - a) * t;
  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(lerp(v, y[i], t)).toString(16).padStart(2, '0')).join(''); };
  const rgba = (c, a) => `rgba(${hex(c).join(',')},${a})`;
  const table = Array.from({ length: 512 }, () => rnd());
  const n1 = (x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(table[((i % 512) + 512) % 512], table[(((i + 1) % 512) + 512) % 512], u); };
  const fbm1 = (x, oct = 6) => { let v = 0, a = 0.5; for (let k = 0; k < oct; k++) { v += a * n1(x); x *= 2.03; a *= 0.5; } return v; };
  const vgrad = (y0, y1, stops) => { const gr = g.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
  const glow = (x, y, r, c, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(c, a)); gr.addColorStop(1, rgba(c, 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
  const shape = (pts, close = true) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(([a, b]) => g.lineTo(a, b)); if (close) g.closePath(); };
  const sc = h / 2160;
  const pine = (x, base, ht, wd) => {
    const tiers = 7 + Math.floor(rnd() * 3), L = [], R = [];
    for (let k = 0; k <= tiers; k++) {
      const t = k / tiers, y = base - ht + t * ht * 0.92, sp = wd * (0.12 + 0.88 * t) * (0.85 + rnd() * 0.3);
      R.push([x + sp, y + ht * 0.035], [x + sp * 0.45, y + ht * 0.03]); L.push([x - sp, y + ht * 0.035], [x - sp * 0.45, y + ht * 0.03]);
    }
    shape([[x, base - ht * 1.02], ...R, [x + wd * 0.06, base], [x - wd * 0.06, base], ...L.reverse()]); g.fill();
  };
  const deer = (x, y, k, col) => {
    g.fillStyle = col; g.strokeStyle = col; g.lineCap = 'round';
    g.beginPath(); g.ellipse(x, y - 0.68 * k, 0.42 * k, 0.17 * k, -0.05, 0, 7); g.fill();
    g.lineWidth = 0.07 * k;
    [[-0.32, -0.28], [-0.22, -0.18], [0.24, 0.3], [0.32, 0.4]].forEach(([a, c]) => { g.beginPath(); g.moveTo(x + a * k, y - 0.62 * k); g.lineTo(x + c * k, y); g.stroke(); });
    g.lineWidth = 0.16 * k; g.beginPath(); g.moveTo(x + 0.3 * k, y - 0.74 * k); g.quadraticCurveTo(x + 0.46 * k, y - 0.95 * k, x + 0.5 * k, y - 1.12 * k); g.stroke();
    g.beginPath(); g.ellipse(x + 0.58 * k, y - 1.12 * k, 0.15 * k, 0.08 * k, 0.45, 0, 7); g.fill();
    g.beginPath(); g.ellipse(x + 0.46 * k, y - 1.25 * k, 0.04 * k, 0.11 * k, -0.4, 0, 7); g.fill();
    g.beginPath(); g.ellipse(x + 0.53 * k, y - 1.26 * k, 0.04 * k, 0.11 * k, 0.2, 0, 7); g.fill();
  };
  const stars = (n, yMax, a) => { for (let i = 0; i < n; i++) { const x = rnd() * w, y = Math.pow(rnd(), 1.7) * yMax; g.fillStyle = `rgba(240,240,255,${a * (0.3 + rnd() * 0.7) * (1 - y / yMax)})`; g.beginPath(); g.arc(x, y, (1 + rnd() * 1.3) * sc, 0, 7); g.fill(); } };
  const curve = (fn, step = 6) => { const pts = []; for (let x = -step; x <= w + step; x += step) pts.push([x, fn(x / w)]); return pts; };

  if (scene === 'dunes') {
    const HZ = 0.58 * h;
    g.fillStyle = vgrad(0, HZ, [[0, '#120f2a'], [0.4, '#33244f'], [0.75, '#8a4a6e'], [0.93, '#d98466'], [1, '#f2a76f']]); g.fillRect(0, 0, w, HZ + 4);
    stars(140, HZ * 0.55, 0.6);
    const sx = 0.3 * w, sy = 0.555 * h;
    glow(sx, sy, 0.75 * h, '#ff9a6a', 0.35); glow(sx, sy, 0.22 * h, '#ffd2a0', 0.55);
    g.fillStyle = '#ffe6c4'; g.beginPath(); g.arc(sx, sy, 0.034 * h, 0, 7); g.fill();
    // dune layers, far to near: [base, amp, freq, offset, lit, shade]
    const layers = [
      [0.585, 0.045, 0.9, 3, '#b26a70', '#7a4466'], [0.65, 0.10, 0.8, 9, '#9c565e', '#562d55'],
      [0.75, 0.14, 0.7, 17, '#7c424c', '#371c40'], [0.92, 0.17, 0.6, 29, '#4a2536', '#1b0d22'],
    ];
    layers.forEach(([base, amp, fq, off, lit, shade], li) => {
      const crest = (u) => base * h - amp * h * Math.pow(fbm1(u * fq * 2 + off, 2), 1.5) * 2.2 * (1 - 0.5 * Math.exp(-Math.pow((u - 0.5) / 0.2, 2)));
      const top = curve(crest, 4);
      g.fillStyle = lit; shape([...top, [w + 10, h + 10], [-10, h + 10]]); g.fill();
      // lee slopes (falling away from the sun on the left) carry a tapered band of shadow
      const raw = top.map((p, i) => { const nx = top[Math.min(i + 1, top.length - 1)][1] - p[1]; return Math.max(0, nx); });
      const sm = raw.map((_, i) => { let v = 0, n = 0; for (let k = -12; k <= 12; k++) { const j = i + k; if (j >= 0 && j < raw.length) { v += raw[j]; n++; } } return v / n; });
      const depth = (h - base * h + amp * h) * 0.9;
      const bottom = top.map((p, i) => [p[0], p[1] + Math.min(depth, sm[i] * 1.8 * depth / (4 * sc))]);
      g.fillStyle = shade; shape([...top, ...bottom.reverse()]); g.fill();
      g.fillStyle = vgrad((base - amp) * h, base * h + 0.08 * h, [[0, 'rgba(0,0,0,0)'], [1, rgba('#d98466', 0.12 * (1 - li / 4))]]);
      shape([...top, [w + 10, base * h + 0.08 * h], [-10, base * h + 0.08 * h]]); g.fill();
    });
    // a fennec on the near crest, looking at the sun
    const fx = 0.79 * w, fy = (0.92 - 0.17 * Math.pow(fbm1(0.79 * 0.6 * 2 + 29, 2), 1.5) * 2.2 * (1 - 0.5 * Math.exp(-Math.pow(0.29 / 0.2, 2)))) * h + 8 * sc, k = 70 * sc; g.fillStyle = '#1b0d22';
    g.beginPath(); g.ellipse(fx, fy - 0.45 * k, 0.32 * k, 0.4 * k, 0.15, 0, 7); g.fill();
    g.beginPath(); g.arc(fx - 0.12 * k, fy - 0.98 * k, 0.2 * k, 0, 7); g.fill();
    shape([[fx - 0.3 * k, fy - 1.0 * k], [fx - 0.38 * k, fy - 1.55 * k], [fx - 0.12 * k, fy - 1.12 * k]]); g.fill();
    shape([[fx - 0.02 * k, fy - 1.08 * k], [fx + 0.12 * k, fy - 1.6 * k], [fx + 0.1 * k, fy - 1.0 * k]]); g.fill();
    shape([[fx - 0.3 * k, fy - 0.95 * k], [fx - 0.48 * k, fy - 0.88 * k], [fx - 0.28 * k, fy - 0.85 * k]]); g.fill();
    g.beginPath(); g.ellipse(fx + 0.45 * k, fy - 0.08 * k, 0.4 * k, 0.1 * k, -0.2, 0, 7); g.fill();
  }

  if (scene === 'headland') {
    const HZ = 0.6 * h;
    g.fillStyle = vgrad(0, HZ, [[0, '#0b1322'], [0.45, '#1d2a42'], [0.8, '#4d5a76'], [1, '#9a98a8']]); g.fillRect(0, 0, w, HZ + 2);
    const gx = 0.34 * w;
    glow(gx, HZ, 0.6 * h, '#f0b89a', 0.35); glow(gx, HZ, 0.2 * h, '#ffe0c8', 0.4);
    // sea
    g.fillStyle = vgrad(HZ, h, [[0, '#5b6680'], [0.3, '#26324a'], [1, '#0a111e']]); g.fillRect(0, HZ, w, h - HZ);
    for (let i = 0; i < 90; i++) {
      const t = rnd(), y = HZ + 3 + Math.pow(t, 1.5) * (h - HZ) * 0.85, len = (0.01 + rnd() * 0.07) * w * (1 + t);
      const cx = gx + (rnd() - 0.5) * w * (0.08 + t * 0.35);
      g.strokeStyle = `rgba(255,226,205,${(0.08 + rnd() * 0.35) * (1 - t) * (1 - Math.min(1, Math.abs(cx - gx) / (0.4 * w)))})`;
      g.lineWidth = (1.5 + rnd() * 2) * sc; g.beginPath(); g.moveTo(cx - len / 2, y); g.lineTo(cx + len / 2, y); g.stroke();
    }
    // headlands receding into mist: [x of cliff edge, height at edge, colour, mist]
    const heads = [[0.5, 0.035, '#5d6883', 0.5], [0.6, 0.075, '#434e6a', 0.4], [0.72, 0.15, '#2b3551', 0.28], [0.85, 0.32, '#131a2b', 0.15]];
    const headTop = (fx, hh, i, u) => HZ - hh * h * (1 + Math.min(1, (u - fx) * 4) * 0.35) * (1 - 0.6 * Math.exp(-Math.max(0, u - fx) * 60)) - (fbm1(u * 9 + i * 7, 4) - 0.5) * 0.02 * h * Math.min(1, (u - fx) * 20);
    const headPoly = (fx, hh, i) => {
      const top = []; for (let x = fx * w; x <= w + 8; x += 6) top.push([x, headTop(fx, hh, i, x / w)]);
      const face = []; const ty = top[2][1];
      for (let k = 0; k <= 24; k++) { const t = k / 24; face.push([fx * w - Math.pow(t, 1.8) * 0.035 * w * (1 + i * 0.6) + (fbm1(t * 7 + i * 3) - 0.5) * 0.005 * w, ty + t * (HZ - ty)]); }
      return [...face.reverse(), ...top, [w + 10, HZ + 1]];
    };
    heads.forEach(([fx, hh, c, mist], i) => {
      const poly = headPoly(fx, hh, i);
      g.fillStyle = c; shape(poly); g.fill();
      // its reflection, short and faint
      g.fillStyle = rgba(c, 0.32); shape(poly.map(([x, y]) => [x, HZ + (HZ - y) * 0.35])); g.fill();
      // mist pooling at the foot of every headland, across the whole bay
      g.fillStyle = vgrad(HZ - 0.07 * h, HZ + 0.01 * h, [[0, rgba('#c9c3cc', 0)], [1, rgba('#c9c3cc', mist * 0.5)]]);
      g.fillRect(0, HZ - 0.07 * h, w, 0.08 * h);
      if (i === 1) {
        // the lighthouse: a small white tower, its lamp lit, a faint beam out to sea
        const lx = (fx + 0.03) * w, ly = headTop(fx, hh, i, fx + 0.03) + 3 * sc, lh = 0.04 * h;
        g.fillStyle = '#d9d6dc'; shape([[lx - 0.0055 * h, ly], [lx - 0.0035 * h, ly - lh], [lx + 0.0035 * h, ly - lh], [lx + 0.0055 * h, ly]]); g.fill();
        g.fillStyle = c; g.fillRect(lx - 0.005 * h, ly - lh - 0.011 * h, 0.01 * h, 0.004 * h);
        const beam = g.createLinearGradient(lx, 0, lx - 0.42 * w, 0); beam.addColorStop(0, 'rgba(255,236,200,0.2)'); beam.addColorStop(1, 'rgba(255,236,200,0)');
        g.fillStyle = beam; shape([[lx, ly - lh - 0.006 * h], [lx - 0.42 * w, ly - lh - 0.055 * h], [lx - 0.42 * w, ly - lh + 0.025 * h]]); g.fill();
        glow(lx, ly - lh - 0.006 * h, 0.05 * h, '#ffe8c0', 0.8);
      }
    });
    // a low sea stack far out on the left, and two gulls
    g.fillStyle = '#4f5a74'; shape([[0.1 * w, HZ + 1], [0.105 * w, HZ - 0.03 * h], [0.115 * w, HZ - 0.034 * h], [0.123 * w, HZ + 1]]); g.fill();
    g.strokeStyle = '#1a2236'; g.lineWidth = 3 * sc; g.lineCap = 'round';
    [[0.22, 0.3, 22], [0.25, 0.33, 16]].forEach(([x, y, r]) => { g.beginPath(); g.moveTo(x * w - r * sc, y * h); g.quadraticCurveTo(x * w - r * 0.5 * sc, y * h - r * 0.5 * sc, x * w, y * h); g.quadraticCurveTo(x * w + r * 0.5 * sc, y * h - r * 0.5 * sc, x * w + r * sc, y * h); g.stroke(); });
  }

  if (scene === 'clearing') {
    const HZ = 0.6 * h;
    g.fillStyle = vgrad(0, HZ, [[0, '#0b201f'], [0.55, '#284a43'], [1, '#7f9c84']]); g.fillRect(0, 0, w, HZ + 2);
    glow(0.42 * w, 0.05 * h, 0.75 * h, '#f2d9a0', 0.35);
    // the meadow: one soft ground, brighter where the light lands
    g.fillStyle = vgrad(HZ, h, [[0, '#7c9479'], [0.35, '#3d5a4c'], [1, '#0d1d1b']]); g.fillRect(0, HZ - 2, w, h - HZ + 2);
    const pool = g.createRadialGradient(0.55 * w, 0.78 * h, 0, 0.55 * w, 0.78 * h, 0.4 * w); pool.addColorStop(0, rgba('#d8d29a', 0.35)); pool.addColorStop(1, rgba('#d8d29a', 0));
    g.save(); g.beginPath(); g.rect(0, HZ, w, h - HZ); g.clip(); g.translate(0, 0.78 * h); g.scale(1, 0.35); g.translate(0, -0.78 * h); g.fillStyle = pool; g.fillRect(0, -3 * h, w, 7 * h); g.restore();
    // rows of pines, far (hazy) to near (dark), leaving the clearing open
    const rows = [[0.605, 0.09, '#69887a', 0.0035, null], [0.64, 0.17, '#4a6a5e', 0.006, [0.36, 0.66]], [0.70, 0.27, '#2c4a43', 0.009, [0.28, 0.74]], [0.80, 0.45, '#162d29', 0.014, [0.2, 0.83]], [0.97, 0.8, '#081514', 0.024, [0.13, 0.89]]];
    rows.forEach(([base, ht, c, gap, open], ri) => {
      g.fillStyle = c;
      for (let x = -0.02 * w; x < 1.02 * w; x += w * gap * (0.7 + rnd() * 0.9)) {
        const u = x / w; if (open && u > open[0] && u < open[1]) continue;
        const edge = open ? Math.min(Math.abs(u - open[0]), Math.abs(u - open[1])) : 1;
        const th = ht * h * (0.55 + 0.45 * rnd()) * (open ? Math.min(1, 0.55 + edge * 5) : 1);
        pine(x, base * h + rnd() * 0.012 * h, th, th * 0.2);
      }
      g.fillStyle = vgrad(base * h - 0.05 * h, base * h + 0.04 * h, [[0, rgba('#dfe6cc', 0)], [0.6, rgba('#dfe6cc', 0.13 - ri * 0.025)], [1, rgba('#dfe6cc', 0)]]);
      g.fillRect(0, base * h - 0.05 * h, w, 0.09 * h);
    });
    // broad, soft shafts of light slanting in from the upper left
    g.globalCompositeOperation = 'screen';
    const ang = 0.38;
    for (let i = 0; i < 7; i++) {
      const x0 = (0.14 + i * 0.07 + (rnd() - 0.5) * 0.06) * w, wd = (0.02 + rnd() * 0.05) * w, len = 1.0 * h;
      const dx = Math.sin(ang) * len, dy = Math.cos(ang) * len;
      const gr = g.createLinearGradient(x0, 0, x0 + dx, dy); gr.addColorStop(0, rgba('#fff0c8', 0)); gr.addColorStop(0.18, rgba('#fff0c8', 0.05 + rnd() * 0.05)); gr.addColorStop(0.75, rgba('#fff0c8', 0.025)); gr.addColorStop(1, rgba('#fff0c8', 0));
      g.fillStyle = gr; shape([[x0, -10], [x0 + wd, -10], [x0 + wd * 1.6 + dx, dy], [x0 + dx, dy]]); g.fill();
    }
    g.globalCompositeOperation = 'source-over';
    deer(0.6 * w, 0.8 * h, 75 * sc, '#14282a');
  }

  const img = g.getImageData(0, 0, w, h), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const n = (rnd() + rnd() - 1) * 5; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(img, 0, 0);
  return cv.toDataURL('image/jpeg', q);
}

const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const p = await b.newPage();
for (const scene of only.split(',')) {
  const url = await p.evaluate(draw, { w: +W, h: +H, q: +Q, scene });
  const buf = Buffer.from(url.split(',')[1], 'base64');
  const out = join(outDir, `scene-${scene}.jpg`);
  writeFileSync(out, buf); console.log(out, (buf.length / 1e6).toFixed(2), 'MB');
}
await b.close();
