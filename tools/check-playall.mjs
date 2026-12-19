// Plays the Play all chapter in real time and counts how often the sign-in screen shows.
import { createRequire } from 'module';
const require = createRequire(process.env.PLAYWRIGHT_FROM || import.meta.url);
const { chromium } = require('playwright');
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const p = await b.newPage({ viewport: { width: 1600, height: 960 } });
const errs = []; p.on('pageerror', (e) => errs.push(e.message));
await p.goto('http://127.0.0.1:5300/?mute&record&chapter=all');
const t0 = Date.now(); let locks = 0; let wasLock = false; let doneAt = 0; const seen = new Set();
while (Date.now() - t0 < 9 * 60000) {
  const s = await p.evaluate(() => ({
    lock: !!document.querySelector('.lock:not(.gone)'),
    text: document.body.innerText,
  }));
  if (s.lock && !wasLock) { locks++; console.log('sign-in shown at', ((Date.now() - t0) / 1000).toFixed(0), 's'); }
  wasLock = s.lock;
  for (const k of ['Jonas', 'LED-142', 'wanderer', 'immigration']) if (s.text.includes(k) && !seen.has(k)) { seen.add(k); console.log('reached', k, ((Date.now() - t0) / 1000).toFixed(0), 's'); }
  if (!doneAt && s.text.includes('Submitted 6 documents to the immigration office')) doneAt = Date.now();
  if (doneAt && Date.now() - doneAt > 8000) break;
  await p.waitForTimeout(700);
}
console.log('finished', !!doneAt, 'sign-ins', locks, 'seconds', ((Date.now() - t0) / 1000).toFixed(0), 'errors', errs.slice(0, 5));
await b.close();
