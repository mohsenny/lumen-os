// Round 7: sign-in, right-side stack, Plan drawer in the bottom right. Checks overlaps in every chapter.
import { createRequire } from 'module';
const require = createRequire(process.env.PLAYWRIGHT_FROM || import.meta.url);
const { chromium } = require('playwright');
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const p = await b.newPage({ viewport: { width: 1600, height: 960 } });
const errs = []; p.on('pageerror', (e) => errs.push(e.message));
const w = (ms) => p.waitForTimeout(ms);
const out = '/tmp/lumen-r7/';
const probe = () => p.evaluate(() => {
  const vis = (e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 4 && r.height > 4 && cs.opacity > 0.3 ? r : null; };
  const get = (sel, name) => [...document.querySelectorAll(sel)].map((e) => ({ name, r: vis(e) })).filter((x) => x.r);
  const right = [...get('.pv-thumb', 'thumb'), ...get('.tcard', 'card'), ...get('.req', 'req'), ...get('.shelf', 'shelf')];
  const fixed = [...get('.plan-drawer', 'drawer'), ...get('.plan-tab', 'tab'), ...get('.presence', 'presence'), ...get('.mpill', 'music'), ...get('.status', 'status')];
  const hits = [];
  const hit = (a, c) => a.r.left < c.r.right && a.r.right > c.r.left && a.r.top < c.r.bottom && a.r.bottom > c.r.top;
  for (const a of right) for (const c of fixed) if (hit(a, c)) hits.push(a.name + '/' + c.name);
  for (const a of get('.plan-drawer', 'drawer')) for (const c of [...get('.presence', 'presence'), ...get('.mpill', 'music')]) if (hit(a, c)) hits.push('drawer/' + c.name);
  return { hits, thumbs: right.filter((x) => x.name === 'thumb').length, drawer: get('.plan-drawer', 'd').length };
});
const only = process.argv[2];
const chapters = ['morning', 'work', 'game', 'citizen'];
let shots = 0;
for (const ch of chapters) {
  await p.goto(`http://127.0.0.1:5300/?mute&record&chapter=${ch}`); await w(700);
  if (ch === 'morning') await p.screenshot({ path: out + '1-signin.png' });
  await p.keyboard.press(' '); await w(200);
  const seen = new Set();
  for (let i = 0; i < 45; i++) {
    await p.keyboard.press('ArrowRight'); await w(1500);
    let r = await probe();
    if (r.thumbs < 2 && (await p.locator('.abar .mark').count()) >= 3) { await p.locator('.abar .mark').first().click(); await w(1800); r = await probe(); }
    if (r.hits.length) { const k = i + ':' + r.hits.join(','); if (!seen.has(k)) { seen.add(k); console.log(ch, 'step', i, 'OVERLAP', r.hits.join(',')); } }
    if (r.thumbs >= 2 && !globalThis.t) { globalThis.t = 1; await p.screenshot({ path: out + '2-thumbs.png' }); }
    if (r.drawer && !globalThis.d) { globalThis.d = 1; await p.screenshot({ path: out + '3-peek.png' }); }
  }
}
console.log('errors', errs, 'thumbs', globalThis.t, 'peek', globalThis.d);
await b.close();
