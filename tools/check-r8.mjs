// Round 8 checks: Plan items jump to their work, shelf files open quick look, no default scrollbars.
import { createRequire } from 'module';
const require = createRequire(process.env.PLAYWRIGHT_FROM || import.meta.url);
const { chromium } = require('playwright');
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const p = await b.newPage({ viewport: { width: 1600, height: 960 } });
const errs = []; p.on('pageerror', (e) => errs.push(e.message));
const w = (ms) => p.waitForTimeout(ms);
const bars = () => p.evaluate(() => [...document.querySelectorAll('*')].filter((e) => {
  const cs = getComputedStyle(e);
  const over = e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1;
  return over && /(auto|scroll)/.test(cs.overflow + cs.overflowY + cs.overflowX) && (cs.scrollbarWidth !== 'none' || e.offsetWidth - e.clientWidth - parseFloat(cs.borderLeftWidth) - parseFloat(cs.borderRightWidth) > 0);
}).map((e) => e.className.toString().slice(0, 40)));
const state = () => p.evaluate(() => ({ focus: document.querySelector('.pv-focus .pv-in > *')?.className?.toString().slice(0, 30) ?? null, look: !!document.querySelector('.ql'), drawer: !!document.querySelector('.plan-edge.open'), app: document.querySelector('.full-wrap') ? (document.querySelector('.full-bar')?.textContent || 'open') : null }));
const allBars = new Set();
for (const ch of ['morning', 'work', 'game', 'citizen']) {
  await p.goto(`http://127.0.0.1:5300/?mute&record&chapter=${ch}`); await w(600);
  await p.keyboard.press(' ');
  const n = ch === 'work' ? 22 : ch === 'game' ? 9 : 10;
  for (let i = 0; i < n; i++) { await p.keyboard.press('ArrowRight'); await w(250); (await bars()).forEach((x) => allBars.add(ch + ':' + x)); }
  await w(800);
  await p.keyboard.press('p'); await w(700);
  const rows = await p.locator('.plan-edge .pt-row.go').count();
  const res = [];
  for (let i = 0; i < rows; i++) {
    if (!(await p.locator('.plan-edge.open').count())) { await p.keyboard.press('p'); await w(600); }
    const before = await state();
    const t = (await p.locator('.plan-edge .pt-row.go .pt-t').nth(i).innerText()).slice(0, 28);
    await p.locator('.plan-edge .pt-row.go').nth(i).click(); await w(1300);
    const after = await state();
    (await bars()).forEach((x) => allBars.add(ch + ':' + x));
    res.push(`${t} -> ${after.look ? 'quick look' : after.app ? 'app ' + after.app : after.focus ?? 'nothing'}${JSON.stringify(before) === JSON.stringify(after) ? ' (no change)' : ''}`);
    if (after.look || after.app) { await p.keyboard.press('Escape'); await w(400); }
  }
  console.log(ch, 'plan rows', rows, res);
  const shelf = await p.locator('.shelf .sh-item').count();
  for (let i = 0; i < shelf; i++) {
    await p.keyboard.press('Escape'); await w(300);
    await p.locator('.shelf .sh-item').nth(i).click(); await w(700);
    const ql = await p.locator('.ql').count();
    const img = await p.evaluate(() => { const i = document.querySelector('.ql img'); return i ? i.complete && i.naturalWidth > 0 : null; });
    console.log(ch, 'shelf item', i, 'quick look', ql > 0, 'image ok', img);
    await p.keyboard.press('Escape'); await w(300);
  }
}
console.log('scrollbars', [...allBars], 'errors', errs.slice(0, 5));
await b.close();
