import LINES from './lines.json';
import { pub } from './base';
import { muted, recording } from './store';
import { mark } from './record';

// Rendered files in public/voice come first (scripts/render-voice.sh). The browser voice is the fallback.
const FILE_OF = new Map(Object.entries(LINES).map(([id, text]) => [text as string, id]));
const PREFERRED = ['Samantha', 'Ava', 'Allison', 'Serena', 'Karen', 'Moira', 'Tessa', 'Google UK English Female', 'Microsoft Libby', 'Microsoft Aria', 'Zoe', 'Susan', 'Victoria'];
let voice: SpeechSynthesisVoice | null = null;
const has = typeof window !== 'undefined' && 'speechSynthesis' in window;
let audio: HTMLAudioElement | null = null;
let audioId = '';

function pickVoice() {
  if (!has) return null;
  const all = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('en'));
  const rich = all.find((v) => /premium|enhanced/i.test(v.name));
  if (rich) return rich;
  for (const name of PREFERRED) {
    const v = all.find((x) => x.name.includes(name));
    if (v) return v;
  }
  return all.find((v) => /female/i.test(v.name)) ?? all[0] ?? null;
}
if (has) speechSynthesis.addEventListener('voiceschanged', () => { voice = pickVoice(); });

const words = (t: string) => t.split(' ').length;

function synth(text: string, onStart: (pace: number) => void, onEnd: () => void) {
  mark('synth', text.slice(0, 24).replace(/\s/g, '_'));
  if (recording) { onStart(330); setTimeout(onEnd, words(text) * 330); return; }
  if (!has) { onStart(0); onEnd(); return; }
  const u = new SpeechSynthesisUtterance(text);
  voice = voice ?? pickVoice();
  if (voice) u.voice = voice;
  u.rate = 0.97;
  u.pitch = 1.02;
  u.volume = 0.9;
  u.onstart = () => onStart(330);
  u.onend = onEnd;
  u.onerror = onEnd;
  speechSynthesis.speak(u);
}

// onStart receives the pace in ms per word, so captions can follow the voice.
export function speak(text: string, onStart: (pace: number) => void, onEnd: () => void) {
  hush();
  if (muted) { onStart(0); onEnd(); return; }
  let finished = false;
  const end = () => { if (!finished) { finished = true; onEnd(); } };
  const id = FILE_OF.get(text);
  if (!id) { synth(text, onStart, end); return; }
  const a = new Audio(pub(`voice/${id}.m4a`));
  audio = a;
  audioId = id;
  let fell = false;
  const fallback = () => {
    if (fell || audio !== a) return;
    fell = true;
    audio = null;
    synth(text, onStart, end);
  };
  a.volume = 0.92;
  a.muted = recording;
  a.onerror = fallback;
  a.onended = end;
  a.play().then(() => {
    mark('voice', id);
    const ms = Number.isFinite(a.duration) ? a.duration * 1000 : words(text) * 330;
    onStart((ms * 0.9) / words(text));
  }).catch(fallback);
}

export function hush() {
  if (audio) { if (!audio.ended) mark('stop', audioId); audio.onended = null; audio.onerror = null; audio.pause(); audio = null; }
  if (has) speechSynthesis.cancel();
}

let ctx: AudioContext | null = null;
export function chime() {
  mark('chime');
  if (recording) return;
  if (muted) return;
  try {
    ctx = ctx ?? new AudioContext();
    const t = ctx.currentTime;
    [660, 990].forEach((f, i) => {
      const o = ctx!.createOscillator();
      const g = ctx!.createGain();
      o.type = 'sine';
      o.frequency.value = f;
      g.gain.setValueAtTime(0, t + i * 0.12);
      g.gain.linearRampToValueAtTime(0.06, t + i * 0.12 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.12 + 0.9);
      o.connect(g).connect(ctx!.destination);
      o.start(t + i * 0.12);
      o.stop(t + i * 0.12 + 1);
    });
  } catch { /* audio is optional */ }
}
