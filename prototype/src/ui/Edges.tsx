import { useEffect, useState, type ReactNode } from 'react';
import { ArrowDownToLine, CalendarClock, CirclePlay, UtensilsCrossed } from 'lucide-react';

import { recording, ui, useUi } from '../store';
import type { Brand } from '../brands';
import { BrandTile } from './icons';
import { Doc } from './Doc';

/* ---------- Shelf: things Lumen handed over, and a place to drop things ---------- */
const ITEMS: Record<string, { name: string; sub: string; view: ReactNode }> = {
  csv: { name: 'invoices-december.csv', sub: 'From Ledgerly', view: <Doc kind="csv" w={46} /> },
  render: { name: 'wanderer-nomad.png', sub: 'From Blender', view: <img src="assets/render-wanderer.jpg" alt="" /> },
};

export function Shelf({ items }: { items: string[] }) {
  return (
    <div className="lq shelf" onClick={(e) => e.stopPropagation()}>
      {items.map((id) => (
        <div key={id} className={`sh-item sh-${id}`} tabIndex={0}>
          {ITEMS[id].view}
          <span className="sh-tip"><b>{ITEMS[id].name}</b><span>{ITEMS[id].sub}</span></span>
        </div>
      ))}
      <div className="sh-drop"><ArrowDownToLine size={15} strokeWidth={1.8} /></div>
    </div>
  );
}

/* ---------- Timely cards: they appear when relevant and fade away by themselves ---------- */
const CARDS: Record<string, { icon: ReactNode; title: string; sub: string }> = {
  standup: { icon: <CalendarClock size={16} strokeWidth={1.8} />, title: 'Stand-up in 5 minutes', sub: 'Noor, Jonas, Mira, Ines' },
  lunch: { icon: <UtensilsCrossed size={16} strokeWidth={1.8} />, title: 'Lunch with Sara at 12:30', sub: 'Leave in 20 minutes' },
};

export function TimelyCard({ id }: { id: string | null }) {
  const [shown, setShown] = useState<string | null>(null);
  const [fading, setFading] = useState(false);
  useEffect(() => {
    if (!id) { setFading(true); const t = setTimeout(() => setShown(null), 900); return () => clearTimeout(t); }
    setShown(id); setFading(false);
    const t = setTimeout(() => setFading(true), 7000);
    return () => clearTimeout(t);
  }, [id]);
  if (!shown) return null;
  const c = CARDS[shown];
  return (
    <div className={`lq tcard ${fading ? 'out' : ''}`} key={shown} onClick={(e) => e.stopPropagation()}>
      <span className="tc-i">{c.icon}</span>
      <span className="tc-t"><b>{c.title}</b><span>{c.sub}</span></span>
    </div>
  );
}

/* ---------- Open: what the person is using themselves. No states, just a way back. ---------- */
export function OpenStrip({ using }: { using: string[] }) {
  const open = useUi((s) => s.controls);
  const hidden = useUi((s) => s.hidden);
  if (recording && !using.length) return null;
  return (
    <div className="lq using" onClick={(e) => e.stopPropagation()}>
      {using.map((id) => (
        <button key={id} onClick={() => ui.set({ app: id })} aria-label={id}><BrandTile brand={id as Brand} size={26} /></button>
      ))}
      {!recording && <button className={`demo-app ${open ? 'on' : ''} ${hidden ? 'gone' : ''}`} onClick={() => ui.set({ controls: !open })} aria-label="Demo" aria-expanded={open}>
        <span className="demo-tile"><CirclePlay size={17} strokeWidth={1.8} /></span>
      </button>}
    </div>
  );
}
