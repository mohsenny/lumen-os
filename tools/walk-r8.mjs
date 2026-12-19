// Round 8: Game chapter. Turntables, then the Blender viewport in its four shading modes.
import { createRequire } from 'module';
const require = createRequire(process.env.PLAYWRIGHT_FROM || import.meta.url);
const { chromium } = require('playwright');
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--use-angle=metal', '--enable-gpu'] });
const p = await b.newPage({ viewport: { width: 1600, height: 960 } });
const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text().slice(0, 160)); });
const w = (ms) => p.waitForTimeout(ms);
const out = '/tmp/lumen-r8/';
const shot = async (name) => { const r = await p.locator('.pv-focus').first().boundingBox(); await p.screenshot({ path: out + name, clip: r }); };
await p.goto('http://127.0.0.1:5300/?mute&record&chapter=game'); await w(800);
await p.keyboard.press(' '); await w(200);
for (let i = 0; i < 20 && !(await p.locator('.pv-focus .gm-turn').count()); i++) { await p.keyboard.press('ArrowRight'); await w(500); }
await w(3500); await shot('1-turntables.png');
for (let i = 0; i < 6 && !(await p.locator('.pv-focus .gm-vp').count()); i++) { await p.keyboard.press('ArrowRight'); await w(300); }
const t0 = Date.now();
const at = async (s, name) => { const d = s * 1000 - (Date.now() - t0); if (d > 0) await w(d); await shot(name); console.log(name, ((Date.now() - t0) / 1000).toFixed(1), await p.locator('.bl-shade .on').getAttribute('title')); };
await at(+(process.env.TW || 2.7), '2-wireframe.png');
await at(+(process.env.TS || 5.3), '3-solid.png');
await at(+(process.env.TM || 7.4), '4-material.png');
await at(+(process.env.TR || 13.5), '5-rendered.png');
// frame rate while rendering
const fps = await p.evaluate(() => new Promise((res) => { let n = 0; const s = performance.now(); const f = () => { n++; if (performance.now() - s < 1000) requestAnimationFrame(f); else res(n); }; requestAnimationFrame(f); }));
console.log('fps', fps, 'errors', errs.slice(0, 8));
await b.close();
