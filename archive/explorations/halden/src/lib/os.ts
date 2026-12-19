import { createStore, wait, clock } from './store';
import { MEMORY, FRESH_PASTA, type Item } from '../data/memory';

export type AppId = 'memory' | 'chrome' | 'spotify' | 'settings';
export type Mode = 'idle' | 'listening' | 'thinking' | 'speaking';
export interface Win { id: AppId; z: number; min: boolean; max: boolean; x: number; y: number; w: number; h: number }
export interface Msg { who: 'you' | 'halden'; text: string; at: string; choices?: string[] }
export interface Toast { id: number; title: string; body?: string; tone?: 'ok' | 'need' | 'run' }
export type Phase = 'rest' | 'scan' | 'group' | 'ask' | 'show';

export const os = createStore({
  user: '' as string,
  wins: [] as Win[],
  z: 10,
  toasts: [] as Toast[],
  mode: 'idle' as Mode,
  headphones: false,
  listenPolicy: 'headphones' as 'off' | 'headphones' | 'always',
  sheet: false,
  thread: [] as Msg[],
  music: { playing: true, track: 'Says', artist: 'Lowlight', album: 'Field Recordings' },
  video: { t: 452, len: 1322, playing: true, seg: null as null | [number, number] },
  memory: [...MEMORY] as Item[],
  phase: 'rest' as Phase,
  matches: [] as string[],
  shortlist: [] as string[],
  shown: null as string | null,
  cooking: null as null | { id: string; step: number; checked: boolean },
  timer: null as null | { label: string; ends: number; total: number },
});

const SIZES: Record<AppId, [number, number]> = { memory: [1240, 760], chrome: [1180, 760], spotify: [1100, 700], settings: [880, 600] };

export function openApp(id: AppId) {
  const s = os.get();
  const z = s.z + 1;
  const ex = s.wins.find((w) => w.id === id);
  if (ex) return os.set({ z, wins: s.wins.map((w) => (w.id === id ? { ...w, z, min: false } : w)) });
  const [w, h] = SIZES[id];
  const W = Math.min(w, innerWidth - 40), H = Math.min(h, innerHeight - 190);
  const n = s.wins.length;
  os.set({ z, wins: [...s.wins, { id, z, min: false, max: false, w: W, h: H, x: Math.max(16, (innerWidth - W) / 2 + n * 26 - 30), y: Math.max(44, (innerHeight - H) / 2 - 50 + n * 22) }] });
}
export const closeApp = (id: AppId) => os.set((s) => ({ wins: s.wins.filter((w) => w.id !== id) }));
export const patchWin = (id: AppId, p: Partial<Win>) => os.set((s) => ({ wins: s.wins.map((w) => (w.id === id ? { ...w, ...p } : w)) }));
export const focusApp = (id: AppId) => os.set((s) => ({ z: s.z + 1, wins: s.wins.map((w) => (w.id === id ? { ...w, z: s.z + 1 } : w)) }));
export const topWin = () => [...os.get().wins].filter((w) => !w.min).sort((a, b) => b.z - a.z)[0];

let tid = 0;
export function toast(t: Omit<Toast, 'id'>, ms = 6000) {
  const id = ++tid;
  os.set((s) => ({ toasts: [...s.toasts, { ...t, id }] }));
  setTimeout(() => os.set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })), ms);
}

/* What the OS knows about where you are. Always on, cheap: app, page, folder, position. Never content. */
export function seeing(): string {
  const s = os.get();
  const w = topWin();
  if (!w) return 'Desktop';
  if (w.id === 'chrome') return `Chrome · YouTube · Pasta from scratch · ${fmt(s.video.t)}`;
  if (w.id === 'spotify') return `Spotify · ${s.music.artist}, ${s.music.album}`;
  if (w.id === 'memory') return s.shown ? `Memory · ${s.memory.find((m) => m.id === s.shown)?.title}` : 'Memory · Everything';
  return 'Settings · Listening and privacy';
}
const fmt = (t: number) => `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

/* ---------- voice and conversation ---------- */
function speak(text: string) {
  const s = os.get();
  if (!s.headphones || !('speechSynthesis' in window) || location.search.includes('mute')) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/·/g, ','));
  u.rate = 1.04;
  const v = speechSynthesis.getVoices().find((x) => /Samantha|Daniel|Google UK English/.test(x.name));
  if (v) u.voice = v;
  os.set({ mode: 'speaking' });
  const done = () => os.get().mode === 'speaking' && os.set({ mode: os.get().headphones ? 'listening' : 'idle' });
  u.onend = done;
  setTimeout(done, 900 + text.length * 65);
  speechSynthesis.speak(u);
}
async function reply(text: string, choices?: string[]) {
  os.set({ mode: 'thinking' });
  await wait(500);
  os.set((s) => ({ thread: [...s.thread, { who: 'halden', text, at: clock(), choices }], mode: s.headphones ? 'listening' : 'idle' }));
  speak(text);
}

/** The user says or types something. A real system sends this, plus what it is seeing, to a model. Here: a script. */
export async function hear(raw: string) {
  const text = raw.trim();
  if (!text) return;
  os.set((s) => ({ thread: [...s.thread, { who: 'you', text, at: clock() }], sheet: true }));
  const t = text.toLowerCase();
  const s = os.get();

  if (/recipe/.test(t) && topWin()?.id === 'chrome') return saveRecipe();
  if (/cook|hungry|dinner|make something/.test(t) && !s.cooking) return gather();
  if (s.phase === 'ask' && /scien|spaghetti|tomato|second|that one|lab/.test(t)) return choose('science-spaghetti');
  if (s.phase === 'ask' && /fresh|nonna|dough|first/.test(t)) return choose(s.shortlist[0]);
  if (s.phase === 'ask' && /dal|lentil/.test(t)) return choose('dal');
  if (s.shown && /have|got|except|missing|no |yes/.test(t) && !s.cooking) return pantry(t);
  if (/start|let'?s go|kitchen|walk me/.test(t) && s.shown) return startCooking();
  if (s.cooking && /sauté|saute|onion|done|next|ready|added|boiling/.test(t)) return nextStep(t);
  if (/remind|timer|let me know/.test(t)) return setTimer('Reminder', 5);
  if (/playing|song|music/.test(t)) return reply(`${s.music.track} by ${s.music.artist}, from ${s.music.album}. Want me to keep it low while you cook?`);
  if (/where am i|what am i looking/.test(t)) return reply(`You are in ${seeing()}.`);
  return reply('This is a mock, so I only know a few scripts. Try "I want to cook something", or on the video, "save this recipe".');
}

async function saveRecipe() {
  await reply('Let me read the captions of this video.');
  await wait(900);
  os.set((s) => ({ video: { ...s.video, seg: [192, 460] }, memory: s.memory.some((m) => m.id === FRESH_PASTA.id) ? s.memory : [FRESH_PASTA, ...s.memory] }));
  await reply('Saved. Fresh pasta dough, 400 g flour and 4 eggs, from 03:12 to 07:40. I marked the part I used on the timeline. You will not need to look for it, just ask when you want to cook.');
  toast({ title: 'Remembered: Fresh pasta dough', body: 'From this video, 03:12 to 07:40', tone: 'ok' });
}

async function gather() {
  openApp('memory');
  patchWin('memory', { max: true });
  const s = os.get();
  os.set({ phase: 'scan', shown: null, matches: [], shortlist: [] });
  await reply('Let me look at what you have saved and watched.');
  await wait(1400);
  const matches = s.memory.filter((m) => m.tags.includes('cook') || m.tags.includes('pasta')).map((m) => m.id);
  os.set({ phase: 'group', matches });
  await wait(1500);
  const recipes = os.get().memory.filter((m) => m.kind === 'recipe' && matches.includes(m.id) && m.id !== 'lemon-cake');
  const pasta = recipes.filter((r) => r.tags.includes('pasta'));
  const short = (pasta.length >= 2 ? pasta : recipes).slice(0, 2).map((r) => r.id);
  os.set({ phase: 'ask', shortlist: short });
  const [a, b] = short.map((id) => os.get().memory.find((m) => m.id === id)!);
  await reply(`I found ${matches.length} things about cooking. Two stand out for tonight: ${a.title}, or ${b.title}. You cooked dal twice last month, so I left it out. Which one?`, [a.title, b.title]);
}

export async function choose(id: string) {
  const item = os.get().memory.find((m) => m.id === id)!;
  os.set({ phase: 'show', shown: id });
  const ing = item.ingredients?.slice(0, 5).map((i) => i.name.toLowerCase()).join(', ');
  await reply(`${item.title}. It serves ${item.serves}. Before we start: do you have ${ing}?`);
}

async function pantry(t: string) {
  const s = os.get();
  const item = s.memory.find((m) => m.id === s.shown)!;
  const missing = /parmesan/.test(t) ? 'Parmesan' : '';
  os.set({ memory: s.memory.map((m) => (m.id === item.id ? { ...m, ingredients: m.ingredients?.map((i) => ({ ...i, have: !(missing && i.name === missing) })) } : m)) });
  await reply(missing ? 'Got it, everything but parmesan. Pecorino works the same way, or skip it. I added parmesan to your shopping list. Say "let\'s start" when you are in the kitchen.' : 'Great, you have everything. Say "let\'s start" when you are in the kitchen.');
}

async function startCooking() {
  const s = os.get();
  os.set({ cooking: { id: s.shown!, step: 0, checked: true } });
  const st = s.memory.find((m) => m.id === s.shown)!.steps![0];
  await reply(`Step one. ${st.text}. ${st.cue ?? ''} Tell me when it boils.`);
}

async function nextStep(t: string) {
  const s = os.get();
  const c = s.cooking!;
  const item = s.memory.find((m) => m.id === c.id)!;
  let step = c.step + 1;
  if (/onion|sauté|saute/.test(t)) step = 1;
  if (step >= item.steps!.length) { os.set({ cooking: null, timer: null }); return reply('That is it. Enjoy your dinner. I will remember you cooked this today.'); }
  os.set({ cooking: { ...c, step } });
  const st = item.steps![step];
  if (step === 1) { await reply(`Good. ${st.text}. ${st.cue} About ${st.minutes} minutes. I will tell you when to add the passata.`); return setTimer('Add the passata', st.minutes!, true); }
  await reply(`${st.text}.${st.cue ? ' ' + st.cue : ''}${st.minutes ? ` About ${st.minutes} minutes.` : ''}`);
  if (st.minutes) setTimer(item.steps![step + 1]?.text ?? 'Next step', st.minutes, true);
}

let timerIv: number | undefined;
/** Demo time runs 30 times faster: 5 minutes take 10 seconds. */
export async function setTimer(label: string, minutes: number, quiet = false) {
  clearInterval(timerIv);
  const total = (minutes * 60) / 30;
  os.set({ timer: { label, ends: Date.now() + total * 1000, total } });
  if (!quiet) await reply(`Okay, ${minutes} minutes. I will tell you.`);
  timerIv = window.setInterval(() => {
    const tm = os.get().timer;
    if (!tm || Date.now() < tm.ends) return;
    clearInterval(timerIv);
    os.set({ timer: null });
    toast({ title: `${minutes} minutes are up`, body: label, tone: 'need' }, 9000);
    const c = os.get().cooking;
    if (c && c.step === 1) { os.set({ cooking: { ...c, step: 2 } }); reply('Five minutes are up. Add the passata now and let it simmer. I will check back in 12 minutes.'); }
    else reply(`Time is up: ${label}.`);
  }, 250);
}

export function putOnHeadphones(on: boolean) {
  os.set({ headphones: on, mode: on && os.get().listenPolicy !== 'off' ? 'listening' : 'idle' });
  toast({ title: on ? 'Headphones connected' : 'Headphones removed', body: on ? 'Listening for your voice. Only yours.' : 'Not listening.', tone: on ? 'run' : 'ok' });
}

setInterval(() => {
  const s = os.get();
  if (s.video.playing && s.video.t < s.video.len) os.set({ video: { ...s.video, t: s.video.t + 1 } });
}, 1000);
