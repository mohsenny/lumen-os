import type { JSX } from 'react';
import { os, type AppId } from '../lib/os';
import { useSelect, mmss } from '../lib/store';
import { Spotify as SpotifyMark, Chrome as ChromeMark, YouTube, YtMark, MemoryIcon, Gear } from '../shell/icons';
import { MemoryApp } from './memory';

export const APPS: Record<AppId, { name: string; icon: JSX.Element; dark?: boolean; render: () => JSX.Element }> = {
  memory: { name: 'Memory', icon: <span className="wico" style={{ background: 'linear-gradient(140deg,#8c8dff,#4b4dc8)' }}><MemoryIcon /></span>, render: () => <MemoryApp /> },
  chrome: { name: 'Chrome', icon: <ChromeMark s={16} />, render: () => <ChromeApp /> },
  spotify: { name: 'Spotify', icon: <SpotifyMark s={16} />, dark: true, render: () => <SpotifyApp /> },
  settings: { name: 'Settings', icon: <span className="wico" style={{ background: '#55555f' }}><Gear /></span>, render: () => <SettingsApp /> },
};

/* ---------------- Chrome + YouTube ---------------- */
const UP_NEXT = [
  ['Why your pasta sauce splits', 'Kitchen Lab', '22:14', 'linear-gradient(135deg,#3a1c14,#a13a26 55%,#f0b35a)'],
  ['Carbonara, the Roman way', 'Nonna\'s Kitchen', '14:02', 'linear-gradient(135deg,#2a2214,#d8b56a)'],
  ['5 knife skills that matter', 'Kitchen Lab', '11:40', 'linear-gradient(135deg,#1b2027,#5a6b7a)'],
  ['A week of 20 minute dinners', 'Home Cook Diaries', '31:55', 'linear-gradient(135deg,#1d2a22,#5e9a6a)'],
  ['Focaccia without a mixer', 'Nonna\'s Kitchen', '18:21', 'linear-gradient(135deg,#3b2a1d,#e9c58a)'],
];
function ChromeApp() {
  const v = useSelect(os, (s) => s.video);
  const pct = (x: number) => `${(x / v.len) * 100}%`;
  return (
    <div className="chromeapp">
      <div className="ctabs"><div className="ctab on"><YtMark s={14} /><span>Pasta from scratch: the only dough you need - YouTube</span><span className="faint">✕</span></div><div className="ctab"><span className="gfav">W</span><span>Pasta - Wikipedia</span></div><span className="cplus">+</span></div>
      <div className="omni"><span className="nav">←</span><span className="nav">→</span><span className="nav">↻</span><div className="obox"><span className="lock">⚲</span>youtube.com/watch?v=pasta-from-scratch</div><span className="avatar-s">M</span></div>
      <div className="bmarks"><span><YtMark s={12} /> YouTube</span><span><span className="gfav">W</span> Wikipedia</span><span><span className="gfav" style={{ background: '#34a853' }}>M</span> Maps</span><span><span className="gfav" style={{ background: '#1a73e8' }}>D</span> Docs</span></div>
      <div className="yt">
        <div className="ythead"><span className="faint" style={{ fontSize: 18 }}>☰</span><YouTube h={20} /><div className="ysearch"><span>pasta from scratch</span><b>⌕</b></div><span className="avatar-s" style={{ marginLeft: 'auto' }}>M</span></div>
        <div className="ytbody">
          <div className="ytmain">
            <div className="player" onClick={() => os.set((s) => ({ video: { ...s.video, playing: !s.video.playing } }))}>
              <div className="light" /><div className="plate" /><div className="pasta" /><div className="basil" style={{ left: '52%', top: '47%' }} /><div className="basil" style={{ left: '46%', top: '55%', transform: 'rotate(-40deg)' }} />
              <div className="cc">So you make a well in the flour, and the eggs go right in the middle.</div>
              <div className="pctl"><div className="ptrack"><b style={{ width: pct(v.t) }} />{v.seg && <i title="Halden used this part" style={{ left: pct(v.seg[0]), width: pct(v.seg[1] - v.seg[0]) }} />}<span style={{ left: pct(v.t) }} /></div>
                <div className="prow"><span>{v.playing ? '❚❚' : '▶'}</span><span>⏭</span><span>Vol</span><span>{mmss(v.t)} / {mmss(v.len)}</span><span className="sp" /><span className="ccb">CC</span><span>⚙</span><span>⛶</span></div></div>
            </div>
            <div className="yttitle">Pasta from scratch: the only dough you need</div>
            <div className="ytchan"><span className="cav">N</span><div><b>Nonna's Kitchen</b><div className="faint">1.24M subscribers</div></div><button className="sub">Subscribe</button><span className="sp" /><span className="pill">▲ 48K | ▼</span><span className="pill">Share</span><span className="pill">Save</span></div>
            <div className="ytdesc"><b>1.2M views · 3 weeks ago</b><br />Everything you need for fresh pasta at home. 00:00 Intro · 03:12 The dough · 07:40 Rolling · 12:05 The sauce...</div>
          </div>
          <div className="ytnext">{UP_NEXT.map(([t, c, d, bg]) => (<div key={t} className="nx"><div className="th" style={{ background: bg }}><span>{d}</span></div><div><div className="nt">{t}</div><div className="faint">{c}</div><div className="faint">3 weeks ago</div></div></div>))}</div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Spotify ---------------- */
const TRACKS = [['Says', '4,102,331', '8:19'], ['Field', '2,880,104', '5:02'], ['Low tide', '1,991,544', '4:37'], ['Tape hiss', '1,402,876', '6:11'], ['Harbour', '1,118,020', '3:58'], ['Glass', '988,410', '5:44'], ['Late bus', '760,233', '4:12']];
function SpotifyApp() {
  const m = useSelect(os, (s) => s.music);
  const toggle = () => os.set((s) => ({ music: { ...s.music, playing: !s.music.playing } }));
  return (
    <div className="spot">
      <div className="spside">
        <div className="spnav"><div><b>⌂</b> Home</div><div><b>⌕</b> Search</div></div>
        <div className="splib"><div className="row" style={{ justifyContent: 'space-between' }}><b>Your Library</b><span>+</span></div>
          <div className="spchips"><span>Playlists</span><span>Albums</span><span>Artists</span></div>
          {[['Liked Songs', 'Playlist · 412 songs', 'linear-gradient(135deg,#4b2bd6,#9fd2e8)'], ['Field Recordings', 'Album · Lowlight', 'linear-gradient(135deg,#e8a35c,#a2477a 60%,#3b2a6b)'], ['Cooking with friends', 'Playlist · made by Halden', 'linear-gradient(135deg,#e0553a,#f0c77a)'], ['Deep focus', 'Playlist · Spotify', 'linear-gradient(135deg,#1d3b4a,#4f8fa0)'], ['Sara and Mohsen', 'Playlist · 2 people', 'linear-gradient(135deg,#f0b04f,#c2563d)']].map(([t, d, bg]) => (
            <div key={t} className="spli"><span className="art" style={{ background: bg }} /><div><div className={t === m.album ? 'green' : ''}>{t}</div><div className="faint">{d}</div></div></div>))}</div>
      </div>
      <div className="spmain">
        <div className="sphero"><div className="bigart" /><div><div className="small">Album</div><div className="big">Field Recordings</div><div className="small"><b>Lowlight</b> · 2025 · 9 songs, 42 min</div></div></div>
        <div className="spact"><button className="gplay" onClick={toggle}>{m.playing ? '❚❚' : '▶'}</button><span className="faint">⇄</span><span className="faint">⊕</span><span className="faint">···</span></div>
        <div className="sptable"><div className="sph"><span>#</span><span>Title</span><span>Plays</span><span>◷</span></div>
          {TRACKS.map(([t, p, d], i) => (<div key={t} className={`spr ${t === m.track ? 'on' : ''}`}><span>{t === m.track && m.playing ? <span className="eq"><b /><b /><b /></span> : i + 1}</span><span><div>{t}</div><div className="faint">Lowlight</div></span><span className="faint">{p}</span><span className="faint">{d}</span></div>))}</div>
      </div>
      <div className="spbar"><div className="row"><span className="art" style={{ background: 'linear-gradient(135deg,#e8a35c,#a2477a 60%,#3b2a6b)', width: 52, height: 52 }} /><div><div>{m.track}</div><div className="faint">{m.artist}</div></div><span className="green">✓</span></div>
        <div className="spc"><div className="row" style={{ gap: 22, justifyContent: 'center' }}><span className="green">⇄</span><span>⏮</span><button className="wplay" onClick={toggle}>{m.playing ? '❚❚' : '▶'}</button><span>⏭</span><span>↻</span></div>
          <div className="row" style={{ gap: 8 }}><span className="faint">2:41</span><div className="sptrack"><b /></div><span className="faint">8:19</span></div></div>
        <div className="row faint" style={{ justifyContent: 'flex-end', gap: 12 }}><span>≡</span><span>▭</span><div className="sptrack" style={{ width: 90 }}><b style={{ width: '60%' }} /></div></div></div>
    </div>
  );
}

/* ---------------- Settings ---------------- */
function SettingsApp() {
  const p = useSelect(os, (s) => s.listenPolicy);
  const Seg = ({ opts, on, set }: { opts: string[]; on: number; set?: (i: number) => void }) => <span className="seg">{opts.map((o, i) => <span key={o} className={i === on ? 'on' : ''} onClick={() => set?.(i)}>{o}</span>)}</span>;
  const pols = ['off', 'headphones', 'always'] as const;
  return (
    <div className="set"><div className="setside">{['General', 'Display', 'Sound', 'Network', 'Users', 'Listening and privacy', 'Memory', 'Apps'].map((x) => <div key={x} className={x === 'Listening and privacy' ? 'on' : ''}>{x}</div>)}</div>
      <div className="setmain"><h2>Listening and privacy</h2><p className="faint">One place for what Halden hears, sees and keeps.</p>
        <div className="srow"><div><div>When Halden listens</div><div className="faint">Wake word and voice are detected on this computer. Nothing is sent until you speak to it.</div></div><Seg opts={['Never', 'With headphones', 'Always']} on={pols.indexOf(p)} set={(i) => os.set({ listenPolicy: pols[i] })} /></div>
        <div className="srow"><div><div>Whose voice it answers</div><div className="faint">It knows who is talking. Voice is not a password: sending, paying and deleting still ask you on screen.</div></div><Seg opts={['Only mine', 'Family']} on={0} /></div>
        <div className="srow"><div><div>What it knows about the screen</div><div className="faint">Always: which app, page, folder and video position. Content only when you ask.</div></div><Seg opts={['Place, content on request', 'Nothing']} on={0} /></div>
        <div className="srow"><div><div>Where the AI runs</div><div className="faint">Private things stay on this computer.</div></div><Seg opts={['This computer first', 'Cloud allowed']} on={0} /></div>
        <div className="srow"><div><div>Anything that leaves this computer</div><div className="faint">Sending, paying, posting, deleting</div></div><Seg opts={['Always ask me']} on={0} /></div>
        <div className="srow"><div><div>Memory</div><div className="faint">See, correct or forget anything in the Memory app.</div></div><Seg opts={['Keep', '1 year', '30 days']} on={0} /></div>
      </div></div>
  );
}
