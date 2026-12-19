// Round 2: Morning and Work session chapters in free mode (dev server on 5300), at most 6 screenshots.
import { createRequire } from 'module';
const require = createRequire(process.env.PLAYWRIGHT_FROM || import.meta.url);
const { chromium } = require('playwright');
const out = new URL('../prototype/shots/', import.meta.url).pathname;
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const p = await b.newPage({ viewport: { width: 1600, height: 960 }, deviceScaleFactor: 1.25 });
const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
const shot = (n) => p.screenshot({ path: out + 'r2-' + n + '.png' });
const w = (ms) => p.waitForTimeout(ms);
const to = async (n) => { for (let i = 0; i < n; i++) { await p.keyboard.press('ArrowRight'); await w(60); } };
const open = async (chapter) => {
  await p.goto(`http://127.0.0.1:5300/?mute&record&chapter=${chapter}`);
  await p.click('.seg button:has-text("Free")');
  await p.keyboard.press('h');
  await p.mouse.move(5, 500);
  await w(400);
};
const only = process.argv[2];
const want = (n) => !only || only.split(',').includes(String(n));

if (want(1)) {
  await open('morning'); await p.keyboard.press('h'); await to(6); await w(3800);
  await p.click('.chap-btn'); await w(600); await shot('1-morning-day');
}
if (want(2) || want(3) || want(4) || want(5) || want(6)) {
  await open('work');
  await to(6); await w(4200); if (want(2)) await shot('2-work-recap');
  await to(3); await w(6200); if (want(3)) await shot('3-work-app');
  await to(3); await w(3600); if (want(4)) await shot('4-work-takeover');
  await to(4); await w(3000); await to(2); await w(900); if (want(5)) await shot('5-work-rewind');
  await to(2); await w(1800); if (want(6)) await shot('6-work-push');
  const fp = await p.locator('.req .fp').boundingBox();
  await p.mouse.move(fp.x + fp.width / 2, fp.y + fp.height / 2); await p.mouse.down(); await w(1400); await p.mouse.up();
  await w(1800);
  console.log('after yes:', await p.locator('.abar .mark').count(), 'marks; step text:', await p.locator('.cap.lumen').textContent().catch(() => ''));
}
await b.close();
console.log(errs.length ? 'ERRORS:\n' + [...new Set(errs)].join('\n') : 'no page errors');
