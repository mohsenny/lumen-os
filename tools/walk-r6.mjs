// Round 6 shots: the plan card before and after the change, the Plan drawer peeking, the Plan app, the Citizenship plan.
// Always ?record: the Demo icon and panel never appear in a screenshot.
import { createRequire } from 'module';
const require = createRequire(process.env.PLAYWRIGHT_FROM || import.meta.url);
const { chromium } = require('playwright');
const root = new URL('../prototype/', import.meta.url).pathname;
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const p = await b.newPage({ viewport: { width: 1600, height: 960 }, deviceScaleFactor: 1.25 });
const errs = []; p.on('pageerror', (e) => errs.push(e.message));
const w = (ms) => p.waitForTimeout(ms);
const only = process.argv[2];
const shot = async (name) => { if (!only || name.startsWith(only)) await p.screenshot({ path: root + `shots/r6-${name}.png` }); };
const to = async (n) => { for (let i = 0; i < n; i++) { await p.keyboard.press('ArrowRight'); await w(140); } };

await p.goto('http://127.0.0.1:5300/?mute&record&chapter=work'); await w(500);
await p.keyboard.press(' '); await w(200); // pause, then step by hand
await to(7); await w(1600); await shot('1-plan');
await to(2); await w(1800); await shot('2-changed');
await to(2); await w(1500); await shot('3-peek');
await to(7); await w(3500);
await p.click('.st-apps'); await w(500); await p.click('.ap:has-text("Plan")'); await w(1600); await shot('4-plan-app');
await p.keyboard.press('Escape'); await w(300);

await p.goto('http://127.0.0.1:5300/?mute&record&chapter=citizen'); await w(500);
await p.keyboard.press(' '); await w(200);
await to(10); await w(1800); await shot('5-citizen');
console.log('demo icon present:', await p.locator('.demo-app').count(), 'errors', errs);
await b.close();
