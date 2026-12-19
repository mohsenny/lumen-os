import type { Brand } from './brands';

/* The Plan: intent and progress across the day. Nobody types into it; Lumen keeps it as work happens. */

// What a step touches: an app the person chose, or a website Lumen works in.
export type Touch = Brand | 'citizen' | 'city' | 'tests' | 'cube' | 'photos';
// todo, doing, done, you (needs the person), wait (on someone else), later (deferred)
export type NState = 'todo' | 'doing' | 'done' | 'you' | 'wait' | 'later';
export type PSub = { id: string; t: string; s: NState };
export type PItem = { id: string; t: string; touch: Touch[]; s: NState; subs: PSub[] };

const CODE: Record<string, NState> = { t: 'todo', w: 'doing', d: 'done', y: 'you', z: 'wait' };

function derive(subs: PSub[]): NState {
  if (subs.every((x) => x.s === 'done')) return 'done';
  if (subs.some((x) => x.s === 'doing')) return 'doing';
  if (subs.some((x) => x.s === 'you')) return 'you';
  if (subs.some((x) => x.s === 'wait')) return 'wait';
  return 'todo';
}

// An item with sub-steps. `code` gives each sub-step a state, one letter each: t todo, w working, d done, y needs you, z waiting.
const item = (id: string, t: string, touch: Touch[], names: string[]) => (code: string, later = false): PItem => {
  const subs = names.map((n, i) => ({ id: `${id}.${i}`, t: n, s: CODE[code[i] ?? 't'] }));
  return { id, t, touch, subs, s: later ? 'later' : derive(subs) };
};

/* ---------- Tuesday ---------- */
const j45 = item('j45', "Review Jonas's change !45", ['gitlab'], ['Read the change', 'Run it locally', 'Leave your comments']);
const ines = item('ines', 'Answer Ines about the tax columns', ['gmail'], ['Read her reply', 'Draft the answer', 'Send it']);
const csv = item('csv', 'LED-142 CSV export', ['vscode', 'tests'], ['Build the export', 'Pass the 48 tests', 'Push and open a merge request']);
const prep = item('prep', 'Prepare the 13:00 review', ['gcal'], ['Collect the changes', 'Write short notes']);
const jfix = item('jfix', "Fix Jonas's two comments", ['vscode'], ['Rate limit window', 'Retry header', 'Rerun the tests']);
const jreply = item('jreply', 'Reply to Jonas', ['teams'], ['Draft the reply', 'Send it']);
const nomad = item('nomad', 'Restyle the characters as nomads', ['cube'], ['The wanderer', 'The smith', 'The scout']);

export const TUE = {
  morning: [j45('wty'), ines('ttt'), csv('ttt'), prep('tt')],
  work: [j45('ddd'), ines('dty'), csv('ttt'), prep('tt')],
  go: [j45('ddd'), jfix('wwt'), csv('ttt'), jreply('tt'), ines('dty'), prep('tt', true)],
  fixed: [j45('ddd'), jfix('ddd'), csv('wtt'), jreply('tt'), ines('dty'), prep('tt', true)],
  testing: [j45('ddd'), jfix('ddd'), csv('dwt'), jreply('tt'), ines('dty'), prep('tt', true)],
  passed: [j45('ddd'), jfix('ddd'), csv('ddt'), jreply('tt'), ines('dty'), prep('tt', true)],
  push: [j45('ddd'), jfix('ddd'), csv('ddy'), jreply('tt'), ines('dty'), prep('tt', true)],
  pushing: [j45('ddd'), jfix('ddd'), csv('ddw'), jreply('tt'), ines('dty'), prep('tt', true)],
  pushed: [j45('ddd'), jfix('ddd'), csv('ddd'), jreply('wt'), ines('dty'), prep('tt', true)],
  next: [j45('ddd'), jfix('ddd'), csv('ddd'), jreply('dy'), ines('dty'), prep('tt', true)],
  evening: [j45('ddd'), jfix('ddd'), csv('ddd'), jreply('dd'), ines('ddd'), prep('dd')],
  nomad: [j45('ddd'), jfix('ddd'), csv('ddd'), jreply('dd'), ines('ddd'), prep('dd'), nomad('wtt')],
  nomadDone: [j45('ddd'), jfix('ddd'), csv('ddd'), jreply('dd'), ines('ddd'), prep('dd'), nomad('dww')],
};

/* ---------- Wednesday ---------- */
const photos = item('photos', 'Send the beach photos to Sara', ['photos'], ['Pick the best six', 'Send them']);
const render = item('render', 'Render the packaging box', ['cube'], ['Set up the scene', 'Render on white']);
const cz = item('cz', 'Citizenship application', ['citizen'], ['Check the scans', 'Upload the five', 'Add the language certificate', 'Submit six documents']);
const cityItem = item('city', 'New registration certificate', ['city'], ['Request it from the city', 'Wait about 3 days', 'Add it to the application']);

export const WED = {
  rest: [photos('dd'), render('dw')],
  go: [photos('dd'), render('dw'), cityItem('wtt'), cz('dttt')],
  requested: [photos('dd'), render('dw'), cityItem('dzt'), cz('dwtt')],
  language: [photos('dd'), render('dw'), cityItem('dzt'), cz('ddwt')],
  submit: [photos('dd'), render('dw'), cityItem('dzt'), cz('dddy')],
  submitting: [photos('dd'), render('dw'), cityItem('dzt'), cz('dddw')],
  submitted: [photos('dd'), render('dw'), cityItem('dzt'), cz('dddd')],
};

/* ---------- Proposals: an ordered plan Lumen suggests, which the person changes by voice ---------- */
export type PStep = { id: string; t: string; touch: Touch[]; you?: boolean; wait?: boolean };
export type Proposal = { head: string; steps: PStep[]; order: [string[], string[]]; later: [string[], string[]] };
export type Prop = { id: keyof typeof PROPOSALS; v: 0 | 1; go?: boolean };

export const PROPOSALS = {
  morning: {
    head: 'This morning',
    steps: [
      { id: 'ines', t: 'Answer Ines about the tax columns', touch: ['gmail'], you: true },
      { id: 'j45', t: "Review Jonas's change !45", touch: ['gitlab', 'vscode'], you: true },
      { id: 'csv', t: 'LED-142 CSV export, in your focus time', touch: ['vscode', 'tests'] },
    ],
    order: [['ines', 'j45', 'csv'], ['j45', 'ines', 'csv']],
    later: [[], []],
  },
  work: {
    head: 'This session',
    steps: [
      { id: 'fix', t: "Fix Jonas's two review comments", touch: ['vscode', 'tests'] },
      { id: 'reply', t: 'Reply to Jonas', touch: ['teams'], you: true },
      { id: 'ines', t: 'Answer Ines about the tax columns', touch: ['gmail'], you: true },
      { id: 'csv', t: 'Start LED-142 CSV export', touch: ['vscode', 'tests', 'gitlab'] },
      { id: 'prep', t: 'Prepare the 13:00 review', touch: ['gcal', 'gitlab'] },
    ],
    order: [['fix', 'reply', 'ines', 'csv', 'prep'], ['fix', 'csv', 'reply', 'ines']],
    later: [[], ['prep']],
  },
  citizen: {
    head: 'Citizenship application',
    steps: [
      { id: 'up', t: 'Sign in and upload the five', touch: ['citizen'] },
      { id: 'lang', t: 'Add the language certificate from your mail', touch: ['gmail', 'citizen'] },
      { id: 'city', t: 'Request a new registration certificate', touch: ['city'] },
      { id: 'submit', t: 'Submit six documents', touch: ['citizen'], you: true },
      { id: 'wait', t: 'Wait for the city, about 3 days', touch: ['city'], wait: true },
      { id: 'last', t: 'Add the certificate when it arrives', touch: ['citizen'] },
    ],
    order: [['up', 'lang', 'city', 'submit', 'wait', 'last'], ['city', 'up', 'lang', 'submit', 'wait', 'last']],
    later: [[], []],
  },
} satisfies Record<string, Proposal>;

export function progress(plan: PItem[]) {
  const subs = plan.flatMap((i) => i.subs);
  const done = subs.filter((x) => x.s === 'done').length;
  return { done, total: subs.length, you: subs.some((x) => x.s === 'you') };
}

// What changed between two plans: new, started, finished, deferred or moved nodes.
export function changes(a: PItem[], b: PItem[]) {
  const out = new Set<string>();
  const before = new Map(a.map((x, i) => [x.id, { x, i }]));
  const today = (p: PItem[]) => p.filter((x) => x.s !== 'later').map((x) => x.id);
  const ta = today(a);
  const tb = today(b);
  b.forEach((x) => {
    const old = before.get(x.id);
    if (!old) { out.add(x.id); x.subs.forEach((s) => out.add(s.id)); return; }
    if (old.x.s !== x.s || ta.indexOf(x.id) !== tb.indexOf(x.id)) out.add(x.id);
    const subs = new Map(old.x.subs.map((s) => [s.id, s.s]));
    x.subs.forEach((s) => { if (subs.get(s.id) !== s.s) out.add(s.id); });
  });
  return [...out];
}
