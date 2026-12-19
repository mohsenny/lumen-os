import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const D = '/tmp/lumen-video';
const VOICE = new URL('../../prototype/public/voice', import.meta.url).pathname;
const { frames, marks, stop } = JSON.parse(fs.readFileSync(`${D}/capture.json`, 'utf8'));
frames.sort((a, b) => a.ts - b.ts);
const t0 = frames[0].ts;
// Video: every screencast frame held until the next one arrives.
let list = 'ffconcat version 1.0\n';
frames.forEach((f, i) => {
  const next = i + 1 < frames.length ? frames[i + 1].ts : stop;
  list += `file '${f.file}'\nduration ${Math.max(0.001, (next - f.ts) / 1000).toFixed(6)}\n`;
});
list += `file '${frames.at(-1).file}'\n`;
fs.writeFileSync(`${D}/frames.txt`, list);
const total = (stop - t0) / 1000;
// Audio: each voice line at the time it started, cut where the page cut it.
const clips = [];
marks.forEach((m, i) => {
  if (m.kind === 'chime') clips.push({ src: `${D}/chime.wav`, at: m.epoch - t0, vol: 1 });
  if (m.kind !== 'voice') return;
  const stopAt = marks.slice(i + 1).find((x) => x.kind === 'stop' && x.id === m.id);
  const nextVoice = marks.slice(i + 1).find((x) => x.kind === 'voice');
  const cut = stopAt && (!nextVoice || stopAt.epoch <= nextVoice.epoch) ? (stopAt.epoch - m.epoch) / 1000 : null;
  clips.push({ src: `${VOICE}/${m.id}.m4a`, at: m.epoch - t0, cut, vol: 0.92 });
});
// The two-note chime the browser plays, rendered offline.
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i',
  "aevalsrc='0.06*sin(2*PI*660*t)*min(t/0.02,1)*exp(-(t)*7.7)+0.06*gte(t,0.12)*sin(2*PI*990*t)*min((t-0.12)/0.02,1)*exp(-(t-0.12)*7.7)':s=48000:d=1.2",
  '-ac', '2', `${D}/chime.wav`]);
const args = ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', `${D}/frames.txt`];
clips.forEach((c) => args.push('-i', c.src));
const parts = clips.map((c, i) => {
  const trim = c.cut ? `atrim=0:${c.cut.toFixed(3)},afade=t=out:st=${Math.max(0, c.cut - 0.08).toFixed(3)}:d=0.08,` : '';
  const ms = Math.round(c.at);
  return `[${i + 1}:a]aresample=48000,aformat=channel_layouts=stereo,${trim}volume=${c.vol},adelay=${ms}|${ms}[a${i}]`;
});
const filter = `${parts.join(';')};${clips.map((_, i) => `[a${i}]`).join('')}amix=inputs=${clips.length}:normalize=0:dropout_transition=0,aresample=async=1:first_pts=0,apad,atrim=0:${total.toFixed(3)}[aout];[0:v]scale=1920:1080:flags=lanczos:in_range=pc:out_range=tv,setsar=1,fps=30,format=yuv420p[vout]`;
fs.writeFileSync(`${D}/filter.txt`, filter);
args.push('-/filter_complex', `${D}/filter.txt`, '-map', '[vout]', '-map', '[aout]',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-x264-params', 'aq-mode=3', '-r', '30', '-fps_mode', 'cfr',
  '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', `${D}/lumen-demo.mp4`);
console.log(`clips ${clips.length}, video ${total.toFixed(2)}s`);
execFileSync('ffmpeg', args, { stdio: 'inherit' });
fs.writeFileSync(`${D}/clips.json`, JSON.stringify(clips.map((c) => ({ ...c, src: c.src.split('/').pop() }))));
