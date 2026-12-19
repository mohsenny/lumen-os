import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import type { Scene } from '../scenario';
import { stepAt } from '../scenario';
import { next } from '../nav';
import { ui } from '../store';
import { Check } from './icons';
import { DiffBar, Face } from './Morning';

/* ---------- Change cards ---------- */
const CHANGES: Record<string, { file: string; dir: string; add: number; del: number; fresh?: boolean }> = {
  rl1: { file: 'rate-limit.ts', dir: 'api/middleware', add: 6, del: 2 },
  rl2: { file: 'rate-limit.test.ts', dir: 'api/middleware', add: 14, del: 0 },
  csv: { file: 'invoices-csv.ts', dir: 'src/export', add: 64, del: 0, fresh: true },
  list: { file: 'InvoiceList.tsx', dir: 'src/invoices', add: 18, del: 3 },
  route: { file: 'invoices.ts', dir: 'api/routes', add: 12, del: 0 },
  date: { file: 'format-date.ts', dir: 'src/lib', add: 2, del: 1 },
  range: { file: 'ExportRange.tsx', dir: 'src/export', add: 41, del: 0, fresh: true },
};

const Rewind = ({ s = 14 }: { s?: number }) => (
  <svg width={s} height={s} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12.5 8a4.5 4.5 0 1 1-1.4-3.3M12.5 3v2.5H10" /></svg>
);

function ChangeColumn({ cards, branch, rewind, you, start = 0.5, gap = 0.45 }: { cards: string[]; branch: string; rewind: boolean; you: boolean; start?: number; gap?: number }) {
  const live = cards.filter((c) => !(rewind && c === 'range'));
  const add = live.reduce((n, c) => n + CHANGES[c].add, 0);
  const del = live.reduce((n, c) => n + CHANGES[c].del, 0);
  return (
    <div className="chg-col">
      <div className="chg-head">
        <span className="cz-eyebrow">Changes</span>
        {rewind ? <span className="rw-chip"><Rewind s={12} />Rewind</span> : <span className="br">{branch}</span>}
      </div>
      {cards.map((id, i) => {
        const c = CHANGES[id];
        return (
          <div key={id} className={`chg ${rewind && id === 'range' ? 'rewind' : ''}`} style={{ '--d': `${start + i * gap}s` } as CSSProperties}>
            <span className="chg-ic">{c.fresh ? '+' : <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"><path d="M4 2.5h5l3 3v8H4z" /><path d="M9 2.5v3h3" /></svg>}</span>
            <div className="chg-mid">
              <b>{c.file}</b>
              <span>{c.dir}</span>
            </div>
            <div className="chg-num">
              <span><span className="a">+{c.add}</span>{c.del > 0 && <span className="d">−{c.del}</span>}</span>
              <DiffBar add={c.add} del={c.del} />
            </div>
            {you && id === 'csv' && <span className="chg-you"><Face who="AW" s={20} /></span>}
            {rewind && id === 'range' && <span className="chg-rw"><Rewind s={22} /></span>}
          </div>
        );
      })}
      <div className="chg-sum"><b>{live.length}</b> files <span className="a">+{add}</span> <span className="d">−{del}</span></div>
    </div>
  );
}

/* ---------- Recap ---------- */
const Merge = () => (
  <svg viewBox="0 0 16 16" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><circle cx="4.5" cy="3.5" r="1.6" /><circle cx="4.5" cy="12.5" r="1.6" /><circle cx="11.5" cy="12.5" r="1.6" /><path d="M4.5 5.1v5.8M11.5 10.9V7.5a3 3 0 0 0-3-3H7" /></svg>
);
const Bubble = () => (
  <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><path d="M3 3.5h10a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H7l-3 2.5v-2.5H3a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1z" /></svg>
);

function RecapCard({ label, i, children }: { label: string; i: number; children: ReactNode }) {
  return (
    <div className="rc" style={{ left: 56 + (i % 2) * 516, top: 140 + Math.floor(i / 2) * 256, '--d': `${0.3 + i * 0.35}s` } as CSSProperties}>
      <div className="rc-lbl">{label}</div>
      {children}
    </div>
  );
}

function Recap() {
  return (
    <div className="wk dark">
      <div className="mv-head">
        <div>
          <div className="cz-eyebrow">Ledgerly</div>
          <div className="mv-title">Where you left off</div>
        </div>
      </div>
      <RecapCard label="Yesterday" i={0}>
        <div className="rc-row"><span className="rc-ic acc"><Merge /></span><b className="rc-big">!47 Rate limiting for the public API</b></div>
        <div className="rc-row split">
          <span className="rc-diff"><span className="a">+182</span><span className="d">−24</span><DiffBar add={182} del={24} /></span>
          <span className="rc-wait"><Face who="JB" s={28} /><span className="bub"><Bubble />2</span></span>
        </div>
      </RecapCard>
      <RecapCard label="Today" i={1}>
        <div className="rc-row"><span className="tkt big">LED-142</span><b className="rc-big">Export invoices to CSV</b></div>
        <div className="rc-row split">
          <span className="rc-pts"><i /><i /><i /><em>3 points</em></span>
          <span className="rc-note"><Face who="ID" s={28} /><span>Tax columns, ISO dates</span></span>
        </div>
      </RecapCard>
      <RecapCard label="Message" i={2}>
        <div className="rc-msg">
          <Face who="NH" s={52} />
          <div><div className="rc-who">Noor Haddad <span>08:52</span></div><div className="rc-said">Pushed the new table styles. Pull before you start.</div></div>
        </div>
      </RecapCard>
      <RecapCard label="From QA" i={3}>
        <div className="rc-msg">
          <Face who="MH" s={52} />
          <div><div className="rc-who"><span className="tkt">LED-138</span> Dates shift by a day in PDFs</div><div className="rc-ok"><Check s={12} />Verified on staging</div></div>
        </div>
      </RecapCard>
    </div>
  );
}

/* ---------- Review comments ---------- */
const COMMENTS = [
  { said: 'Make the window a named constant.', old: 'if (hits > 100 && age < 60_000) {', now: 'if (hits > LIMIT && age < WINDOW_MS) {' },
  { said: 'Send Retry-After with the 429.', old: 'return res.status(429).end();', now: "res.set('Retry-After', wait); return res.status(429).end();" },
];

const RESOLVED = [2.1, 3.8];
function Fix({ scene }: { scene: Scene }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const ts = RESOLVED.map((t, i) => window.setTimeout(() => setN(i + 1), t * 1000));
    return () => ts.forEach(clearTimeout);
  }, []);
  return (
    <div className="wk dark">
      <div className="mv-head" style={{ right: 340 }}>
        <div>
          <div className="cz-eyebrow">!47 Rate limiting for the public API</div>
          <div className="mv-title">Review comments</div>
        </div>
        <div className="cz-count">
          <svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="26" className="bg" /><circle cx="30" cy="30" r="26" className="fg" pathLength={2} style={{ strokeDashoffset: 2 - n }} /></svg>
          <span className="num">{n}<em>/2</em></span>
        </div>
      </div>
      {COMMENTS.map((c, i) => (
        <div key={i} className="fx-card" style={{ top: 150 + i * 228, '--d': `${0.3 + i * 0.2}s`, '--r': `${RESOLVED[i] - 0.3}s` } as CSSProperties}>
          <div className="fx-said"><Face who="JB" s={34} /><span>{c.said}</span><em className="fx-done"><Check s={11} />Resolved</em></div>
          <div className="fx-code">
            <div className="ln del"><i>−</i>{c.old}</div>
            <div className="ln add"><i>+</i>{c.now}</div>
          </div>
        </div>
      ))}
      <ChangeColumn cards={scene.wfix ? scene.wcards : []} branch="rate-limit" rewind={false} you={false} start={RESOLVED[0] - 0.2} gap={RESOLVED[1] - RESOLVED[0]} />
    </div>
  );
}

/* ---------- The running app ---------- */
const ROWS = [
  ['INV-2048', 'Fernhill Studio', '14 Dec', '1,240.00', 'Due'],
  ['INV-2047', 'Brightwater Dental', '12 Dec', '860.00', 'Paid'],
  ['INV-2046', 'Kestrel Logistics', '11 Dec', '4,315.50', 'Due'],
  ['INV-2045', 'Marlow Print Co', '9 Dec', '392.00', 'Overdue'],
  ['INV-2044', 'Tidewell Yoga', '6 Dec', '1,050.00', 'Paid'],
  ['INV-2043', 'Copperleaf Books', '4 Dec', '718.40', 'Paid'],
  ['INV-2042', 'Oakridge Farms', '2 Dec', '2,600.00', 'Paid'],
];

function LedgerlyApp({ scene }: { scene: Scene }) {
  return (
    <div className="lg">
      <div className="lg-top">
        <span className="lg-logo"><svg viewBox="0 0 20 20" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round"><path d="M7 5v10h7" /></svg></span>
        <b>Ledgerly</b>
        <nav><span className="on">Invoices</span><span>Clients</span><span>Reports</span></nav>
        <span className="lg-run"><i />localhost:5173</span>
        <span className="lg-me">AW</span>
      </div>
      <div className="lg-body">
        <div className="lg-h"><h3>Invoices</h3><span>December</span></div>
        <div className="lg-tools">
          <span className="lg-search"><svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="7" cy="7" r="4.5" /><path d="M10.5 10.5L14 14" strokeLinecap="round" /></svg>Search</span>
          <span className="lg-seg"><b>All</b><span>Paid</span><span>Due</span><span>Overdue</span></span>
          <span className="lg-gap" />
          {scene.wrange !== 'none' && <span className={`lg-range ${scene.wrange === 'rewind' ? 'rewind' : ''}`}>1 Dec to 31 Dec</span>}
          {scene.wbtn && <span className="lg-export"><svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M8 2.5v8M4.5 7L8 10.5 11.5 7M3 13.5h10" /></svg>Export CSV</span>}
          <span className="lg-new">New invoice</span>
        </div>
        <div className="lg-table">
          <div className="lg-tr th"><span>Number</span><span>Client</span><span>Issued</span><span className="r">Amount</span><span>Status</span></div>
          {ROWS.map((r) => (
            <div key={r[0]} className="lg-tr">
              <span className="mono">{r[0]}</span><span>{r[1]}</span><span className="dim">{r[2]}</span><span className="r mono">{r[3]} EUR</span>
              <span><em className={`lg-st ${r[4].toLowerCase()}`}>{r[4]}</em></span>
            </div>
          ))}
        </div>
      </div>
      {scene.wbtn && (
        <div className="lg-toast">
          <span className="f">CSV</span>
          <div><b>invoices-december.csv</b><span>8 rows, opens in Numbers</span></div>
          <Check s={13} />
        </div>
      )}
    </div>
  );
}

/* ---------- Code on demand ---------- */
const NAME = '\u0000';
const CODE: { n: number; t: string; mark?: '+' | '-' | ' '; target?: boolean; call?: boolean }[] = [
  { n: 1, t: "import type { Invoice } from '../invoices/types';", mark: '+' },
  { n: 2, t: "import { isoDate } from '../lib/format-date';", mark: '+' },
  { n: 3, t: "import { escapeCell } from './escape';", mark: '+' },
  { n: 4, t: '', mark: '+' },
  { n: 5, t: "const HEADER = ['Number', 'Client', 'Issued', 'Amount', 'Status'];", mark: '+' },
  { n: 6, t: '', mark: '+' },
  { n: 7, t: `function ${NAME}(inv: Invoice): string {`, mark: '+', target: true },
  { n: 8, t: '  const cells = [inv.number, inv.client, isoDate(inv.issued),', mark: '+' },
  { n: 9, t: '    inv.total.toFixed(2), inv.status];', mark: '+' },
  { n: 10, t: "  return cells.map(escapeCell).join(',');", mark: '+' },
  { n: 11, t: '}', mark: '+' },
  { n: 12, t: '', mark: '+' },
  { n: 13, t: 'export function invoicesToCsv(list: Invoice[]): string {', mark: '+' },
  { n: 14, t: `  return [HEADER.join(','), ...list.map(${NAME})].join('\\n');`, mark: '+', call: true },
  { n: 15, t: '}', mark: '+' },
];
const HUNK: { n: number; t: string; mark: '+' | '-' | ' ' }[] = [
  { n: 41, t: '  <Toolbar>', mark: ' ' },
  { n: 42, t: '    <NewInvoiceButton />', mark: '-' },
  { n: 42, t: '    <ExportButton onClick={() => download(invoicesToCsv(rows))} />', mark: '+' },
  { n: 43, t: '    <NewInvoiceButton />', mark: '+' },
  { n: 44, t: '  </Toolbar>', mark: ' ' },
];

const TOKEN = /('(?:[^'\\]|\\.)*')|(\b(?:import|type|from|const|function|return|export)\b)|(\b(?:string|number)\b|\b[A-Z][A-Za-z]*\b)|(\b[a-zA-Z_]\w*(?=\())|(\b\d+\b)|(<\/?|\/?>)|([^\s\w']+|\w+|\s+)/g;
function paint(src: string) {
  const out: ReactNode[] = [];
  let m: RegExpExecArray | null;
  let k = 0;
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(src))) {
    const cls = m[1] ? 'str' : m[2] ? 'kw' : m[3] ? 'ty' : m[4] ? 'fn' : m[5] ? 'num' : m[6] ? 'pun' : '';
    out.push(cls ? <span key={k++} className={cls}>{m[0]}</span> : m[0]);
  }
  return out;
}

const OLD = 'toCsvRow';
const NEW = 'formatRow';
// The person's own edit, typed out character by character.
function useTyped(state: Scene['wcode'], renamed: boolean) {
  const [name, setName] = useState(state !== 'drive' && renamed ? NEW : OLD);
  useEffect(() => {
    if (state !== 'drive') { setName(renamed ? NEW : OLD); return; }
    setName(OLD);
    const ts: number[] = [];
    let t = 1500;
    for (let i = OLD.length - 1; i >= 0; i--) { const v = OLD.slice(0, i); ts.push(window.setTimeout(() => setName(v), (t += 55))); }
    t += 260;
    for (let i = 1; i <= NEW.length; i++) { const v = NEW.slice(0, i); ts.push(window.setTimeout(() => setName(v), (t += 95))); }
    return () => ts.forEach(clearTimeout);
  }, [state, renamed]);
  return name;
}

// The call site follows the person's rename as soon as the new name is complete.
function CodePanel({ state, renamed }: { state: Scene['wcode']; renamed: boolean }) {
  const name = useTyped(state, renamed);
  const typing = state === 'drive';
  const callName = name === NEW ? NEW : OLD;
  const followed = callName === NEW && state !== 'closed';
  const onLine = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (state === 'open' && stepAt(ui.get().step).id === 'w-code') next();
  };
  return (
    <div className={`cd ${state === 'closed' ? '' : 'in'} cd-${state}`}>
      <div className="cd-tab">
        <span className="cd-file">invoices-csv.ts</span><span className="cd-dir">src/export</span>
        <span className="cd-new">new file</span><span className="a">+64</span>
      </div>
      <div className="cd-body">
        {CODE.map((l) => {
          const parts = l.t.split(NAME);
          const shown = l.call ? callName : name;
          return (
            <div
              key={l.n}
              className={`cl m-add ${l.target ? 'target' : ''} ${l.target && (typing || state === 'driven' || state === 'kept') ? 'edited' : ''} ${l.call && followed ? 'kept' : ''}`}
              onClick={l.target ? onLine : undefined}
            >
              <span className="g">{l.n}</span><span className="mk">+</span>
              <span className="tx">
                {paint(parts[0])}
                {parts.length > 1 && <><span className={`fn nm ${l.target && typing ? 'live' : ''}`}>{shown}</span>{l.target && typing && <i className="caret" />}{paint(parts[1])}</>}
              </span>
              {l.target && (state === 'driven' || state === 'kept') && <span className="cl-you"><Face who="AW" s={18} /></span>}
            </div>
          );
        })}
        <div className="cd-hunk">InvoiceList.tsx</div>
        {HUNK.map((l, i) => (
          <div key={i} className={`cl ${l.mark === '+' ? 'm-add' : l.mark === '-' ? 'm-del' : ''}`}>
            <span className="g">{l.n}</span><span className="mk">{l.mark === '-' ? '−' : l.mark}</span><span className="tx">{paint(l.t)}</span>
          </div>
        ))}
      </div>
      {typing && <span className="ptr"><svg viewBox="0 0 20 20"><path d="M4 2.5l11 8.2-5.1.8 2.9 5.7-2.2 1.1-2.9-5.8L4 16z" /></svg></span>}
    </div>
  );
}

function AppStage({ scene }: { scene: Scene }) {
  return (
    <div className="wk dark">
      <LedgerlyApp scene={scene} />
      <ChangeColumn cards={scene.wcards} branch="led-142-csv-export" rewind={scene.wrange === 'rewind'} you={scene.wyou} />
      <CodePanel state={scene.wcode} renamed={scene.wyou} />
    </div>
  );
}

export function LedgerlyView({ scene }: { scene: Scene }) {
  const v = scene.wview;
  return (
    <div className="cz">
      <div className={`cz-layer dark ${v === 'recap' ? '' : 'out'}`}>{v === 'recap' && <Recap />}</div>
      <div className={`cz-layer dark ${v === 'fix' ? '' : 'out'}`}>{v === 'fix' && <Fix scene={scene} />}</div>
      <div className={`cz-layer dark ${v === 'app' ? '' : 'out'}`}>{v === 'app' && <AppStage scene={scene} />}</div>
    </div>
  );
}

/* ---------- Tests ---------- */
const N = 48;
const BAD = 37;
export function TestsView({ state }: { state: Scene['tests'] }) {
  const passed = state === 'fail' ? N - 1 : N;
  return (
    <div className={`ts dark t-${state}`}>
      <div className="mv-head">
        <div>
          <div className="cz-eyebrow">Tests, invoices and export</div>
          <div className="mv-title">{state === 'fail' ? '1 failing' : state === 'pass' ? 'All passing' : 'Running'}</div>
        </div>
        <div className="ts-count"><b>{state === 'run' ? '' : passed}</b><em>{state === 'run' ? '48 tests' : '/48'}</em></div>
      </div>
      <div className="ts-grid">
        {Array.from({ length: N }, (_, i) => (
          <i key={i} className={state === 'fail' && i === BAD ? 'bad' : state === 'pass' && i === BAD ? 'healed' : ''} style={{ '--d': `${i * 0.07}s` } as CSSProperties} />
        ))}
      </div>
      {state === 'fail' && (
        <div className="ts-fail">
          <span className="nm">formats dates as ISO 8601</span>
          <span className="exp">expected <b>2026-12-15</b></span>
          <span className="got">got <b>2026-12-14</b></span>
        </div>
      )}
      {state === 'pass' && <div className="ts-fail ok"><Check s={13} /><span className="nm">formats dates as ISO 8601</span><span className="exp">fixed in format-date.ts</span></div>}
    </div>
  );
}

/* ---------- Pipeline ---------- */
const STAGES = [
  { name: 'Build', t: '38 s', s: 'done' },
  { name: 'Tests', t: '', s: 'run' },
  { name: 'Lint', t: '', s: 'wait' },
  { name: 'Preview', t: '', s: 'wait' },
];
export function CiView() {
  return (
    <div className="ts dark">
      <div className="mv-head">
        <div>
          <div className="cz-eyebrow">Pipeline for !48, led-142-csv-export</div>
          <div className="mv-title">Export invoices to CSV</div>
        </div>
      </div>
      <div className="ci-rail" />
      {STAGES.map((s, i) => (
        <div key={s.name} className={`ci-node c-${s.s}`} style={{ left: 150 + i * 270 }}>
          <span className="dot">{s.s === 'done' ? <Check s={22} /> : s.s === 'run' ? <svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="26" pathLength={100} /></svg> : null}</span>
          <b>{s.name}</b>
          <em>{s.t}</em>
        </div>
      ))}
    </div>
  );
}
