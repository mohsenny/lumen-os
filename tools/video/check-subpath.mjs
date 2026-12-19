import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire(process.env.PLAYWRIGHT_FROM);
const { chromium } = require('playwright');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const base = 'http://localhost:5341/lumen-os/';
const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
const bad = [], ok = new Set();
page.on('response', (r) => { const u = r.url(); if (r.status() >= 400) bad.push(`${r.status()} ${u}`); else ok.add(u.replace(base, '')); });
page.on('requestfailed', (r) => bad.push(`FAILED ${r.url()} ${r.failure()?.errorText}`));
page.on('pageerror', (e) => bad.push(`pageerror ${e.message}`));
const logs = [];
page.on('console', (m) => { if (m.text().startsWith('lumen:')) logs.push(m.text()); });
await page.goto(base + '?record&chapter=game');
for (let i = 0; i < 14; i++) { await page.waitForTimeout(1500); await page.keyboard.press('ArrowRight'); }
await page.waitForTimeout(4000);
// Every file in public/ must resolve under the subpath.
const files = [];
const walk = (d, p = '') => { for (const f of fs.readdirSync(d, { withFileTypes: true })) f.isDirectory() ? walk(`${d}/${f.name}`, `${p}${f.name}/`) : files.push(p + f.name); };
walk(new URL('../../prototype/public', import.meta.url).pathname);
const st = await page.evaluate(async (fs) => Promise.all(fs.map(async (f) => [f, (await fetch(f)).status])), files);
const missing = st.filter(([, s]) => s !== 200);
console.log('runtime loaded:', [...ok].filter((u) => /\.(glb|m4a|jpg|svg)$/.test(u)).join(' '));
console.log('bad:', bad.length ? bad.join('\n') : 'none');
console.log('public files checked:', st.length, 'non-200:', missing.length ? JSON.stringify(missing) : 'none');
console.log('marks:', logs.slice(0, 6).join(' | '));
await browser.close();
