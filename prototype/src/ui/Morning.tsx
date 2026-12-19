import type { CSSProperties } from 'react';
import { Inbox, Search, Square, Star, Tag, Users } from 'lucide-react';
import type { Scene } from '../scenario';
import { BrandPath } from './icons';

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

export const DiffBar = ({ add, del }: { add: number; del: number }) => {
  const g = Math.round((add / Math.max(add + del, 1)) * 5);
  return <span className="dbar">{[0, 1, 2, 3, 4].map((i) => <i key={i} className={i < g ? 'a' : add + del ? 'd' : ''} />)}</span>;
};

const GM_ROWS: { who: string; name: string; subj: string; snip: string; time: string; label?: [string, string]; unread?: boolean; star?: boolean }[] = [
  { who: 'JB', name: 'Jonas Berg', subj: 'Review: recurring invoices (!45)', snip: 'Can you review my recurring invoices change? It touches the billing job.', time: '07:48', label: ['Review', '#d93025'], unread: true, star: true },
  { who: 'ID', name: 'Ines Duarte', subj: 'Re: LED-142 export to CSV', snip: 'Yes to tax columns. Dates as ISO, please.', time: '08:01', label: ['Answer', '#188038'], unread: true },
  { who: 'ML', name: 'Brightline Weekly', subj: 'Six small habits for calmer releases', snip: 'This week: feature flags, boring deploys and one honest retro.', time: '06:30', label: ['Newsletter', '#1a73e8'] },
  { who: 'NH', name: 'Ledgerly CI', subj: 'Pipeline passed for !47', snip: 'All 48 checks passed on branch led-142-csv in 6 min 12 s.', time: '06:12', label: ['Notification', '#a142f4'] },
  { who: 'MH', name: 'Harbour Coffee', subj: 'Your receipt from Harbour Coffee', snip: 'Thank you for your order. Total 7.40 EUR, paid by card.', time: 'Mon', label: ['Receipt', '#e37400'] },
  { who: 'ML', name: 'Marta Lind', subj: '1:1 on Tuesday', snip: 'Moving it to 16:00 if that works. Bring the roadmap notes.', time: 'Mon' },
];

export function MailView({ stage }: { stage: Scene['mail'] }) {
  return (
    <div className="gm">
      <div className="gm-top">
        <span className="gm-logo"><BrandPath brand="gmail" size={34} /><b>Gmail</b></span>
        <span className="gm-search"><Search size={20} /><span>Search mail</span></span>
        <div className={`mv-watch gm-watch w-${stage}`}><i /><span>{stage === 'quiet' ? 'Watching' : stage === 'look' ? 'Reading' : 'Checked 08:05'}</span></div>
      </div>
      <div className="gm-tabs"><span className="on"><Inbox size={19} />Primary<em>2 new</em></span><span><Tag size={19} />Promotions</span><span><Users size={19} />Social</span></div>
      <div className="gm-list">
        {GM_ROWS.map((r, i) => (
          <div key={r.subj} className={`gm-row ${r.unread ? 'unread' : ''}`} style={{ '--d': `${0.25 + i * 0.12}s` } as CSSProperties}>
            <Square size={19} className="gm-box" />
            <Star size={19} className={`gm-star ${r.star ? 'on' : ''}`} />
            <span className="gm-from">{r.name}</span>
            <span className="gm-msg">
              {r.label && <em className="gm-chip" style={{ '--c': r.label[1] } as CSSProperties}>{r.label[0]}</em>}
              <b>{r.subj}</b><span> - {r.snip}</span>
            </span>
            <span className="gm-time">{r.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
