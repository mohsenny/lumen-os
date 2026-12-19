// Contact sheet of candidate images, one screenshot.
import fs from 'fs';
import { createRequire } from 'module';
const require = createRequire(process.env.PLAYWRIGHT_FROM || import.meta.url);
const { chromium } = require('playwright');
const dir = process.argv[2];
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.jpg')).sort();
const html = `<body style="margin:0;background:#111;color:#fff;font:12px sans-serif;display:grid;grid-template-columns:repeat(6,1fr);gap:4px">${files.map((f) => `<div><img src="file://${dir}/${f}" style="width:100%;height:120px;object-fit:cover;display:block"><div>${f}</div></div>`).join('')}</body>`;
fs.writeFileSync(dir + '/sheet.html', html);
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const p = await b.newPage({ viewport: { width: 1200, height: 800 } });
await p.goto('file://' + dir + '/sheet.html'); await p.waitForTimeout(800);
await p.screenshot({ path: dir + '/sheet.png', fullPage: true });
await b.close();
