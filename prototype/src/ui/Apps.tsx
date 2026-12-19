import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { pub } from '../base';
import { Pause, Play, SkipBack, SkipForward, X } from 'lucide-react';
import type { Scene } from '../scenario';
import { ui, useUi } from '../store';
import { BRANDS, type Brand } from '../brands';
import { DEFAULT_APPS as D } from '../defaults';
import { BrandTile } from './icons';
import { DayView, MailView } from './Morning';
import { CiView, LedgerlyView } from './Work';
import { PhotosView } from './OtherViews';
import { PlanApp, PlanTile } from './Plan';

const Viewport = lazy(() => import('./Game').then((m) => ({ default: m.Viewport })));

// The installed engines. Lumen works through them; any of them can be opened in full.
export const APPS: { id: Brand | 'plan'; name: string }[] = [
  { id: 'plan', name: 'Plan' }, { id: D.browser, name: 'Browser' }, { id: D.mail, name: 'Mail' }, { id: D.calendar, name: 'Calendar' }, { id: D.chat, name: 'Team chat' },
  { id: D.code, name: 'Code' }, { id: 'terminal', name: 'Terminal' }, { id: 'gitlab', name: 'GitLab' }, { id: 'blender', name: 'Blender' },
  { id: 'godot', name: 'Godot' }, { id: D.music, name: 'Spotify' }, { id: 'jitsi', name: 'Calls' }, { id: 'firefox', name: 'Firefox' },
];

export function AppsSheet() {
  return (
    <div className="sheet-wrap" onClick={(e) => { e.stopPropagation(); ui.set({ panel: null }); }}>
      <div className="lq sheet apps" onClick={(e) => e.stopPropagation()}>
        <button className="sheet-x" onClick={() => ui.set({ panel: null })} aria-label="Close"><X size={16} /></button>
        <div className="ap-grid">
          {APPS.map((a) => (
            <button key={a.id} className="ap" onClick={() => ui.set({ app: a.id, panel: null })}>
              {a.id === 'plan' ? <PlanTile size={56} /> : <BrandTile brand={a.id} size={56} />}<span>{a.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- Full app views ---------- */
const THUMBS = [
  { img: 'thumb-stew', t: 'One pot sweet potato stew, 25 minutes', c: 'Kitchen Notes', d: '14:08' },
  { img: 'thumb-bread', t: 'No knead bread, the overnight method', c: 'Crumb Club', d: '11:42' },
  { img: 'thumb-dunes', t: 'Lighting sand for games: a breakdown', c: 'Polycount Daily', d: '22:15' },
  { img: 'thumb-lookout', t: 'Three days in the high lakes', c: 'Slow Trails', d: '18:30' },
];

function VideoSite() {
  return (
    <div className="vs">
      <div className="vs-main">
        <div className="vs-frame">
          <img src={pub('assets/video-cooking.jpg')} alt="" />
          <div className="vs-bar"><Play size={16} fill="#fff" /><span className="vs-track"><i /></span><span>6:12 / 18:40</span></div>
        </div>
        <h2>Green bean soup for a crowd, start to finish</h2>
        <div className="vs-ch"><span className="vs-av">HK</span><b>Hearth Kitchen</b><span>412K views, 3 days ago</span></div>
      </div>
      <div className="vs-side">
        {THUMBS.map((v) => (
          <div key={v.img} className="vs-th">
            <span className="vs-img"><img src={pub(`assets/${v.img}.jpg`)} alt="" /><em>{v.d}</em></span>
            <span className="vs-meta"><b>{v.t}</b><span>{v.c}</span></span>
          </div>
        ))}
      </div>
    </div>
  );
}

function GameBuild() {
  return (
    <div className="gb">
      <img src={pub('assets/ref-ripples.jpg')} alt="" />
      <div className="gb-title"><b>SANDLINE</b><span>Playtest build 0.4</span></div>
      <div className="gb-press">Press any key</div>
    </div>
  );
}

function Player() {
  const off = useUi((s) => s.musicOff);
  return (
    <div className="sp">
      <img className="sp-bg" src={pub('assets/album-weave.jpg')} alt="" />
      <div className="sp-in">
        <img className="sp-cover" src={pub('assets/album-weave.jpg')} alt="" />
        <div className="sp-t"><span>Playlist</span><h2>Deep Focus Tides</h2><em>Mareld, Ilse Varn, Tomo Arai and more</em></div>
        <div className="sp-list">
          {[['Slow Tide', 'Mareld', '4:07'], ['Glass Harbour', 'Ilse Varn', '3:41'], ['Low Sun', 'Tomo Arai', '5:12'], ['Salt Air', 'Mareld', '3:55'], ['Night Ferry', 'Kai Lund', '4:28']].map(([t, a, d], i) => (
            <div key={t} className={`sp-row ${i === 0 ? 'on' : ''}`}><span>{i + 1}</span><b>{t}</b><span>{a}</span><span>{d}</span></div>
          ))}
        </div>
        <div className="sp-ctl"><SkipBack size={18} fill="currentColor" /><button onClick={() => ui.set({ musicOff: !off })}>{off ? <Play size={20} fill="#000" /> : <Pause size={20} fill="#000" />}</button><SkipForward size={18} fill="currentColor" /></div>
      </div>
    </div>
  );
}

function ChatApp() {
  return (
    <div className="ch">
      <div className="ch-side">{['general', 'ledgerly', 'releases', 'random'].map((c, i) => <span key={c} className={i === 1 ? 'on' : ''}># {c}</span>)}</div>
      <div className="ch-main">
        {[['NO', 'Noor', 'Can you add a date range to the export later? No rush.'], ['JK', 'Jonas', 'Left two comments on the rate limiting change.'], ['MI', 'Mira', 'Verified the date bug on staging, looks fixed.']].map(([i, n, t]) => (
          <div key={n} className="ch-msg"><span className="vs-av">{i}</span><div><b>{n}</b><p>{t}</p></div></div>
        ))}
      </div>
    </div>
  );
}

const TERM: { p?: boolean; t: string; c?: string }[] = [
  { p: true, t: 'lumen status' },
  { t: 'Lumen 0.9.2  on-device model ready', c: 'ok' },
  { t: 'mail      Gmail            watching, 2 need you' },
  { t: 'calendar  Google Calendar  3 meetings today' },
  { t: 'code      VS Code          ledgerly, branch led-142-csv', },
  { t: 'sandbox   2 running, 0 outside the allowed list', c: 'ok' },
  { p: true, t: 'git -C ~/ledgerly log --oneline -3' },
  { t: 'a41c9e2 Format dates as ISO 8601 in the CSV export', c: 'dim' },
  { t: '7be03d1 Add Export CSV button to the invoice list', c: 'dim' },
  { t: '0c5fa88 Rate limit the invoice search', c: 'dim' },
  { p: true, t: 'npm test -- --run' },
  { t: 'Test Files  9 passed (9)', c: 'ok' },
  { t: '     Tests  48 passed (48)', c: 'ok' },
];

function TerminalApp() {
  return (
    <div className="tm">
      {TERM.map((l, i) => (
        <div key={i} className={`tm-l ${l.c ?? ''}`}>{l.p && <span className="tm-p">alex@lumen ~ %</span>}<span>{l.t}</span></div>
      ))}
      <div className="tm-l"><span className="tm-p">alex@lumen ~ %</span><i className="tm-cur" /></div>
    </div>
  );
}

function body(id: string, scene: Scene): ReactNode {
  switch (id) {
    case 'chrome': case 'firefox': return <VideoSite />;
    case 'gmail': return <MailView stage="quiet" />;
    case 'gcal': return <DayView />;
    case 'vscode': return <LedgerlyView scene={{ ...scene, wview: 'app', wbtn: true }} />;
    case 'gitlab': return <CiView />;
    case 'blender': return <Suspense fallback={null}><Viewport shown final /></Suspense>;
    case 'godot': return <GameBuild />;
    case 'spotify': return <Player />;
    case 'terminal': return <TerminalApp />;
    case 'plan': return <PlanApp plan={scene.plan} date={scene.date} />;
    case 'teams': return <ChatApp />;
    default: return <PhotosView />;
  }
}

function useFit() {
  const f = () => Math.min((window.innerWidth - 80) / 1120, (window.innerHeight - 120) / 680);
  const [s, setS] = useState(f);
  useEffect(() => { const r = () => setS(f()); window.addEventListener('resize', r); return () => window.removeEventListener('resize', r); }, []);
  return s;
}

export function FullApp({ id, scene }: { id: string; scene: Scene }) {
  const b = BRANDS[id as Brand];
  const s = useFit();
  return (
    <div className="full" onClick={(e) => e.stopPropagation()} style={{ width: 1120 * s, height: 680 * s + 44 }}>
      <div className="full-bar">
        {id === 'plan' ? <PlanTile size={20} /> : <BrandTile brand={id as Brand} size={20} />}<span>{id === 'plan' ? 'Plan' : b?.title}</span>
        <button onClick={() => ui.set({ app: null })} aria-label="Close"><X size={15} /></button>
      </div>
      <div className="full-in" style={{ transform: `scale(${s})` }}>{body(id, scene)}</div>
    </div>
  );
}
