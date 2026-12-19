import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import type { Stage } from '../scenario';
import { Check, Crest, Lock, Mail, WebMark } from './icons';
import { Doc, type DocKind } from './Doc';

const ROWS = [
  { name: 'Passport' },
  { name: 'Residence permit' },
  { name: 'Birth certificate' },
  { name: 'Proof of income' },
  { name: 'Naturalisation test' },
  { name: 'Language certificate B1', miss: "Not in yesterday's scans" },
  { name: 'Registration certificate', miss: 'Must be from the last 3 months' },
];
const SCANS = [
  { raw: 'Scan 1', pages: '2 pages', name: 'Passport', meta: 'Valid to 2031', row: 0, tone: '#7aa2ff', kind: 'passport' as DocKind },
  { raw: 'Scan 2', pages: '3 pages', name: 'Payslips', meta: 'July to September', row: 3, tone: '#6fd3b8', kind: 'payslip' as DocKind },
  { raw: 'Scan 3', pages: '1 page', name: 'Birth certificate', meta: 'Certified translation', row: 2, tone: '#e9b872', kind: 'birth' as DocKind },
  { raw: 'Scan 4', pages: '2 pages', name: 'Residence permit', meta: 'Valid to 2028', row: 1, tone: '#b99cff', kind: 'permit' as DocKind },
  { raw: 'Scan 5', pages: '1 page', name: 'Naturalisation test', meta: 'Passed 2025', row: 4, tone: '#ff9fb0', kind: 'test' as DocKind },
];
const ROW_Y = (i: number) => 166 + i * 68;
const CARD_Y = (j: number) => 166 + j * 94;
const T0 = 0.9;
const STEP = 0.95;
const delay = (j: number) => T0 + j * STEP;

function useCount(target: number, live: boolean) {
  const [n, setN] = useState(live ? 0 : target);
  useEffect(() => {
    if (!live) { setN(target); return; }
    setN(0);
    const ts = SCANS.map((_, j) => setTimeout(() => setN(j + 1), (delay(j) + 1.1) * 1000));
    return () => ts.forEach(clearTimeout);
  }, [live, target]);
  return n;
}

function CheckView({ live }: { live: boolean }) {
  const n = useCount(5, live);
  const rowDelay: Record<number, number> = {};
  SCANS.forEach((s, j) => { rowDelay[s.row] = delay(j) + 1.1; });
  return (
    <div className={`cz-check ${live ? '' : 'static'}`}>
      <div className="cz-head">
        <div>
          <div className="cz-eyebrow">Citizenship application</div>
          <div className="cz-title">What the office needs</div>
        </div>
        <div className="cz-count">
          <svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="26" className="bg" /><circle cx="30" cy="30" r="26" className="fg" pathLength={7} style={{ strokeDashoffset: 7 - n }} /></svg>
          <span className="num">{n}<em>/7</em></span>
        </div>
      </div>
      <div className="cz-lbl" style={{ left: 44 }}>Checklist</div>
      <div className="cz-lbl" style={{ left: 640 }}>Scanned yesterday, 18:42</div>

      {ROWS.map((r, i) => (
        <div key={r.name} className={`cz-row ${r.miss ? 'miss' : 'have'}`} style={{ top: ROW_Y(i), '--d': `${r.miss ? T0 + 5 * STEP + 0.4 + (i - 5) * 0.2 : rowDelay[i]}s` } as CSSProperties}>
          <span className="st">{r.miss ? <i className="bang" /> : <Check s={11} />}</span>
          <span className="nm">{r.name}</span>
          {r.miss && <span className="why">{r.miss}</span>}
        </div>
      ))}

      <svg className="cz-links" viewBox={`0 0 ${1120} ${680}`}>
        {SCANS.map((s, j) => {
          const y1 = CARD_Y(j) + 38;
          const y2 = ROW_Y(s.row) + 27;
          return <path key={j} d={`M640 ${y1} C 590 ${y1}, 584 ${y2}, 532 ${y2}`} pathLength={1} style={{ '--d': `${delay(j) + 0.65}s` } as CSSProperties} />;
        })}
      </svg>

      {SCANS.map((s, j) => (
        <div key={s.raw} className="cz-scan" style={{ top: CARD_Y(j), '--d': `${delay(j)}s`, '--tone': s.tone } as CSSProperties}>
          <span className="cz-doc"><Doc kind={s.kind} w={46} /></span>
          <span className="lbls">
            <span className="raw"><span className="a">{s.raw}</span><span className="b">{s.pages}</span></span>
            <span className="named"><span className="a">{s.name}</span><span className="b">{s.meta}</span></span>
          </span>
        </div>
      ))}
    </div>
  );
}

function PortalShell({ children, signedIn }: { children: ReactNode; signedIn: boolean }) {
  return (
    <div className="portal">
      <div className="pt-top">
        <Crest s={24} />
        <div className="pt-brand"><b>Neuberg Immigration Office</b><span>Online services</span></div>
        <nav><span>Applications</span><span>Appointments</span><span>Help</span></nav>
        {signedIn && <div className="pt-me"><span className="av av-alex sm">AW</span>Alex Weber</div>}
      </div>
      {children}
    </div>
  );
}

function Login() {
  const [dots, setDots] = useState(0);
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    const ts: number[] = [];
    ts.push(window.setTimeout(() => setPhase(1), 500));
    for (let i = 1; i <= 14; i++) ts.push(window.setTimeout(() => setDots(i), 1300 + i * 85));
    ts.push(window.setTimeout(() => setPhase(2), 2900));
    ts.push(window.setTimeout(() => setPhase(3), 3300));
    return () => ts.forEach(clearTimeout);
  }, []);
  return (
    <div className="pt-login fadein">
      <div className="pt-card">
        <h2>Sign in</h2>
        <p>Use your service account to continue your application.</p>
        <label>Service account</label>
        <div className={`pt-field ${phase >= 1 ? 'filled' : ''}`}>{phase >= 1 ? 'NB 4471 0932' : ''}</div>
        <label>Password</label>
        <div className={`pt-field pw ${dots > 0 && phase < 2 ? 'vault-on' : ''}`}>
          <span className="dots">{'•'.repeat(dots)}</span>
          {dots > 0 && dots < 14 && <span className="caret" />}
          {phase >= 1 && <span className="vault"><Lock s={11} />Vault</span>}
        </div>
        <div className={`pt-vaultnote ${phase >= 1 ? 'show' : ''}`}><Lock s={11} />Filled by your Vault. Lumen never sees it.</div>
        <button className={`pt-btn ${phase >= 2 ? 'press' : ''}`}>{phase >= 3 ? <span className="spin" /> : 'Sign in'}</button>
      </div>
    </div>
  );
}

type RowState = 'up' | 'ok' | 'none' | 'mail' | 'old' | 'req';
const ROW_DOC: DocKind[] = ['passport', 'permit', 'birth', 'payslip', 'test', 'language', 'registration'];
const FILES = ['passport.pdf', 'residence-permit.pdf', 'birth-certificate.pdf', 'payslips-q3.pdf', 'naturalisation-test.pdf', 'language-b1.pdf', 'registration.pdf'];

function Status({ st, d }: { st: RowState; d: number }) {
  if (st === 'up') return (
    <span className="ds up" style={{ '--d': `${d}s` } as CSSProperties}>
      <span className="bar"><i /></span>
      <span className="okb"><Check s={11} />Uploaded</span>
    </span>
  );
  if (st === 'ok') return <span className="ds"><span className="okb still"><Check s={11} />Uploaded</span></span>;
  if (st === 'mail') return (
    <span className="ds up mail" style={{ '--d': '1.4s' } as CSSProperties}>
      <span className="from"><Mail s={11} />From mail, 12 March</span>
      <span className="bar"><i /></span>
      <span className="okb"><Check s={11} />Uploaded</span>
    </span>
  );
  if (st === 'old') return <span className="ds"><span className="amb">Issued June 2026, too old</span></span>;
  if (st === 'req') return <span className="ds"><span className="reqb"><WebMark hues={['#ff9f6b', '#ff6fa0', '#6ec7ff']} size={13} />Requested from the city</span></span>;
  return <span className="ds"><span className="nonb">Not uploaded</span></span>;
}

function Dashboard({ stage }: { stage: Stage }) {
  const rows: RowState[] =
    stage === 'upload' ? ['up', 'up', 'up', 'up', 'up', 'none', 'none']
      : stage === 'ask' ? ['ok', 'ok', 'ok', 'ok', 'ok', 'mail', 'req']
        : ['ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'req'];
  const submitted = stage === 'submitted';
  return (
    <div className="pt-dash fadein">
      {submitted && <div className="pt-banner"><Check s={13} />Documents submitted on 16 December at 11:16. Reference NB 2026 48213.</div>}
      <div className="pt-dhead">
        <div>
          <h2>Naturalisation application</h2>
          <p>Case NB 2026 48213 · started 14 October 2026</p>
        </div>
        <span className={`pt-chip ${submitted ? 'green' : ''}`}>{submitted ? 'Submitted' : 'In progress'}</span>
      </div>
      <div className="pt-table">
        <div className="pt-th"><span>Document</span><span>File</span><span>Status</span></div>
        {ROWS.map((r, i) => (
          <div className="pt-tr" key={r.name}>
            <span className="dn">{r.name}</span>
            <span className="df">{rows[i] === 'none' || rows[i] === 'old' || rows[i] === 'req' ? '' : <><Doc kind={ROW_DOC[i]} w={15} />{FILES[i]}</>}</span>
            <Status st={rows[i]} d={0.4 + i * 0.55} />
          </div>
        ))}
      </div>
      <div className="pt-foot">
        <span>{stage === 'upload' ? '5 of 7 documents' : stage === 'ask' ? '6 of 7 documents, 1 on its way' : '6 of 7 documents, 1 on its way'}</span>
        <button className={`pt-btn wide ${stage === 'request' ? 'ready' : ''} ${submitted ? 'done' : ''}`}>{submitted ? 'Submitted' : 'Submit documents'}</button>
      </div>
    </div>
  );
}

export function Citizenship({ stage }: { stage: Stage }) {
  const onPortal = !(stage === 'check' || stage === 'result');
  return (
    <div className="cz">
      <div className={`cz-layer dark ${onPortal ? 'out' : ''}`}>
        {(stage === 'check' || stage === 'result') && <CheckView live={stage === 'check'} />}
      </div>
      <div className={`cz-layer light ${onPortal ? '' : 'out'}`}>
        {onPortal && (
          <PortalShell signedIn={stage !== 'login'}>
            {stage === 'login' ? <Login /> : <Dashboard stage={stage} key={stage === 'upload' ? 'u' : stage === 'ask' ? 'a' : 'r'} />}
          </PortalShell>
        )}
      </div>
    </div>
  );
}
