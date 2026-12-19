import type { CSSProperties } from 'react';
import type { Scene } from '../scenario';

export const PEOPLE: Record<string, { name: string; tone: string }> = {
  JB: { name: 'Jonas Berg', tone: 'linear-gradient(140deg, #5b8cff, #3fc8c0)' },
  ID: { name: 'Ines Duarte', tone: 'linear-gradient(140deg, #ff9a6b, #e2607f)' },
  NH: { name: 'Noor Haddad', tone: 'linear-gradient(140deg, #b48cff, #6c7cff)' },
  MH: { name: 'Mira Holm', tone: 'linear-gradient(140deg, #5ed39c, #2c9fb0)' },
  ML: { name: 'Marta Lind', tone: 'linear-gradient(140deg, #ffcf6b, #f08a4b)' },
  AW: { name: 'Alex Weber', tone: 'linear-gradient(140deg, #6c7cff, #9a6cff 55%, #3fb5c9 120%)' },
};

export const Face = ({ who, s = 34 }: { who: string; s?: number }) => (
  <span className="pf" style={{ width: s, height: s, fontSize: s * 0.36, background: PEOPLE[who].tone }}>{who}</span>
);

/* The day as a rail from 08:00 to 18:00. */
const X0 = 70;
const PX = 98; // per hour
const at = (h: number) => X0 + (h - 8) * PX;
const MEETINGS = [
  { from: 9.5, to: 9.75, time: '09:30', len: '15 min', title: 'Standup', who: ['JB', 'NH', 'MH', 'ID'], tone: '#7aa2ff' },
  { from: 13, to: 13.75, time: '13:00', len: '45 min', title: 'CSV export review', who: ['ID', 'NH'], tone: '#b99cff', tag: 'LED-142' },
  { from: 16, to: 16.5, time: '16:00', len: '30 min', title: '1:1 with Marta', who: ['ML'], tone: '#6fd3b8' },
];
const CARD_W = 262;

export function DayView() {
  return (
    <div className="mv dark">
      <div className="mv-head">
        <div>
          <div className="cz-eyebrow">Tuesday, 15 December</div>
          <div className="mv-title">3 meetings</div>
        </div>
        <div className="mv-dots">{MEETINGS.map((m) => <i key={m.time} style={{ background: m.tone }} />)}</div>
      </div>

      <div className="day-rail" style={{ left: X0, width: at(18) - X0 }} />
      {[10, 12, 14, 16, 18].map((h) => (
        <span key={h} className="day-hour" style={{ left: at(h) }}>{String(h).padStart(2, '0')}</span>
      ))}
      <div className="day-free" style={{ left: at(9.75), width: at(13) - at(9.75) }}><span>3 h to focus</span></div>
      <div className="day-now" style={{ left: at(8 + 5 / 60) }}><span>now</span></div>

      {MEETINGS.map((m, i) => {
        const mid = (at(m.from) + at(m.to)) / 2;
        const left = Math.min(Math.max(mid - CARD_W / 2, 40), 1080 - CARD_W);
        const d = { '--d': `${0.25 + i * 0.22}s`, '--tone': m.tone } as CSSProperties;
        return (
          <div key={m.time}>
            <div className="day-block" style={{ ...d, left: at(m.from), width: Math.max(at(m.to) - at(m.from), 18) }} />
            <div className="day-link" style={{ ...d, left: mid }} />
            <div className="day-card" style={{ ...d, left }}>
              <div className="dc-time"><b>{m.time}</b><span>{m.len}</span></div>
              <div className="dc-title">{m.title}</div>
              <div className="dc-foot">
                <span className="stack">{m.who.map((w) => <Face key={w} who={w} s={34} />)}</span>
                {m.tag && <span className="tkt">{m.tag}</span>}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

const MergeGlyph = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><circle cx="4.5" cy="3.5" r="1.6" /><circle cx="4.5" cy="12.5" r="1.6" /><circle cx="11.5" cy="12.5" r="1.6" /><path d="M4.5 5.1v5.8M11.5 10.9V7.5a3 3 0 0 0-3-3H7" /></svg>
);
export const DiffBar = ({ add, del }: { add: number; del: number }) => {
  const g = Math.round((add / Math.max(add + del, 1)) * 5);
  return <span className="dbar">{[0, 1, 2, 3, 4].map((i) => <i key={i} className={i < g ? 'a' : add + del ? 'd' : ''} />)}</span>;
};

export function MailView({ stage }: { stage: Scene['mail'] }) {
  return (
    <div className="mv dark">
      <div className="mv-head">
        <div>
          <div className="cz-eyebrow">Mail</div>
          <div className="mv-title">2 need you</div>
        </div>
        <div className={`mv-watch w-${stage}`}><i /><span>{stage === 'quiet' ? 'Watching' : stage === 'look' ? 'Reading' : 'Checked 08:05'}</span></div>
      </div>

      <div className="ml-card" style={{ top: 150, '--d': '0.3s' } as CSSProperties}>
        <Face who="JB" s={64} />
        <div className="ml-mid">
          <div className="ml-from"><b>Jonas Berg</b><span>07:48</span><em className="tag acc">Review</em></div>
          <div className="ml-line">Can you review my recurring invoices change?</div>
        </div>
        <div className="ml-obj"><span className="mg"><MergeGlyph /></span><div><b>!45 Recurring invoices</b><span>+214 −38 <DiffBar add={214} del={38} /></span></div></div>
      </div>

      <div className="ml-card" style={{ top: 322, '--d': '0.55s' } as CSSProperties}>
        <Face who="ID" s={64} />
        <div className="ml-mid">
          <div className="ml-from"><b>Ines Duarte</b><span>08:01</span><em className="tag green">Answer</em></div>
          <div className="ml-line">Yes to tax columns. Dates as ISO, please.</div>
        </div>
        <div className="ml-obj"><span className="tk">LED</span><div><b>LED-142</b><span>Export invoices to CSV</span></div></div>
      </div>

      <div className="ml-rest" style={{ '--d': '0.85s' } as CSSProperties}>
        <span className="env"><i /><i /><i /></span>
        <b>+14</b>
        <span className="lbl">can wait</span>
        <span className="pills">
          <span><i style={{ background: '#7aa2ff' }} />6 newsletters</span>
          <span><i style={{ background: '#b99cff' }} />5 notifications</span>
          <span><i style={{ background: '#6fd3b8' }} />3 receipts</span>
        </span>
      </div>
    </div>
  );
}
