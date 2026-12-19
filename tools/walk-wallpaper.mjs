import { createRequire } from 'module';
const require = createRequire(process.env.PLAYWRIGHT_FROM || import.meta.url);
const { chromium } = require('playwright');
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
const errs = []; p.on('pageerror', (e) => errs.push(e.message));
const w = (ms) => p.waitForTimeout(ms);
const out = '/tmp/lumen-wp/';
await p.goto('http://127.0.0.1:5300/?record&mute&chapter=morning'); await w(1500);
await p.screenshot({ path: out + '1-signin.png' });
await p.keyboard.press(' ').catch(() => {});
for (let i = 0; i < 12; i++) { await p.keyboard.press('ArrowRight'); await w(500); }
await w(2500); await p.screenshot({ path: out + '2-desktop.png' });
await p.locator('.status').click(); await w(1200);
await p.screenshot({ path: out + '3-quick.png' });
console.log('errors', errs);
await b.close();
