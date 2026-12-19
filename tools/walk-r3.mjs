// Round 3 walk (dev server on 5300): at most 8 screenshots, plus the shelf render and checks.
import { createRequire } from 'module';
const require = createRequire(process.env.PLAYWRIGHT_FROM || import.meta.url);
const { chromium } = require('playwright');
const root = new URL('../prototype/', import.meta.url).pathname;
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--use-angle=metal', '--enable-gpu'] });
const p = await b.newPage({ viewport: { width: 1600, height: 960 }, deviceScaleFactor: 1.25 });
const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
const shot = (n) => p.screenshot({ path: root + 'shots/r3-' + n + '.png' });
const w = (ms) => p.waitForTimeout(ms);
const to = async (n) => { for (let i = 0; i < n; i++) { await p.keyboard.press('ArrowRight'); await w(60); } };
const open = async (chapter) => {
  await p.goto(`http://127.0.0.1:5300/?mute&record&chapter=${chapter}`);
  await w(500);
  await p.click('.dknob'); await p.click('.seg button:has-text("Free")'); await p.click('.dknob');
  await p.mouse.move(800, 940); await w(300);
};
const only = process.argv[2];
const want = (n) => !only || only.split(',').includes(String(n));

if (want('audio')) {
  await p.goto('http://127.0.0.1:5300/?mute&record');
  const r = await p.evaluate(async () => {
    const lines = await (await fetch('/src/lines.json')).json();
    const ctx = new AudioContext(); const out = [];
    for (const id of Object.keys(lines)) {
      try { const buf = await (await fetch(`voice/${id}.m4a`)).arrayBuffer(); const a = await ctx.decodeAudioData(buf); out.push(`${id} ${a.duration.toFixed(1)}s`); }
      catch (e) { out.push(`${id} FAILED ${e}`); }
    }
    return out;
  });
  console.log('audio:', r.join(', '));
}
if (want(1)) {
  await open('morning'); await to(6); await w(4200);
  await p.click('.dknob'); await w(500); await shot('1-morning'); await p.click('.dknob');
}
if (want(2) || want(3) || want(7) || want('fix')) {
  await open('work');
  await to(9); await w(2500);
  if (want(2)) { await p.click('.status'); await w(700); await shot('2-quick'); }
  if (want(3)) { if (!want(2)) { await p.click('.status'); await w(500); } await p.click('.qc-sys'); await w(2600); await shot('3-system'); await p.keyboard.press('Escape'); }
  if (want('fix')) {
    await to(5); await w(5600);
    console.log('takeover names:', await p.locator('.cd .nm').allTextContents());
    await to(1); await w(1200); await to(1); await w(800);
    console.log('after close:', await p.locator('.cd .nm').allTextContents());
    await to(7); await w(1500);
  } else await to(13);
  if (want(7)) { await w(2000); await p.click('.mpill'); await w(900); await shot('7-standup-media'); await p.keyboard.press('Escape'); }
}
if (want(4) || want(5)) {
  await open('game');
  await to(5); await w(3500); if (want(4)) await shot('4-game-turntables');
  await to(2); await w(1500);
  await to(1); await w(4300); if (want(5)) await shot('5-game-viewport');
  await w(7500);
  await p.locator('.pv-focus .gm-vp').screenshot({ path: '/tmp/lumen-render.png' });
  console.log('render saved');
}
if (want(6)) {
  await open('citizen'); await to(6); await w(8000); await shot('6-citizen-docs');
}
if (want(8)) {
  await open('game'); await to(3); await w(1500);
  await p.click('.using button >> nth=1'); await w(1400); await shot('8-browser-full');
}
await b.close();
console.log(errs.length ? 'ERRORS:\n' + [...new Set(errs)].join('\n') : 'no page errors');
