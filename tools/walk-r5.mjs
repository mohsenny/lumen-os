// Round 5 shots: sign-in, a mail preview, the terminal (dev server on 5300).
import { createRequire } from 'module';
const require = createRequire(process.env.PLAYWRIGHT_FROM || import.meta.url);
const { chromium } = require('playwright');
const root = new URL('../prototype/', import.meta.url).pathname;
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const p = await b.newPage({ viewport: { width: 1600, height: 960 }, deviceScaleFactor: 1.25 });
const errs = []; p.on('pageerror', (e) => errs.push(e.message));
const w = (ms) => p.waitForTimeout(ms);
await p.goto('http://127.0.0.1:5300/?mute&record'); await w(2200);
await p.screenshot({ path: root + 'shots/r5-1-signin.png' });
for (let i = 0; i < 40; i++) {
  const on = await p.evaluate(() => !document.querySelector('.lock').classList.contains('gone'));
  if (!on) break;
  await p.keyboard.press('ArrowRight'); await w(400);
}
await w(1500);
const apps = async (name) => { await p.click('.st-apps'); await w(500); await p.click(`.ap:has-text("${name}")`); await w(1800); };
await apps('Mail');
await p.screenshot({ path: root + 'shots/r5-2-mail.png' });
await p.click('.full-bar button'); await w(500);
await apps('Terminal');
await p.screenshot({ path: root + 'shots/r5-3-terminal.png' });
console.log('errors', errs);
await b.close();
