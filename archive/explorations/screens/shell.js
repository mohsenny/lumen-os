// Renders the shared shell around a screen. Each screen sets window.CFG and has
// <template id="stage"> and optionally <template id="run">.
const ITEMS = {
  q4: { t: 'Q4 supplier review', s: 'ready', a: '2 changes need you' },
  renew: { t: 'Renewal offers', s: 'need', a: 'waiting to send' },
  board: { t: 'Board update', s: 'run', a: 'step 3 of 6' },
  parser: { t: 'Invoice parser fix', s: 'run', a: 'running tests' },
  pack: { t: 'Packaging sizes', s: '', a: 'yesterday' },
};
const OPEN = {
  video: { t: 'Pasta from scratch', a: 'Video, 14:22 left', fav: ['#e0483f', '▶'] },
  news: { t: 'Interest rates explained', a: 'Web page', fav: ['#2f6fdf', 'N'] },
  game: { t: 'Drift Valley', a: 'Game, paused', fav: ['#2f9e7a', '◆'] },
  contract: { t: 'Nordwerk contract', a: 'Document', fav: ['#4a4a55', '¶'] },
};
function itemHTML(it, on, ring) {
  const lead = ring ? `<span class="ring ${it.s}"></span>` : `<span class="fav" style="background:${it.fav[0]}">${it.fav[1]}</span>`;
  return `<div class="item ${on ? 'on' : ''}">${lead}<div><div class="it">${it.t}</div><div class="ia">${it.a}</div></div></div>`;
}
function render() {
  const c = Object.assign({ focus: 'q4', run: 'strip', time: '09:12', needs: 2, jobs: ['q4', 'renew', 'board', 'parser', 'pack'], open: ['video', 'news', 'game', 'contract'], music: true, over: {} }, window.CFG || {});
  for (const k in c.over) Object.assign(ITEMS[k] || OPEN[k], c.over[k]);
  const stage = document.getElementById('stage').innerHTML;
  const runT = document.getElementById('run');
  const runHTML = c.run === 'open' && runT ? runT.innerHTML :
    `<div class="ic">◫</div><div class="ic" style="color:var(--amber)">●</div><div class="ic">↺</div>`;
  const music = c.music ? `<div class="np"><span class="art"></span>Lowlight · Field Recordings<span class="eq"><b style="height:5px"></b><b style="height:10px"></b><b style="height:7px"></b></span></div>` : '';
  const needs = c.needs ? `<span class="pill" style="color:#f5cf90"><span class="dot need"></span>${c.needs} need you</span>` : `<span class="pill"><span class="dot ok"></span>Nothing needs you</span>`;
  document.body.innerHTML = `
  <div class="sys"><span class="mark"><i></i>Halden</span><span class="sp"></span>${music}<span class="sp"></span>
    ${needs}<span>Focus off</span><span>◔ 82%</span><span>Tue 15 Dec</span><span style="color:var(--t1)">${c.time}</span></div>
  <div class="app">
    <aside class="rail">
      <div class="sec">Jobs <span>+ New &nbsp;⌃↵</span></div>
      ${c.jobs.map(k => itemHTML(ITEMS[k], c.focus === k, true)).join('')}
      <div class="sec" style="margin-top:14px">Open</div>
      ${c.open.map(k => itemHTML(OPEN[k], c.focus === k, false)).join('')}
      <div class="grow"></div>
      <div class="foot">
        <div class="item"><span style="width:18px;text-align:center">⌕</span><div class="it" style="font-weight:400">Find</div><span class="kbd">⌘K</span></div>
        <div class="item"><span style="width:18px;text-align:center">↺</span><div class="it" style="font-weight:400">Rewind</div></div>
      </div>
    </aside>
    <main class="stage">${stage}</main>
    <aside class="rp ${c.run === 'open' ? '' : c.run === 'none' ? 'none' : 'strip'}">${runHTML}</aside>
  </div>`;
}
render();
