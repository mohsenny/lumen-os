// Layered landscape set: one composition, three moods. Flat vector shapes on a 2D canvas.
// node landscape.mjs [width] [height] [outDir] [quality] [moods,comma,separated]
import { createRequire } from 'module';
import { writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
const require = createRequire('/Users/mohsennasiri/CGM/agent-rooms/package.json');
const { chromium } = require('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const [W = '3840', H = '2160', outDir = join(here, '..'), Q = '0.92', only = 'day,evening,night'] = process.argv.slice(2);

const MOODS = {
  day: {
    sky: [[0, '#1d4f5c'], [0.45, '#3f7f84'], [0.8, '#b9b98f'], [1, '#e8cf93']],
    orb: { x: 0.6, y: 0.415, r: 0.036, core: '#fff3d6', glow: 'rgba(255,226,160,0.55)', glowR: 0.42 },
    haze: '#a9c3ae', far: '#5f8f8f', near: '#123a40', ground: '#0b2328',
    lake: ['#7aa59f', '#24545b'], shimmer: 'rgba(255,236,190,0.55)', stars: 0, animal: 'heron',
  },
  evening: {
    sky: [[0, '#1c1036'], [0.35, '#4a2366'], [0.68, '#a8457a'], [0.88, '#ee8452'], [1, '#f8b267']],
    orb: { x: 0.6, y: 0.435, r: 0.045, core: '#ffe0b0', glow: 'rgba(255,150,90,0.6)', glowR: 0.5 },
    haze: '#c56f86', far: '#7a3b6e', near: '#2a1238', ground: '#140920',
    lake: ['#b0607a', '#2a1538'], shimmer: 'rgba(255,190,130,0.6)', stars: 60, animal: 'deer',
  },
  night: {
    sky: [[0, '#03060f'], [0.5, '#0a1430'], [0.85, '#1a2c57'], [1, '#2a3f70']],
    orb: { x: 0.62, y: 0.3, r: 0.026, core: '#f3f0e4', glow: 'rgba(170,190,255,0.35)', glowR: 0.32 },
    haze: '#3a5184', far: '#22345e', near: '#0c1630', ground: '#050a17',
    lake: ['#1e3060', '#060b1a'], shimmer: 'rgba(220,228,255,0.55)', stars: 900, animal: 'deer',
  },
};

const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const p = await b.newPage();
for (const mood of only.split(',')) {
  const url = await p.evaluate(({ w, h, m, q, seedBase }) => {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const g = cv.getContext('2d');
    let s = seedBase;
    const rnd = () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const lerp = (a, b, t) => a + (b - a) * t;
    const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
    const mix = (a, b, t) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(lerp(v, y[i], t)).toString(16).padStart(2, '0')).join(''); };
    const rgba = (c, a) => `rgba(${hex(c).join(',')},${a})`;
    // 1D value noise from a fixed table so every mood shares the same ridgelines
    const table = Array.from({ length: 512 }, () => rnd());
    const n1 = (x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(table[i & 511], table[(i + 1) & 511], u); };
    const fbm1 = (x) => { let v = 0, a = 0.5; for (let k = 0; k < 6; k++) { v += a * n1(x); x *= 2.03; a *= 0.5; } return v; };

    const HZ = 0.655 * h; // waterline
    const DIP = m.orb.x;
    // sky
    const sky = g.createLinearGradient(0, 0, 0, HZ);
    m.sky.forEach(([o, c]) => sky.addColorStop(o, c));
    g.fillStyle = sky; g.fillRect(0, 0, w, HZ + 2);
    // stars
    for (let i = 0; i < m.stars; i++) {
      const x = rnd() * w, y = Math.pow(rnd(), 1.6) * HZ * 0.8, r = (rnd() < 0.04 ? 2.6 : 1.1 + rnd() * 1.2) * w / 3840;
      g.fillStyle = `rgba(235,240,255,${(0.25 + rnd() * 0.7) * (1 - y / (HZ * 0.9))})`;
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
    // sun or moon glow
    const O = m.orb, ox = O.x * w, oy = O.y * h;
    const gl = g.createRadialGradient(ox, oy, 0, ox, oy, O.glowR * h);
    gl.addColorStop(0, O.glow); gl.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gl; g.fillRect(0, 0, w, HZ);
    g.fillStyle = O.core; g.beginPath(); g.arc(ox, oy, O.r * h, 0, 7); g.fill();

    // ridges, back to front: [base y, height, roughness, x offset, colour mix toward near]
    const ridges = [
      [0.50, 0.20, 0.9, 3.0, 0.0], [0.56, 0.16, 1.4, 11.0, 0.25], [0.61, 0.13, 1.9, 23.0, 0.5], [0.655, 0.09, 2.6, 37.0, 0.75],
    ];
    const ridgePath = (r, mirror) => {
      const [by, hh, rough, off] = r; const path = new Path2D();
      path.moveTo(0, mirror ? HZ : HZ);
      for (let x = 0; x <= w; x += 6) {
        const u = x / w;
        // calm dip in the middle third so the centre stays quiet
        const calm = 1 - 0.7 * Math.exp(-Math.pow((u - DIP) / 0.17, 2));
        const v = Math.pow(fbm1(u * rough * 2.2 + off), 1.6) * 1.9 * calm;
        let y = by * h - v * hh * h;
        y = Math.min(y, HZ);
        path.lineTo(x, mirror ? HZ + (HZ - y) * 0.5 : y);
      }
      path.lineTo(w, HZ); path.closePath(); return path;
    };
    const ridgeFill = (i, mirror) => {
      const t = ridges[i][4];
      const top = mix(m.far, m.near, t);
      const ty = ridges[i][0] * h - ridges[i][1] * h;
      const gr = g.createLinearGradient(0, mirror ? HZ + (HZ - ty) * 0.5 : ty, 0, HZ);
      gr.addColorStop(0, top); gr.addColorStop(1, mix(m.haze, top, 0.35 + t * 0.5));
      return gr;
    };
    ridges.forEach((r, i) => {
      g.fillStyle = ridgeFill(i); g.fill(ridgePath(r, false));
      // a band of mist at the foot of each ridge
      const mist = g.createLinearGradient(0, HZ - 0.05 * h, 0, HZ);
      mist.addColorStop(0, 'rgba(0,0,0,0)'); mist.addColorStop(1, rgba(m.haze, 0.12));
      g.fillStyle = mist; g.fill(ridgePath(r, false));
    });

    s = seedBase + 7; // same trees in every mood
    // far-shore treeline
    const pine = (x, base, ht, wd, jag) => {
      const tiers = 7 + Math.floor(rnd() * 3);
      const L = [], R = [];
      for (let k = 0; k <= tiers; k++) {
        const t = k / tiers, y = base - ht + t * ht * 0.92;
        const spread = wd * (0.12 + 0.88 * t) * (0.85 + rnd() * 0.3 * jag);
        R.push([x + spread, y + ht * 0.035]); R.push([x + spread * 0.45, y + ht * 0.03]);
        L.push([x - spread, y + ht * 0.035]); L.push([x - spread * 0.45, y + ht * 0.03]);
      }
      g.beginPath(); g.moveTo(x, base - ht * 1.02);
      R.forEach(([a, c]) => g.lineTo(a, c));
      g.lineTo(x + wd * 0.06, base); g.lineTo(x - wd * 0.06, base);
      L.reverse().forEach(([a, c]) => g.lineTo(a, c));
      g.closePath(); g.fill();
    };
    const shore = mix(m.near, m.ground, 0.5);
    g.fillStyle = shore;
    g.fillRect(0, HZ - 0.004 * h, w, 0.006 * h);
    for (let x = 0; x < w; x += w * (0.003 + rnd() * 0.004)) {
      const u = x / w; if (u > 0.36 && u < 0.6 && rnd() < 0.8) continue;
      pine(x, HZ + 1, h * (0.012 + rnd() * 0.02), h * 0.006, 1);
    }

    // lake: mirrored sky, mirrored ridges, then light on the water
    const lake = g.createLinearGradient(0, HZ, 0, h);
    lake.addColorStop(0, m.lake[0]); lake.addColorStop(1, m.lake[1]);
    g.fillStyle = lake; g.fillRect(0, HZ, w, h - HZ);
    g.save(); g.globalAlpha = 0.45;
    ridges.forEach((r, i) => { g.fillStyle = ridgeFill(i, true); g.fill(ridgePath(r, true)); });
    g.restore();
    const veil = g.createLinearGradient(0, HZ, 0, h);
    veil.addColorStop(0, 'rgba(0,0,0,0)'); veil.addColorStop(1, rgba(m.lake[1], 0.85));
    g.fillStyle = veil; g.fillRect(0, HZ, w, h - HZ);
    // shimmer column under the sun or moon, and faint ripple lines across the lake
    for (let i = 0; i < 70; i++) {
      const t = rnd(), y = HZ + 4 + Math.pow(t, 1.4) * (h - HZ) * 0.7;
      const len = (0.01 + rnd() * 0.05) * w * (1 - t * 0.5);
      const cx = ox + (rnd() - 0.5) * w * 0.05 * (1 + t * 2);
      g.strokeStyle = m.shimmer.replace(/[\d.]+\)$/, `${(0.15 + rnd() * 0.6) * (1 - t)})`);
      g.lineWidth = (1.5 + rnd() * 2.5) * w / 3840;
      g.beginPath(); g.moveTo(cx - len / 2, y); g.lineTo(cx + len / 2, y); g.stroke();
    }
    for (let i = 0; i < 40; i++) {
      const y = HZ + 10 + rnd() * (h - HZ) * 0.6, x = rnd() * w, len = (0.03 + rnd() * 0.12) * w;
      g.strokeStyle = 'rgba(255,255,255,0.035)'; g.lineWidth = 2 * w / 3840;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + len, y); g.stroke();
    }

    // foreground banks and pines, framing the edges only
    g.fillStyle = m.ground;
    const bank = (pts) => { g.beginPath(); g.moveTo(pts[0][0] * w, pts[0][1] * h); pts.slice(1).forEach(([a, c]) => g.lineTo(a * w, c * h)); g.closePath(); g.fill(); };
    const curve = (x0, x1, y0, y1, seed) => { const pts = []; for (let i = 0; i <= 60; i++) { const t = i / 60; pts.push([lerp(x0, x1, t), lerp(y0, y1, t * t * (3 - 2 * t)) + (fbm1(t * 6 + seed) - 0.5) * 0.012]); } return pts; };
    bank([[0, 1], ...curve(0, 0.34, 0.80, 0.94, 50), [0.4, 1]]);
    bank([[1, 1], ...curve(1, 0.74, 0.78, 0.92, 70), [0.68, 1]]);
    const cluster = (x0, x1, yb, n, hmin, hmax) => {
      const xs = Array.from({ length: n }, () => lerp(x0, x1, rnd())).sort((a, c) => Math.abs(a - (x0 + x1) / 2) - Math.abs(c - (x0 + x1) / 2)).reverse();
      xs.forEach((x) => { const edge = 1 - Math.abs(x - (x0 + x1) / 2) / ((x1 - x0) / 2); const ht = lerp(hmin, hmax, 0.35 + 0.65 * edge * rnd()); pine(x * w, yb * h + rnd() * 0.02 * h, ht * h, ht * h * 0.19, 1); });
    };
    g.fillStyle = m.ground;
    cluster(-0.03, 0.17, 0.86, 9, 0.30, 0.70);
    cluster(0.86, 1.03, 0.84, 8, 0.28, 0.66);

    // one small animal at the water's edge
    const A = (dx, dy) => [m.animal === 'heron' ? 0.775 * w + dx : 0.255 * w + dx, (m.animal === 'heron' ? 0.905 : 0.915) * h + dy];
    const sc = h / 2160;
    g.fillStyle = m.ground; g.strokeStyle = m.ground; g.lineCap = 'round';
    if (m.animal === 'deer') {
      const [x, y] = A(0, 0), k = 105 * sc;
      g.beginPath(); g.ellipse(x, y - 0.68 * k, 0.42 * k, 0.17 * k, -0.05, 0, 7); g.fill();
      g.lineWidth = 0.07 * k;
      [[-0.32, -0.28], [-0.22, -0.18], [0.24, 0.3], [0.32, 0.4]].forEach(([a, c]) => { g.beginPath(); g.moveTo(x + a * k, y - 0.62 * k); g.lineTo(x + c * k, y); g.stroke(); });
      g.lineWidth = 0.16 * k; g.beginPath(); g.moveTo(x + 0.3 * k, y - 0.74 * k); g.quadraticCurveTo(x + 0.46 * k, y - 0.95 * k, x + 0.5 * k, y - 1.12 * k); g.stroke();
      g.beginPath(); g.ellipse(x + 0.58 * k, y - 1.12 * k, 0.15 * k, 0.08 * k, 0.45, 0, 7); g.fill();
      g.beginPath(); g.ellipse(x + 0.46 * k, y - 1.25 * k, 0.04 * k, 0.11 * k, -0.4, 0, 7); g.fill();
      g.beginPath(); g.ellipse(x + 0.53 * k, y - 1.26 * k, 0.04 * k, 0.11 * k, 0.2, 0, 7); g.fill();
      g.beginPath(); g.ellipse(x - 0.42 * k, y - 0.76 * k, 0.06 * k, 0.04 * k, 0.6, 0, 7); g.fill();
    } else {
      const [x, y] = A(0, 0), k = 115 * sc;
      g.beginPath(); g.ellipse(x, y - 0.75 * k, 0.28 * k, 0.12 * k, -0.35, 0, 7); g.fill();
      g.beginPath(); g.moveTo(x - 0.2 * k, y - 0.7 * k); g.lineTo(x - 0.55 * k, y - 0.52 * k); g.lineTo(x - 0.18 * k, y - 0.62 * k); g.fill();
      g.lineWidth = 0.05 * k; g.beginPath(); g.moveTo(x + 0.2 * k, y - 0.85 * k); g.bezierCurveTo(x + 0.4 * k, y - 1.0 * k, x + 0.1 * k, y - 1.15 * k, x + 0.25 * k, y - 1.35 * k); g.stroke();
      g.beginPath(); g.ellipse(x + 0.28 * k, y - 1.37 * k, 0.07 * k, 0.045 * k, 0, 0, 7); g.fill();
      g.lineWidth = 0.025 * k; g.beginPath(); g.moveTo(x + 0.33 * k, y - 1.37 * k); g.lineTo(x + 0.55 * k, y - 1.32 * k); g.stroke();
      g.beginPath(); g.moveTo(x - 0.02 * k, y - 0.66 * k); g.lineTo(x - 0.05 * k, y); g.moveTo(x + 0.05 * k, y - 0.66 * k); g.lineTo(x + 0.08 * k, y); g.stroke();
      // its reflection, broken by ripples
      g.globalAlpha = 0.25; g.lineWidth = 0.05 * k;
      g.beginPath(); g.moveTo(x - 0.05 * k, y + 0.02 * k); g.lineTo(x - 0.02 * k, y + 0.5 * k); g.stroke(); g.globalAlpha = 1;
    }

    // light grain over everything
    const img = g.getImageData(0, 0, w, h), d = img.data;
    for (let i = 0; i < d.length; i += 4) { const n = (rnd() + rnd() - 1) * 5; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
    g.putImageData(img, 0, 0);
    return cv.toDataURL('image/jpeg', q);
  }, { w: +W, h: +H, m: MOODS[mood], q: +Q, seedBase: 20261219 });
  const buf = Buffer.from(url.split(',')[1], 'base64');
  const out = join(outDir, `landscape-${mood}.jpg`);
  writeFileSync(out, buf);
  console.log(out, (buf.length / 1e6).toFixed(2), 'MB');
}
await b.close();
