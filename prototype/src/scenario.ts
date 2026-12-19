import L from './lines.json';
import { ui, type ChapterId } from './store';
import { TUE as TP, WED as WP, type PItem, type Prop } from './plan';

export type PState = 'resting' | 'listening' | 'thinking' | 'speaking' | 'working' | 'driving';
// live: a quiet background watcher. warn: something went wrong and Lumen is on it.
export type ActState = 'working' | 'needs' | 'done' | 'live' | 'warn';
export type AppKind = 'cube' | 'photos' | 'mail' | 'calendar' | 'code' | 'tests' | 'ci';
export type Music = 'play' | 'call' | 'off';
export type Game = 'knight' | 'morph';
export type Act = {
  id: string;
  kind: 'web' | 'app';
  icon?: AppKind;
  line: string;
  state: ActState;
  hues?: [string, string, string];
};
export type Stage = 'check' | 'result' | 'login' | 'upload' | 'ask' | 'request' | 'submitted';
export type Ask = { act: string; mark: 'web' | 'code'; head: string; q: string; sub: string; touch: string; done: string };
export type Scene = {
  screen: 'lock' | 'desktop';
  lock: 'pick' | 'scan' | 'ok';
  time: string;
  presence: PState;
  attention: string;
  phrase: string;
  hear: string | null;
  say: string | null;
  acts: Act[];
  focus: string | null;
  pair: [string, string] | null; // two previews side by side
  stage: Stage;
  request: 'none' | 'ask' | 'confirmed';
  ask: Ask;
  mail: 'look' | 'day' | 'quiet';
  wview: 'recap' | 'fix' | 'app';
  wfix: number; // review comments resolved
  wbtn: boolean; // the Export CSV button exists in the running app
  wcards: string[]; // change cards on the side of the running app
  wrange: 'none' | 'on' | 'rewind';
  wcode: 'closed' | 'open' | 'drive' | 'driven' | 'kept';
  wyou: boolean; // the person edited the code by hand
  tests: 'run' | 'fail' | 'fix' | 'pass';
  date: string;
  game: Game;
  card: string | null; // a timely card, shown briefly
  shelf: string[]; // things Lumen handed over
  using: string[]; // apps the person is using themselves
  music: Music;
  prop: Prop | null; // an ordered plan Lumen proposes
  plan: PItem[]; // the Plan: intent and progress across the day
};
export type Step = { id: string; mark?: string; dur: number; auto?: boolean; finger?: boolean; say?: string; chime?: boolean; patch: Partial<Scene> };

export const USER = 'Alex';
const words = (t: string) => t.split(' ').length;
export const WORD_MS = 230;
const hearFor = (t: string) => words(t) * WORD_MS + 1400;
// A spoken step: the voice line and its caption always travel together.
const talk = (id: keyof typeof L) => ({ say: L[id] });

// Background activities shared across the day.
const mailLive: Act = { id: 'mail', kind: 'app', icon: 'mail', state: 'live', line: 'Watching your mail, nothing new' };

/* ---------- Lock ---------- */
const TUE = 'Tuesday, 15 December';
const WED = 'Wednesday, 16 December';
const lock = (time: string, date = TUE): Step[] => [
  { id: 'lock', dur: 2600, patch: { screen: 'lock', lock: 'pick', time, date, card: null } },
  { id: 'scan', dur: 3200, auto: true, patch: { lock: 'scan' } },
  { id: 'welcome', dur: 1700, auto: true, patch: { lock: 'ok' } },
];

const fresh: Partial<Scene> = { prop: null, card: null, screen: 'desktop', presence: 'resting', attention: '', phrase: '', hear: null, say: null, focus: null, pair: null, request: 'none' };

/* ---------- Morning ---------- */
const Q_DAY = 'Do I have any emails or appointments today?';
const Q_M_CHANGE = 'Jonas first, then Ines.';
const mail = (state: Act['state'], line: string): Act => ({ id: 'mail', kind: 'app', icon: 'mail', state, line });
const cal = (state: Act['state'], line: string): Act => ({ id: 'calendar', kind: 'app', icon: 'calendar', state, line });

const MORNING: Step[] = [
  { id: 'm-rest', dur: 3000, patch: { ...fresh, time: '08:05', date: TUE, acts: [], shelf: [], using: ['chrome'], music: 'play', plan: [] } },
  { id: 'm-hear', dur: hearFor(Q_DAY), patch: { presence: 'listening', attention: USER, hear: Q_DAY } },
  {
    id: 'm-look', dur: 2600,
    patch: { presence: 'working', attention: 'mail and calendar', hear: null, mail: 'look', acts: [mail('working', 'Reading new mail'), cal('working', "Reading today's calendar")] },
  },
  {
    id: 'm-day', dur: 6500, ...talk('m-day'),
    patch: { presence: 'speaking', attention: 'your day', ...talk('m-day'), focus: 'calendar', pair: ['calendar', 'mail'], mail: 'day', acts: [mail('working', '2 emails need you, 14 can wait'), cal('done', '3 meetings today')] },
  },
  {
    id: 'm-plan', mark: 'Morning: plan', dur: 7000, ...talk('m-plan'),
    patch: { presence: 'speaking', attention: 'your morning', ...talk('m-plan'), focus: null, pair: null, prop: { id: 'morning', v: 0 } },
  },
  { id: 'm-hear2', dur: hearFor(Q_M_CHANGE), patch: { presence: 'listening', attention: USER, say: null, hear: Q_M_CHANGE } },
  { id: 'm-changed', mark: 'Morning: reordered', dur: 3600, ...talk('m-changed'), patch: { presence: 'speaking', attention: 'the plan', hear: null, ...talk('m-changed'), prop: { id: 'morning', v: 1 } } },
  {
    id: 'm-quiet', mark: 'Morning: on the Plan', dur: 4200, ...talk('m-quiet'),
    patch: { presence: 'speaking', attention: 'your mail', ...talk('m-quiet'), prop: null, plan: TP.morning, mail: 'quiet', acts: [mailLive, cal('done', '3 meetings today')] },
  },
];

/* ---------- Work session ---------- */
const Q_WORK = "Let's get some work done.";
const Q_W_CHANGE = 'Do the export before replying to Jonas, and leave the review prep for later.';
const Q_GO = 'Yes, go.';
const Q_CODE = 'Show me the code.';
const Q_CARRY = 'Carry on.';
const Q_UNDO = 'Undo that last change.';
const led = (line: string, state: ActState = 'working'): Act => ({ id: 'ledgerly', kind: 'app', icon: 'code', state, line });
const tests = (state: ActState, line: string): Act => ({ id: 'tests', kind: 'app', icon: 'tests', state, line });
const ci: Act = { id: 'ci', kind: 'app', icon: 'ci', state: 'working', line: 'Pipeline for !48: building' };
const PUSH: Ask = {
  act: 'ledgerly', mark: 'code', head: 'Ledgerly, branch led-142-csv-export',
  q: 'Push the branch and open a merge request?', sub: '4 files, 96 lines added, into main. Noor and Jonas review.',
  touch: 'Touch to push', done: 'Pushed by Alex Weber',
};
const APP = ['csv', 'list', 'route'];

const WORK: Step[] = [
  { id: 'w-rest', dur: 3000, patch: { ...fresh, time: '09:10', date: TUE, acts: [mailLive], shelf: [], using: ['chrome', 'teams'], music: 'play', plan: TP.work, wview: 'recap', wfix: 0, wbtn: false, wcards: [], wrange: 'none', wcode: 'closed', wyou: false, tests: 'run' } },
  { id: 'w-hear', dur: hearFor(Q_WORK), patch: { presence: 'listening', attention: USER, hear: Q_WORK } },
  { id: 'w-think', dur: 1700, patch: { presence: 'thinking', attention: 'yesterday and today', hear: null } },
  {
    id: 'w-recap', dur: 8000, ...talk('w-recap'),
    patch: { presence: 'speaking', attention: 'Ledgerly', ...talk('w-recap'), focus: 'ledgerly', acts: [mailLive, led('Ledgerly: your day so far')] },
  },
  {
    id: 'w-plan', mark: 'Work: plan', dur: 7600, ...talk('w-plan'),
    patch: { presence: 'speaking', attention: 'a plan for the session', ...talk('w-plan'), focus: null, prop: { id: 'work', v: 0 } },
  },
  { id: 'w-hear2', dur: hearFor(Q_W_CHANGE), patch: { presence: 'listening', attention: USER, say: null, hear: Q_W_CHANGE } },
  { id: 'w-changed', mark: 'Work: reordered', dur: 4200, ...talk('w-changed'), patch: { presence: 'speaking', attention: 'the plan', hear: null, ...talk('w-changed'), prop: { id: 'work', v: 1 } } },
  { id: 'w-go', dur: hearFor(Q_GO), patch: { presence: 'listening', attention: USER, say: null, hear: Q_GO, prop: { id: 'work', v: 1, go: true } } },
  {
    id: 'w-fix', mark: 'Work: plan starts', dur: 5600, ...talk('w-fix'),
    patch: {
      presence: 'working', attention: '2 review comments on !47', hear: null, ...talk('w-fix'), prop: null, plan: TP.go, focus: 'ledgerly', wview: 'fix', wfix: 2, wcards: ['rl1', 'rl2'],
      acts: [mailLive, led('Ledgerly: fixing 2 review comments'), tests('working', 'Running 48 tests')],
    },
  },
  {
    id: 'w-build', dur: 6400, ...talk('w-build'),
    patch: {
      presence: 'working', attention: 'LED-142, CSV export', ...talk('w-build'), wview: 'app', wbtn: true, wcards: APP, plan: TP.fixed,
      acts: [mailLive, led('Ledgerly: building the CSV export'), tests('working', 'Running 48 tests')],
    },
  },
  { id: 'w-hear3', dur: hearFor(Q_CODE), patch: { presence: 'listening', attention: USER, say: null, hear: Q_CODE } },
  { id: 'w-code', dur: 3400, patch: { presence: 'resting', attention: 'invoices-csv.ts', hear: null, wcode: 'open' } },
  { id: 'w-drive', dur: 4600, patch: { presence: 'driving', attention: '', wcode: 'drive', wyou: true } },
  { id: 'w-carry', dur: hearFor(Q_CARRY), patch: { presence: 'listening', attention: USER, hear: Q_CARRY, wcode: 'driven' } },
  { id: 'w-noticed', dur: 4600, ...talk('w-noticed'), patch: { presence: 'speaking', attention: 'your edit', hear: null, ...talk('w-noticed'), wcode: 'kept' } },
  {
    id: 'w-fail', dur: 5200, ...talk('w-fail'),
    patch: {
      presence: 'working', attention: 'formats dates as ISO 8601', ...talk('w-fail'), wcode: 'closed', tests: 'fail', plan: TP.testing,
      acts: [mailLive, led('Ledgerly: fixing a failing test'), tests('warn', '1 of 48 tests fails')],
    },
  },
  {
    id: 'w-pass', dur: 6200, ...talk('w-pass'),
    patch: {
      presence: 'speaking', attention: '48 tests', ...talk('w-pass'), tests: 'pass', wcards: [...APP, 'date', 'range'], wrange: 'on', plan: TP.passed,
      acts: [mailLive, led('Ledgerly: CSV export ready'), tests('done', '48 of 48 tests pass')],
    },
  },
  { id: 'w-hear4', dur: hearFor(Q_UNDO), patch: { presence: 'listening', attention: USER, say: null, hear: Q_UNDO } },
  { id: 'w-rewind', dur: 2200, patch: { presence: 'working', attention: 'Rewind', hear: null, wrange: 'rewind' } },
  { id: 'w-rewound', dur: 3400, ...talk('w-rewound'), patch: { presence: 'speaking', attention: 'ExportRange.tsx', ...talk('w-rewound'), wrange: 'none', wcards: [...APP, 'date'] } },
  {
    id: 'w-ask', dur: 0, finger: true, chime: true, ...talk('w-ask'),
    patch: { presence: 'working', attention: '', phrase: 'Waiting for your yes', ...talk('w-ask'), request: 'ask', ask: PUSH, plan: TP.push, acts: [mailLive, led('Needs you: push and open a merge request', 'needs'), tests('done', '48 of 48 tests pass')] },
  },
  { id: 'w-pushed', dur: 1500, patch: { request: 'confirmed', say: null, phrase: 'Pushing led-142-csv-export', plan: TP.pushing, acts: [mailLive, led('Ledgerly: pushing the branch'), tests('done', '48 of 48 tests pass')] } },
  {
    id: 'w-ci', dur: 4400, ...talk('w-ci'),
    patch: { presence: 'speaking', phrase: '', attention: 'merge request !48', ...talk('w-ci'), request: 'none', time: '09:25', card: 'standup', shelf: ['csv'], plan: TP.pushed, acts: [mailLive, led('Ledgerly: merge request !48 is open', 'done'), tests('done', '48 of 48 tests pass'), ci] },
  },
  { id: 'w-next', mark: 'Work: next on the Plan', dur: 4600, ...talk('w-next'), patch: { presence: 'speaking', attention: 'reply to Jonas', ...talk('w-next'), plan: TP.next } },
  { id: 'w-call', dur: 4200, patch: { presence: 'resting', attention: '', say: null, time: '09:30', card: null, music: 'call', focus: null } },
];

/* ---------- Game (evening, private time) ---------- */
const Q_CHARS = 'Did you work on the character models overnight?';
const Q_NOMAD = 'Make them look less like knights and more like desert nomads: cloaks, scarves, sand colours.';
const chars: Act = { id: 'chars', kind: 'app', icon: 'cube', state: 'done', line: 'Blender: 3 character models, finished overnight' };
const restyle = (line: string, state: ActState = 'working'): Act => ({ id: 'blender', kind: 'app', icon: 'cube', state, line });

const GAME: Step[] = [
  { id: 'g-rest', dur: 3200, patch: { ...fresh, time: '21:40', date: TUE, acts: [mailLive, chars], game: 'knight', shelf: ['csv'], using: ['godot', 'chrome'], music: 'play', plan: TP.evening } },
  { id: 'g-hear', dur: hearFor(Q_CHARS), patch: { presence: 'listening', attention: USER, hear: Q_CHARS } },
  { id: 'g-show', dur: 7000, ...talk('g-show'), patch: { presence: 'speaking', attention: '3 characters', hear: null, ...talk('g-show'), focus: 'chars' } },
  { id: 'g-hear2', dur: hearFor(Q_NOMAD), patch: { presence: 'listening', attention: USER, say: null, hear: Q_NOMAD } },
  {
    id: 'g-on', dur: 4200, ...talk('g-on'),
    mark: 'Game: added to the Plan', patch: { presence: 'working', attention: 'desert nomads', hear: null, ...talk('g-on'), focus: null, game: 'morph', plan: TP.nomad, acts: [mailLive, chars, restyle('Blender: restyling the wanderer as a desert nomad')] },
  },
  { id: 'g-open', dur: 12600, patch: { presence: 'working', attention: 'the wanderer', say: null, focus: 'blender' } },
  {
    id: 'g-done', dur: 5600, ...talk('g-done'),
    patch: { presence: 'speaking', attention: 'the wanderer', ...talk('g-done'), shelf: ['csv', 'render'], plan: TP.nomadDone, acts: [mailLive, chars, restyle('Blender: wanderer done, restyling the smith and the scout')] },
  },
];

/* ---------- Citizenship (section 8, 11:15) ---------- */
const REQUEST = "I scanned some files yesterday for the citizenship application. I don't think they're complete. Check what's missing, then log in to the application so we can upload the rest.";
const blender: Act = { id: 'render', kind: 'app', icon: 'cube', state: 'working', line: 'Rendering the packaging box on white, 62%' };
const photos: Act = { id: 'photos', kind: 'app', icon: 'photos', state: 'done', line: 'Sent 6 beach photos to Sara' };
export const CITIZEN_HUES: [string, string, string] = ['#5b8cff', '#a77bff', '#3fc8c0'];
const citizen = (line: string, state: ActState = 'working'): Act => ({ id: 'citizen', kind: 'web', state, line, hues: CITIZEN_HUES });
const city: Act = { id: 'city', kind: 'web', state: 'working', line: 'Requesting a new registration certificate from the city', hues: ['#ff9f6b', '#ff6fa0', '#6ec7ff'] };
const SUBMIT: Ask = {
  act: 'citizen', mark: 'web', head: 'Neuberg Immigration Office',
  q: 'Submit 6 documents to the immigration office?', sub: 'The registration certificate follows later.',
  touch: 'Touch to submit', done: 'Alex Weber',
};
const bg = [mailLive, blender, photos];
const Q_C_CHANGE = 'Ask the city first, so the three days start now.';

const CITIZEN: Step[] = [
  { id: 'rest', dur: 4200, patch: { ...fresh, time: '11:15', date: WED, acts: bg, shelf: ['csv', 'render'], using: ['chrome'], music: 'play', plan: WP.rest } },
  { id: 'hear', dur: hearFor(REQUEST), patch: { presence: 'listening', attention: USER, hear: REQUEST } },
  { id: 'think', dur: 1900, patch: { presence: 'thinking', attention: "yesterday's scans" } },
  { id: 'check', dur: 7200, ...talk('check'), patch: { presence: 'working', attention: '7 documents', hear: null, ...talk('check'), acts: [...bg, citizen("Checking yesterday's scans against the checklist")], focus: 'citizen', stage: 'check' } },
  { id: 'result', dur: 4200, ...talk('result'), patch: { presence: 'speaking', attention: 'the checklist', ...talk('result'), stage: 'result' } },
  {
    id: 'c-plan', mark: 'Citizenship: plan', dur: 9000, ...talk('c-plan'),
    patch: { presence: 'speaking', attention: 'the order of steps', ...talk('c-plan'), focus: null, prop: { id: 'citizen', v: 0 } },
  },
  { id: 'c-hear', dur: hearFor(Q_C_CHANGE), patch: { presence: 'listening', attention: USER, say: null, hear: Q_C_CHANGE } },
  { id: 'c-changed', mark: 'Citizenship: reordered', dur: 3600, ...talk('c-changed'), patch: { presence: 'speaking', attention: 'the plan', hear: null, ...talk('c-changed'), prop: { id: 'citizen', v: 1 } } },
  { id: 'c-go', dur: hearFor(Q_GO), patch: { presence: 'listening', attention: USER, say: null, hear: Q_GO, prop: { id: 'citizen', v: 1, go: true } } },
  {
    id: 'city', mark: 'Citizenship: city first', dur: 4200, ...talk('city'),
    patch: { presence: 'speaking', attention: 'City of Neuberg', hear: null, ...talk('city'), prop: null, plan: WP.go, focus: 'city', acts: [...bg, citizen('Checklist: 5 of 7 ready', 'done'), city] },
  },
  { id: 'login', dur: 5200, ...talk('login'), patch: { presence: 'working', attention: 'Neuberg Immigration Office', ...talk('login'), stage: 'login', focus: 'citizen', plan: WP.requested, acts: [...bg, citizen('Signing in to the Neuberg Immigration Office'), city] } },
  { id: 'upload', dur: 5000, ...talk('upload'), patch: { presence: 'working', attention: '5 uploads', ...talk('upload'), stage: 'upload', acts: [...bg, citizen('Uploading 5 documents'), city] } },
  { id: 'lang', dur: 4200, ...talk('lang'), patch: { presence: 'working', attention: 'language certificate', ...talk('lang'), stage: 'ask', plan: WP.language, acts: [...bg, citizen('Adding the language certificate from your mail'), city] } },
  {
    id: 'request', dur: 0, finger: true, chime: true, ...talk('request'),
    patch: { presence: 'working', attention: '', phrase: 'Waiting for your yes', ...talk('request'), stage: 'request', request: 'ask', ask: SUBMIT, plan: WP.submit, acts: [...bg, citizen('Needs you: submit 6 documents', 'needs'), city] },
  },
  { id: 'confirmed', dur: 1500, patch: { request: 'confirmed', say: null, presence: 'working', phrase: 'Submitting 6 documents', plan: WP.submitting, acts: [...bg, citizen('Submitting 6 documents'), city] } },
  {
    id: 'done', mark: 'Citizenship: waiting on the city', dur: 5200, ...talk('done'),
    patch: { presence: 'speaking', phrase: '', attention: 'Neuberg Immigration Office', ...talk('done'), request: 'none', stage: 'submitted', card: 'lunch', plan: WP.submitted, acts: [...bg, citizen('Submitted 6 documents to the immigration office', 'done'), city] },
  },
];

/* ---------- Chapters ---------- */
const settle: Step = { id: 'settle', dur: -1, patch: { presence: 'resting', attention: '', phrase: '', say: null, hear: null, focus: null } };
const pause = (id: string): Step => ({ id, dur: 2600, patch: { presence: 'resting', attention: '', phrase: '', say: null, hear: null, focus: null } });

export const CHAPTERS: { id: ChapterId; label: string; key: string }[] = [
  { id: 'morning', label: 'Morning', key: '1' },
  { id: 'work', label: 'Work session', key: '2' },
  { id: 'game', label: 'Game', key: '3' },
  { id: 'citizen', label: 'Citizenship', key: '4' },
  { id: 'all', label: 'Play all', key: '5' },
];

const SEQ: Record<ChapterId, Step[]> = {
  morning: [...lock('08:05'), ...MORNING, settle],
  work: [...lock('09:10'), ...WORK, settle],
  game: [...lock('21:40'), ...GAME, settle],
  citizen: [...lock('11:15', WED), ...CITIZEN, settle],
  all: [...lock('08:05'), ...MORNING, pause('m-end'), ...WORK, pause('w-end'), ...GAME, pause('g-end'), ...CITIZEN, settle],
};

const BASE: Scene = {
  screen: 'lock', lock: 'pick', time: '11:15', presence: 'resting', attention: '', phrase: '', hear: null, say: null, acts: [], focus: null, pair: null,
  stage: 'check', request: 'none', ask: SUBMIT, mail: 'look',
  wview: 'recap', wfix: 0, wbtn: false, wcards: [], wrange: 'none', wcode: 'closed', wyou: false, tests: 'run', prop: null, plan: [],
  date: TUE, game: 'knight', card: null, shelf: [], using: [], music: 'off',
};
const SCENES = Object.fromEntries(
  Object.entries(SEQ).map(([id, steps]) => {
    const out: Scene[] = [];
    steps.reduce((s, st) => { const n = { ...s, ...st.patch }; out.push(n); return n; }, BASE);
    return [id, out];
  }),
) as Record<ChapterId, Scene[]>;

// Where each chapter begins inside Play all, for the progress track.
export const MARKS = ['m-rest', 'w-rest', 'g-rest', 'rest'].map((id) => SEQ.all.findIndex((s) => s.id === id));

// Steps before the desktop appears: the sign-in, skipped once the person is already in.
export const SIGNIN_STEPS = 3;
export const stepsOf = (c: ChapterId) => SEQ[c];
export const steps = () => SEQ[ui.get().chapter];
export const stepAt = (i: number) => { const s = steps(); return s[Math.max(0, Math.min(s.length - 1, i))]; };
export const sceneAt = (i: number, c: ChapterId = ui.get().chapter) => { const s = SCENES[c]; return s[Math.max(0, Math.min(s.length - 1, i))]; };
export const stepIndex = (id: string) => steps().findIndex((s) => s.id === id);
