import { useEffect, useState, type ReactNode } from 'react';
import { pub } from '../base';
import { ArrowDownToLine, CalendarClock, CirclePlay, UtensilsCrossed, X } from 'lucide-react';

import { recording, ui, useUi } from '../store';
import type { Brand } from '../brands';
import { BrandTile } from './icons';
import { Doc } from './Doc';

/* ---------- Shelf: things Lumen handed over, and a place to drop things ---------- */
const ITEMS: Record<string, { name: string; sub: string; view: ReactNode }> = {
  csv: { name: 'invoices-december.csv', sub: 'From Ledgerly', view: <Doc kind="csv" w={46} /> },
  render: { name: 'wanderer-nomad.png', sub: 'From Blender', view: <img src={pub('assets/render-wanderer.jpg')} alt="" /> },
};

export function Shelf({ items }: { items: string[] }) {
  return (
    <div className="lq shelf" onClick={(e) => e.stopPropagation()}>
      {items.map((id) => (
        <div key={id} className={`sh-item sh-${id}`} tabIndex={0} role="button" onClick={() => ui.set({ look: id })} onKeyDown={(e) => { if (e.key === 'Enter') ui.set({ look: id }); }}>
          {ITEMS[id].view}
          <span className="sh-tip"><b>{ITEMS[id].name}</b><span>{ITEMS[id].sub}</span></span>
        </div>
      ))}
      <div className="sh-drop"><ArrowDownToLine size={15} strokeWidth={1.8} /></div>
    </div>
  );
}

const ROWS = [['INV-2291', 'Halvorsen', '2026-12-01', '4,200.00', 'Paid'], ['INV-2292', 'Orbital Ltd', '2026-12-02', '980.00', 'Open'], ['INV-2293', 'Mira Studio', '2026-12-04', '2,150.00', 'Paid'],
  ['INV-2294', 'Kestrel AG', '2026-12-07', '7,600.00', 'Open'], ['INV-2295', 'Northwind', '2026-12-09', '1,320.00', 'Late'], ['INV-2296', 'Tallis & Co', '2026-12-10', '560.00', 'Paid'],
  ['INV-2297', 'Halvorsen', '2026-12-12', '3,050.00', 'Open'], ['INV-2298', 'Brightline', '2026-12-14', '890.00', 'Paid']];

/* ---------- Quick look: a shelf file, floating above the desktop ---------- */
export function QuickLook() {
  const id = useUi((s) => s.look);
  if (!id || !ITEMS[id]) return null;
  const it = ITEMS[id];
  const close = () => ui.set({ look: null });
  return (
    <div className="sheet-wrap" onClick={(e) => { e.stopPropagation(); close(); }}>
      <div className={`lq ql ql-${id}`} onClick={(e) => e.stopPropagation()}>
        <div className="ql-head"><b>{it.name}</b><span>{it.sub}</span><button className="sheet-x" onClick={close} aria-label="Close"><X size={16} /></button></div>
        {id === 'csv' ? (
          <div className="ql-body">
            <table className="ql-table">
              <thead><tr><th>Number</th><th>Client</th><th>Issued</th><th className="r">Amount</th><th>Status</th></tr></thead>
              <tbody>{ROWS.map((r) => <tr key={r[0]}>{r.map((c, j) => <td key={j} className={j === 3 ? 'r' : ''}>{c}</td>)}</tr>)}</tbody>
            </table>
          </div>
        ) : <img className="ql-img" src={pub('assets/render-wanderer.jpg')} alt="" />}
      </div>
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
  const [hint, setHint] = useState(() => { try { return !localStorage.getItem('lumen-demo-hint'); } catch { return false; } });
  const seeHint = () => { setHint(false); try { localStorage.setItem('lumen-demo-hint', '1'); } catch { /* storage unavailable */ } };
  if (recording && !using.length) return null;
  return (
    <div className="lq using" onClick={(e) => e.stopPropagation()}>
      {using.map((id) => (
        <button key={id} onClick={() => ui.set({ app: id })} aria-label={id}><BrandTile brand={id as Brand} size={26} /></button>
      ))}
      {!recording && <button className={`demo-app ${open ? 'on' : ''} ${hidden ? 'gone' : ''} ${hint && !open ? 'hint' : ''}`} onClick={() => { ui.set({ controls: !open }); seeHint(); }} aria-label="Demo controls" aria-expanded={open}>
        <span className="demo-tile"><CirclePlay size={17} strokeWidth={1.8} /></span>
        {!open && <span className="demo-tip" role="tooltip">{hint ? 'Start the demo here' : 'Demo controls'}</span>}
      </button>}
    </div>
  );
}
