import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire(process.env.PLAYWRIGHT_FROM);
const { chromium } = require('playwright');
const OUT = '/tmp/lumen-video/frames';
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  args: ['--autoplay-policy=no-user-gesture-required', '--use-angle=metal', '--enable-gpu-rasterization', '--force-device-scale-factor=1', '--hide-scrollbars'],
});
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
const cdp = await page.context().newCDPSession(page);
const frames = [];
const marks = [];
let ended = null;
page.on('console', (m) => {
  const t = m.text();
  if (!t.startsWith('lumen:')) return;
  const [kind, id, perf, epoch] = t.split(' ');
  marks.push({ kind: kind.slice(6), id, perf: +perf, epoch: +epoch });
  if (kind === 'lumen:end') ended = Date.now();
  process.stdout.write(`${t}\n`);
});
page.on('pageerror', (e) => console.log('pageerror', e.message));
cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
  cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
  const n = frames.length;
  const file = `${OUT}/f${String(n).padStart(6, '0')}.jpg`;
  fs.writeFileSync(file, Buffer.from(data, 'base64'));
  frames.push({ file, ts: metadata.timestamp * 1000 });
});
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 95, maxWidth: 1920, maxHeight: 1080, everyNthFrame: 1 });
const started = Date.now();
await page.goto(process.env.URL);
while (!ended && Date.now() - started < 9 * 60 * 1000) await page.waitForTimeout(500);
await page.waitForTimeout(3500);
const stop = Date.now();
await cdp.send('Page.stopScreencast');
await page.waitForTimeout(300);
fs.writeFileSync('/tmp/lumen-video/capture.json', JSON.stringify({ frames, marks, stop, started }, null, 0));
const span = (frames.at(-1).ts - frames[0].ts) / 1000;
console.log(`frames ${frames.length} span ${span.toFixed(1)}s avg fps ${(frames.length / span).toFixed(1)} ended ${!!ended}`);
await browser.close();
