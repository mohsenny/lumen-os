// Round 4 walk (dev server on 5300): sign-in once in Play all, Demo panel open, jump, close on play.
import { createRequire } from 'module';
const require = createRequire(process.env.PLAYWRIGHT_FROM || import.meta.url);
const { chromium } = require('playwright');
const root = new URL('../prototype/', import.meta.url).pathname;
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const p = await b.newPage({ viewport: { width: 1600, height: 960 }, deviceScaleFactor: 1.25 });
const errs = []; p.on('pageerror', (e) => errs.push(e.message));
const w = (ms) => p.waitForTimeout(ms);
await p.goto('http://127.0.0.1:5300/?mute'); await w(600);
await p.click('.demo-app'); await w(600);
console.log('panel open', await p.locator('.dpanel').count());
await p.screenshot({ path: root + 'shots/r4-1-panel.png' });
await p.click('.dchaps button:has-text("Play all")'); await w(300);
console.log('closed after chapter pick', await p.locator('.dpanel').count());
let locks = 0, prev = false, desk = 0;
for (let i = 0; i < 75; i++) {
  const on = await p.evaluate(() => { const l = document.querySelector('.lock'); return !!l && !l.classList.contains('gone'); });
  if (on && !prev) locks++;
  prev = on;
  await p.keyboard.press('ArrowRight'); await w(120);
}
console.log('lock screens seen in Play all:', locks, 'clock', await p.locator('.lk-clock').first().textContent());
await p.click('.demo-app'); await w(500);
const marks = await p.locator('.dscrub button').count();
await p.locator('.dscrub button').nth(Math.floor(marks / 2)).click(); await w(700);
console.log('checkpoints', marks, 'now at', await p.locator('.dscrub button.now').count());
await p.screenshot({ path: root + 'shots/r4-2-jumped.png' });
if (await p.locator('.dbtn.big[aria-label=Pause]').count()) { await p.click('.dbtn.big'); await w(200); }
await p.click('.dbtn.big'); await w(500);
console.log('panel after play', await p.locator('.dpanel').count());
await p.screenshot({ path: root + 'shots/r4-3-playing.png' });
// single chapter after sign-in skips sign-in
await p.keyboard.press('2'); await w(400);
console.log('lock visible on chapter 2:', await p.evaluate(() => !document.querySelector('.lock').classList.contains('gone')));
console.log('errors', errs);
await b.close();
