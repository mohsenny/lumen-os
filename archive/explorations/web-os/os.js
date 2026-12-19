// Halden: a clickable mock of an AI-first OS. Nothing here is real; it shows layout and flows.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const hhmm = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
const today = () => new Date().toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' });

const S = {
  user: null, z: 10, wins: {}, playing: true,
  video: { t: 460, len: 1322, seg: null },
  recipe: false,
  jobs: [
    { id: 'q4', title: 'Q4 supplier review', state: 'ready', note: '10 checked changes, 2 need you', p: 100 },
    { id: 'renew', title: 'Renewal offers', state: 'need', note: '12 emails ready to send', p: 90 },
    { id: 'parser', title: 'Invoice parser fix', state: 'run', note: 'Running tests, 31 of 212', p: 35 },
  ],
  history: [
    { t: '02:14', label: 'Night job fixed the price list', kind: 'a', what: 'Approved prices 2027: 3 rows' },
    { t: '08:40', label: 'Q4 review draft 2', kind: 'a', what: 'Q4 supplier review: draft 2' },
  ],
};
const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/* ---------------- login ---------------- */
const USERS = [
  { id: 'mohsen', name: 'Mohsen', sub: 'Administrator', bg: 'linear-gradient(135deg,#8c8dff,#5658e0)' },
  { id: 'sara', name: 'Sara', sub: 'Family', bg: 'linear-gradient(135deg,#f0b04f,#c2563d)' },
  { id: 'guest', name: 'Guest', sub: 'Nothing is kept', bg: 'linear-gradient(135deg,#4a4a55,#2a2a33)' },
];
function renderLogin() {
  const L = $('#login');
  L.className = '';
  L.innerHTML = `
    <div class="lclock"><div class="t" id="lt">${hhmm()}</div><div class="d">${today()}</div></div>
    <div class="lglance"><span class="chip"><span class="dot ok"></span>11 jobs finished overnight</span><span class="chip"><span class="dot need"></span>Details after you sign in</span></div>
    <div class="users">${USERS.map((u) => `<button class="user" data-u="${u.id}"><div class="avatar" style="background:${u.bg}">${u.name[0]}</div><div class="uname">${u.name}</div><div class="s">${u.sub}</div></button>`).join('')}</div>
    <div class="pw hidden" id="pw"><input id="pwin" type="password" placeholder="Password or fingerprint"><button id="go">→</button></div>
    <div class="lhint" id="lhint">Choose who you are</div>
    <div class="lfoot"><span>Wi-Fi: Office</span><span>Battery 82%</span><span>Accessibility</span><span>Power</span></div>`;
  $$('.user', L).forEach((b) => b.onclick = () => {
    $$('.user', L).forEach((x) => x.classList.remove('sel')); b.classList.add('sel');
    S.user = USERS.find((u) => u.id === b.dataset.u);
    $('#pw').classList.remove('hidden'); $('#pwin').focus();
    $('#lhint').textContent = S.user.id === 'guest' ? 'Guest sessions forget everything when you sign out' : 'Any password works in this mock';
  });
  $('#go').onclick = login;
  $('#pwin').onkeydown = (e) => { if (e.key === 'Enter') login(); };
}
function login() {
  if (!S.user) return;
  $('#login').classList.add('out');
  setTimeout(() => { $('#login').classList.add('hidden'); renderDesk(); }, 450);
}
function logout() {
  $('#desk').classList.remove('in');
  setTimeout(() => { $('#desk').classList.add('hidden'); $('#desk').innerHTML = ''; S.wins = {}; $('#login').classList.remove('hidden'); renderLogin(); }, 400);
}

/* ---------------- desktop ---------------- */
const APPS = {
  browser: { name: 'Browser', g: 'B', c: 'linear-gradient(135deg,#4f8ff7,#1d4ed8)', w: 1120, h: 730, r: renderBrowser },
  music: { name: 'Music', g: '♪', c: 'linear-gradient(135deg,#1ed760,#0f7a3a)', w: 880, h: 560, r: renderMusic },
  notes: { name: 'Notes', g: 'N', c: 'linear-gradient(135deg,#f5c24c,#d98c1f)', w: 780, h: 600, r: renderNotes },
  files: { name: 'Files', g: 'F', c: 'linear-gradient(135deg,#5ec4f0,#2f7fb8)', w: 960, h: 620, r: renderFiles },
  mail: { name: 'Mail', g: '@', c: 'linear-gradient(135deg,#7f9cff,#3f5fd8)', w: 960, h: 620, r: renderMail },
  terminal: { name: 'Terminal', g: '>_', c: 'linear-gradient(135deg,#34343e,#1a1a20)', w: 760, h: 460, r: renderTerm },
  settings: { name: 'Settings', g: '⚙', c: 'linear-gradient(135deg,#8a8a96,#4a4a55)', w: 900, h: 620, r: renderSettings },
  plan: { name: 'New job', g: 'J', c: 'linear-gradient(135deg,#8c8dff,#4b4dc8)', w: 640, h: 560, r: renderPlan, hidden: true },
  review: { name: 'Review', g: 'R', c: 'linear-gradient(135deg,#8c8dff,#4b4dc8)', w: 1080, h: 680, r: renderReview, hidden: true },
  approve: { name: 'Approve', g: '!', c: 'linear-gradient(135deg,#f0b04f,#c27a1f)', w: 820, h: 560, r: renderApprove, hidden: true },
};
const DOCK = ['browser', 'music', 'notes', 'files', 'mail', 'terminal', '|', 'settings'];

function renderDesk() {
  const D = $('#desk');
  D.classList.remove('hidden');
  D.innerHTML = `
    <div class="top">
      <button class="tb logo" id="logo"><i></i><b>Halden</b></button>
      <span class="tb app" id="appname">Desktop</span>
      <span class="sp"></span>
      <button class="tb mini" id="mini"><span class="art"></span><span>Lowlight · Field Recordings</span><span class="eq" id="eq"><b style="height:5px"></b><b style="height:9px"></b><b style="height:6px"></b></span></button>
      <span class="sp"></span>
      <button class="tb" id="jobsbtn" title="Jobs"><span class="dot run"></span><span id="runcount"></span><span class="badge" id="needcount"></span></button>
      <button class="tb" id="rwbtn" title="Rewind">↺ Rewind</button>
      <span class="tb faint">Wi-Fi · 82%</span>
      <span class="tb" id="clock">${hhmm()}</span>
    </div>
    <div class="glance" id="glance"></div>
    <div class="dock" id="dock">
      <button class="di ask" id="askdock">✦<span class="lab">Ask or open anything · Ctrl Space</span></button><div class="sep"></div>
      ${DOCK.map((k) => k === '|' ? '<div class="sep"></div>' : `<button class="di" data-app="${k}" style="background:${APPS[k].c}">${APPS[k].g}<span class="lab">${APPS[k].name}</span></button>`).join('')}
    </div>
    <div id="panel" class="off"></div>
    <div id="toasts"></div>`;
  requestAnimationFrame(() => D.classList.add('in'));
  $$('.di[data-app]').forEach((b) => b.onclick = () => openApp(b.dataset.app));
  $('#askdock').onclick = openLauncher;
  $('#jobsbtn').onclick = togglePanel;
  $('#rwbtn').onclick = openRewind;
  $('#logo').onclick = () => toast({ h: 'Halden', b: 'Signed in as ' + S.user.name + '.', a: [['Lock', logout], ['Sign out', logout]] });
  $('#mini').onclick = () => openApp('music');
  renderGlance(); renderTop(); renderPanel();
  setTimeout(() => toast({ h: '✦ Every window has an Ask button', b: 'Try it: open the Browser, play the pasta video, press ✦ Ask in the title bar.', a: [['Open Browser', () => openApp('browser', { page: 'video' })]], id: 'tip', ms: 15000 }), 900);
}
function renderTop() {
  const run = S.jobs.filter((j) => j.state === 'run').length;
  const need = S.jobs.filter((j) => j.state === 'need' || j.state === 'ready').length;
  $('#runcount').textContent = run ? `${run} running` : 'Jobs';
  $('#needcount').textContent = need; $('#needcount').classList.toggle('hidden', !need);
  $('#eq').classList.toggle('off', !S.playing);
}
function renderGlance() {
  const g = $('#glance'); if (!g) return;
  const items = S.jobs.filter((j) => j.state !== 'done').map((j) => `<div class="it" data-job="${j.id}"><span class="dot ${j.state === 'run' ? 'run' : j.state === 'ready' || j.state === 'need' ? 'need' : 'ok'}" style="margin-top:6px"></span><div><div class="tt">${j.title}</div><div class="d">${j.note}</div></div></div>`).join('');
  g.innerHTML = `<div class="eyebrow">Good morning, ${S.user.name}</div><div class="big">${hhmm()}</div><div class="faint" style="font-size:12.5px;margin:2px 0 10px">${today()}</div>${items}
    <div class="it" style="cursor:default;flex-direction:column;gap:8px"><div class="eyebrow">Try in this mock</div>
      <div class="row" style="flex-wrap:wrap;gap:6px">
        <button class="chip acc" data-try="video">Recipe from a video</button><button class="chip acc" data-try="job">Hand over a job</button>
        <button class="chip acc" data-try="review">Review and apply</button><button class="chip acc" data-try="rewind">Rewind</button><button class="chip acc" data-try="privacy">What AI can see</button></div></div>`;
  $$('[data-job]', g).forEach((x) => x.onclick = () => openJob(x.dataset.job));
  $$('[data-try]', g).forEach((x) => x.onclick = () => ({
    video: () => openApp('browser', { page: 'video' }),
    job: () => { openLauncher(); setTimeout(() => { const i = $('#lq'); i.value = 'Prepare the board update for Thursday from the Q4 sales sheet'; i.dispatchEvent(new Event('input')); }, 60); },
    review: () => openJob('q4'), rewind: openRewind, privacy: () => openApp('settings'),
  })[x.dataset.try]());
}

/* ---------------- windows ---------------- */
function openApp(id, opts = {}) {
  if (id === 'browser') { const tip = $('#tip'); tip && tip.remove(); }
  const A = APPS[id];
  if (S.wins[id]) { const w = S.wins[id]; w.el.classList.remove('hidden'); focus(id); if (opts.page && w.nav) w.nav(opts.page); if (opts.after) opts.after(w); return w; }
  const n = Object.keys(S.wins).length;
  const vw = innerWidth, vh = innerHeight;
  const ww = Math.min(A.w, vw - 60), wh = Math.min(A.h, vh - 130);
  const x = Math.max(20, (vw - ww) / 2 + (n % 4) * 28 - 40), y = Math.max(46, (vh - wh) / 2 - 30 + (n % 4) * 24);
  const w = { id, opts, el: el(`<div class="win" style="left:${x}px;top:${y}px;width:${ww}px;height:${wh}px">
    <div class="wt"><span class="ti"><span class="ico" style="background:${A.c}">${A.g}</span><span class="wtitle">${A.name}</span></span><span class="sp"></span>
      <button class="askbtn">✦ Ask</button><button class="ctl" data-c="min">−</button><button class="ctl" data-c="max">□</button><button class="ctl x" data-c="x">✕</button></div>
    <div class="wb"></div></div>`) };
  S.wins[id] = w;
  $('#desk').appendChild(w.el);
  w.body = $('.wb', w.el);
  w.setTitle = (t) => $('.wtitle', w.el).textContent = t;
  w.el.addEventListener('mousedown', () => focus(id));
  $('[data-c=x]', w.el).onclick = (e) => { e.stopPropagation(); closeWin(id); };
  $('[data-c=min]', w.el).onclick = (e) => { e.stopPropagation(); w.el.classList.add('hidden'); setActive(); };
  $('[data-c=max]', w.el).onclick = () => w.el.classList.toggle('max');
  $('.askbtn', w.el).onclick = () => toggleAsk(w);
  drag(w);
  A.r(w, opts);
  focus(id); syncDock();
  if (opts.after) opts.after(w);
  return w;
}
function closeWin(id) { const w = S.wins[id]; if (!w) return; w.el.remove(); delete S.wins[id]; syncDock(); setActive(); }
function focus(id) { const w = S.wins[id]; w.el.style.zIndex = ++S.z; $$('.win').forEach((x) => x.classList.toggle('blur', x !== w.el)); $('#appname').textContent = w.el.querySelector('.wtitle').textContent.split(' · ')[0] === APPS[id].name ? APPS[id].name : APPS[id].name; }
function setActive() { const open = Object.values(S.wins).filter((w) => !w.el.classList.contains('hidden')).sort((a, b) => b.el.style.zIndex - a.el.style.zIndex); if (open[0]) focus(open[0].id); else $('#appname').textContent = 'Desktop'; }
function syncDock() { $$('.di[data-app]').forEach((b) => b.classList.toggle('open', !!S.wins[b.dataset.app])); }
function drag(w) {
  const bar = $('.wt', w.el);
  bar.addEventListener('mousedown', (e) => {
    if (e.target.closest('button') || w.el.classList.contains('max')) return;
    const sx = e.clientX - w.el.offsetLeft, sy = e.clientY - w.el.offsetTop;
    const mv = (m) => { w.el.style.left = m.clientX - sx + 'px'; w.el.style.top = Math.max(34, m.clientY - sy) + 'px'; };
    const up = () => { removeEventListener('mousemove', mv); removeEventListener('mouseup', up); };
    addEventListener('mousemove', mv); addEventListener('mouseup', up);
  });
  bar.addEventListener('dblclick', () => w.el.classList.toggle('max'));
}

/* ---------------- toasts ---------------- */
function toast({ h, b = '', a = [], dot = '', ms = 7000, id = '' }) {
  const t = el(`<div class="toast" ${id ? `id="${id}"` : ''}><div class="h">${dot ? `<span class="dot ${dot}"></span>` : ''}${h}</div>${b ? `<div class="b">${b}</div>` : ''}${a.length ? `<div class="a">${a.map((x, i) => `<button class="btn ${i === 0 ? 'primary' : ''}" data-i="${i}" style="height:28px;font-size:12.5px">${x[0]}</button>`).join('')}</div>` : ''}</div>`);
  $$('button', t).forEach((bt) => bt.onclick = () => { a[bt.dataset.i][1](); t.remove(); });
  $('#toasts').prepend(t);
  setTimeout(() => t.remove(), ms);
}

/* ---------------- ask (per window) ---------------- */
const CTX = {
  browser: (w) => w.page === 'video'
    ? { chips: [['This page', 1], ['Video captions', 1], ['Current frame', 0], ['Microphone', 0, 'Never']], note: 'Halden reads the page text and the video\'s captions. It does not record your screen or audio. Runs on this device.', sugg: [['Save the recipe to my notes, in grams', askRecipe], ['Summarize this video in 5 lines', askSummary], ['Take me to the part about the sauce', askSauce]] }
    : { chips: [['This page', 1], ['Microphone', 0, 'Never']], note: 'Halden reads the page text only when you press Ask.', sugg: [['Summarize this page', askGeneric], ['Explain it like I am new to this', askGeneric]] },
  notes: () => ({ chips: [['This note', 1], [window.getSelection().toString() ? 'Selected text' : 'Other notes', 1]], note: 'Changes appear as suggestions you accept.', sugg: [['Turn the recipe into a shopping list', askShopping], ['Scale everything for 6 people', askGeneric]] }),
  music: () => ({ chips: [['Now playing', 1], ['Listening history', 0]], note: 'Halden sees the track name, not your account.', sugg: [['Make a focus playlist from this', askGeneric], ['What is this album about?', askGeneric]] }),
};
function toggleAsk(w) {
  const old = $('.askpane', w.body); if (old) { old.remove(); return; }
  const c = (CTX[w.id] || (() => ({ chips: [['This window', 1]], note: 'Halden sees this window only when you press Ask.', sugg: [['Explain what I am looking at', askGeneric]] })))(w);
  const p = el(`<div class="askpane"><div class="ah"><div class="row"><b>✦ Ask about this</b><span class="sp" style="flex:1"></span><button class="faint" data-close>✕</button></div>
      <div class="ctxrow">${c.chips.map(([n, on, lock]) => `<span class="ctx ${on ? '' : 'offc'}" ${lock ? 'data-lock' : ''}><span class="cb"></span>${n}${lock ? ` · ${lock}` : ''}</span>`).join('')}</div>
      <div class="privacy">${c.note}</div></div>
    <div class="ab"><div class="eyebrow" style="margin-bottom:8px">Suggestions</div>${c.sugg.map((s, i) => `<button class="sugg" data-s="${i}">${s[0]}</button>`).join('')}</div>
    <div class="af"><div class="askin"><input placeholder="Ask, or say what to do"><button>↑</button></div></div></div>`);
  $('[data-close]', p).onclick = () => p.remove();
  $$('.ctx:not([data-lock])', p).forEach((x) => x.onclick = () => x.classList.toggle('offc'));
  $$('[data-s]', p).forEach((b) => b.onclick = () => c.sugg[b.dataset.s][1](w, p, c.sugg[b.dataset.s][0]));
  const inp = $('input', p); const send = () => inp.value && askGeneric(w, p, inp.value);
  inp.onkeydown = (e) => { if (e.key === 'Enter') send(); }; $('.askin button', p).onclick = send;
  w.body.appendChild(p); inp.focus();
}
async function runSteps(p, title, steps) {
  const ab = $('.ab', p);
  ab.innerHTML = `<div class="eyebrow" style="margin-bottom:6px">You asked</div><div style="font-size:13.5px;margin-bottom:14px">"${title}"</div><div class="steps">${steps.map((s) => `<div class="st"><span class="i"></span><span>${s}</span></div>`).join('')}</div><div class="res"></div>`;
  const st = $$('.st', ab);
  for (const s of st) { s.classList.add('now'); await wait(650); s.classList.remove('now'); s.classList.add('done'); $('.i', s).textContent = '✓'; }
  return $('.res', ab);
}
async function askRecipe(w, p, q) {
  const r = await runSteps(p, q, ['Read the captions from the page (22 min)', 'Found the recipe: 03:12 to 07:40', 'Converted cups and spoons to grams', 'Wrote it into Notes › Recipes']);
  S.video.seg = [192, 460]; paintVideo();
  S.recipe = true; S.history.push({ t: hhmm(), label: 'Recipe saved to Notes', kind: 'a', what: 'Notes › Recipes: Fresh pasta', undo: () => { S.recipe = false; refresh('notes'); } });
  r.innerHTML = `<div class="wy" style="margin-top:12px"><div class="h"><span class="dot ok"></span>Saved to Notes</div>The part of the video it used is marked on the timeline.<div class="row" style="margin-top:8px"><button class="btn primary" style="height:28px" data-o>Open note</button><button class="btn" style="height:28px" data-u>Undo</button></div></div>`;
  $('[data-o]', r).onclick = () => openApp('notes');
  $('[data-u]', r).onclick = () => { S.recipe = false; S.video.seg = null; paintVideo(); refresh('notes'); toast({ h: 'Removed from Notes', dot: 'ok' }); };
  refresh('notes');
  toast({ h: 'Saved to Recipes', dot: 'ok', b: 'Fresh pasta, from "Pasta from scratch" 03:12 to 07:40. The video keeps playing.', a: [['Open', () => openApp('notes')], ['Undo', () => { S.recipe = false; S.video.seg = null; paintVideo(); refresh('notes'); }]] });
}
async function askSummary(w, p, q) {
  const r = await runSteps(p, q, ['Read the captions from the page (22 min)', 'Picked the 5 main points']);
  r.innerHTML = `<ol style="margin:12px 0 0 18px;font-size:13px;line-height:1.7"><li>Use 00 flour and room-temperature eggs.</li><li>Knead 10 minutes, rest 30.</li><li>Roll thin, in stages.</li><li>Cut while the sheets are still dry.</li><li>Cook 2 minutes, finish in the sauce.</li></ol>`;
}
async function askSauce(w, p, q) {
  const r = await runSteps(p, q, ['Searched the captions for "sauce"']);
  S.video.t = 725; paintVideo();
  r.innerHTML = `<div class="wy" style="margin-top:12px">Jumped to <b>12:05</b>: "Now the sauce. Start with butter, not oil."</div>`;
}
async function askShopping(w, p, q) {
  if (!S.recipe) { const r = await runSteps(p, q, ['Looked for a recipe in this note']); r.innerHTML = '<div class="wy" style="margin-top:12px">There is no recipe here yet. Try saving one from the pasta video first.</div>'; return; }
  const r = await runSteps(p, q, ['Read Fresh pasta', 'Checked what you bought last week']);
  r.innerHTML = `<div class="wy" style="margin-top:12px"><b>Shopping list</b><br>400 g type 00 flour<br>4 eggs<br><span class="faint">You still have salt and olive oil.</span><div class="row" style="margin-top:8px"><button class="btn primary" style="height:28px">Add to Notes</button></div></div>`;
}
async function askGeneric(w, p, q) {
  const r = await runSteps(p, q, ['Read what is in this window']);
  r.innerHTML = `<div class="wy" style="margin-top:12px">This is a mock, so there is no real answer here. In Halden the answer appears in this pane, or becomes a Job if it takes more than a few seconds.</div>`;
}
function refresh(id) { const w = S.wins[id]; if (w) { const ask = $('.askpane', w.body); APPS[id].r(w, w.opts); if (ask) w.body.appendChild(ask); } }

/* ---------------- browser ---------------- */
function renderBrowser(w, o) {
  w.page = o.page || w.page || 'new';
  const pages = { new: ['New tab', 'halden://start'], video: ['Pasta from scratch', 'clipstream.example/watch/pasta-from-scratch'], news: ['Interest rates explained', 'dailyledger.example/rates-explained'] };
  const [title, url] = pages[w.page];
  w.setTitle('Browser · ' + title);
  w.nav = (pg) => { w.page = pg; refresh('browser'); };
  w.body.innerHTML = `<div class="br">
    <div class="tabs"><div class="tab on"><span class="fav" style="background:${w.page === 'video' ? '#e0483f' : '#4f8ff7'}">${w.page === 'video' ? '▶' : 'H'}</span>${title}</div><div class="tab">+</div></div>
    <div class="addr"><span class="faint">‹ › ⟳</span><div class="url">${url}</div></div>
    <div class="bms"><button class="bm" data-p="video"><span class="fav" style="background:#e0483f">▶</span>Clipstream</button><button class="bm" data-p="news"><span class="fav" style="background:#2f6fdf">D</span>Daily Ledger</button><button class="bm" data-p="new"><span class="fav" style="background:#555">★</span>Start page</button></div>
    <div class="page" id="bpage"></div></div>`;
  $$('[data-p]', w.body).forEach((b) => b.onclick = () => w.nav(b.dataset.p));
  const P = $('#bpage', w.body);
  if (w.page === 'new') {
    P.innerHTML = `<div class="newtab"><div style="font-size:26px;font-weight:300">Where to?</div>
      <div class="tiles"><button class="tile" data-p="video"><span class="fav" style="background:#e0483f">▶</span>Clipstream</button><button class="tile" data-p="news"><span class="fav" style="background:#2f6fdf">D</span>Daily Ledger</button><div class="tile"><span class="fav" style="background:#2c8a5a">M</span>Maps</div><div class="tile"><span class="fav" style="background:#7a4fd8">W</span>Wiki</div></div></div>`;
    $$('[data-p]', P).forEach((b) => b.onclick = () => w.nav(b.dataset.p));
  } else if (w.page === 'video') {
    P.innerHTML = `<div style="max-width:880px;margin:0 auto">
      <div class="vid" id="vid"><div class="light"></div><div class="plate"></div><div class="pasta"></div>
        <div class="vbar"><div class="tr"><b id="vp"></b><span class="seg hidden" id="vseg"></span></div><div class="row" style="justify-content:space-between"><span><button id="vplay">❚❚</button> &nbsp; <span id="vt"></span> / ${fmt(S.video.len)}</span><span>CC &nbsp; ⚙ &nbsp; ⛶</span></div></div></div>
      <div class="vinfo"><div style="font-size:18px;font-weight:600">Pasta from scratch: the only dough you need</div><div class="faint" style="margin-top:4px">Nonna's Kitchen · 1.2M views · 3 weeks ago</div>
        <div class="chap"><span class="chip">Chapters</span><button class="chip" data-t="192">03:12 Dough</button><button class="chip" data-t="460">07:40 Rolling</button><button class="chip" data-t="725">12:05 Sauce</button></div>
        <div style="margin-top:18px;display:grid;gap:8px"><div class="sk" style="height:12px;width:70%"></div><div class="sk" style="height:12px;width:55%"></div><div class="sk" style="height:12px;width:62%"></div></div></div></div>`;
    $('#vplay', P).onclick = () => { S.vidPaused = !S.vidPaused; paintVideo(); };
    $$('[data-t]', P).forEach((b) => b.onclick = () => { S.video.t = +b.dataset.t; paintVideo(); });
    paintVideo();
  } else {
    P.innerHTML = `<div style="max-width:760px;margin:0 auto;padding:40px 30px;background:#fbfaf7;color:#1d1d22;min-height:100%"><div style="font:12px var(--sans);color:#8a8a92">Daily Ledger · Economy</div><h1 style="font:600 30px var(--sans);margin:8px 0 14px">Interest rates, explained in five charts</h1>
      <div style="display:grid;gap:10px">${[92, 88, 95, 70, 84, 90, 60].map((x) => `<div style="height:12px;width:${x}%;background:#e3e1db;border-radius:6px"></div>`).join('')}<div style="height:180px;background:#ecebe6;border-radius:8px;margin:10px 0"></div>${[85, 91, 66].map((x) => `<div style="height:12px;width:${x}%;background:#e3e1db;border-radius:6px"></div>`).join('')}</div></div>`;
  }
}
function paintVideo() {
  const vp = $('#vp'); if (!vp) return;
  vp.style.width = (S.video.t / S.video.len) * 100 + '%';
  $('#vt').textContent = fmt(S.video.t);
  $('#vplay').textContent = S.vidPaused ? '▶' : '❚❚';
  const sg = $('#vseg');
  if (S.video.seg) { sg.classList.remove('hidden'); sg.style.left = (S.video.seg[0] / S.video.len) * 100 + '%'; sg.style.width = ((S.video.seg[1] - S.video.seg[0]) / S.video.len) * 100 + '%'; sg.title = 'Used for your recipe'; } else sg.classList.add('hidden');
}
setInterval(() => { if (!S.vidPaused && S.video.t < S.video.len) { S.video.t++; paintVideo(); } }, 1000);

/* ---------------- notes ---------------- */
function renderNotes(w) {
  w.setTitle('Notes · Recipes');
  w.body.innerHTML = `<div class="notes"><div class="nlist"><div class="nli on">Recipes<div class="d">${S.recipe ? '15' : '14'} recipes · edited ${S.recipe ? 'just now' : 'Sunday'}</div></div><div class="nli">Ideas<div class="d">Yesterday</div></div><div class="nli">Q4 thoughts<div class="d">Friday</div></div><div class="nli">Trip to Lisbon<div class="d">November</div></div></div>
    <div class="ned"><h1>Recipes</h1><div style="font:12px var(--sans);color:#8a8a92">Notes · select any text and press ✦ Ask</div>
      ${S.recipe ? `<div class="fresh"><div style="font:600 16px var(--sans);margin-bottom:6px">Fresh pasta <span style="font:12px var(--sans);color:#6c6ef5">· added by Halden just now</span></div><ul><li>400 g type 00 flour</li><li>4 eggs, room temperature</li><li>Knead 10 min, rest 30 min under a bowl</li><li>Roll to setting 6, cut while dry</li></ul><span class="srcl" data-src>▶ From "Pasta from scratch", 03:12 to 07:40</span></div>` : ''}
      <h3>Weeknight dal</h3><ul><li>250 g red lentils</li><li>1 onion, 3 garlic cloves, thumb of ginger</li><li>Cook 20 min, temper with cumin and chilli</li></ul>
      <h3>Lemon cake</h3><p>Sara's version: less sugar, more zest. Bake 40 minutes at 175°C.</p></div></div>`;
  const src = $('[data-src]', w.body);
  if (src) src.onclick = () => { S.video.t = 192; openApp('browser', { page: 'video' }); paintVideo(); };
  const ed = $('.ned', w.body);
  ed.addEventListener('mouseup', (e) => {
    $$('.selpop').forEach((x) => x.remove());
    const sel = window.getSelection().toString().trim(); if (!sel) return;
    const r = w.body.getBoundingClientRect();
    const pop = el(`<div class="selpop" style="left:${e.clientX - r.left - 60}px;top:${e.clientY - r.top - 50}px"><button class="a">✦ Ask</button><button>Copy</button><button>Highlight</button></div>`);
    $('.a', pop).onclick = () => { pop.remove(); if (!$('.askpane', w.body)) toggleAsk(w); };
    w.body.appendChild(pop);
  });
}

/* ---------------- music (skeleton) ---------------- */
function renderMusic(w) {
  w.setTitle('Music');
  w.body.innerHTML = `<div class="music"><div class="msb"><b style="color:#1ed760">Music</b>${['Home', 'Search', 'Library'].map((x) => `<div class="side-i">${x}</div>`).join('')}<div class="sk" style="height:10px;width:80%;margin-top:14px"></div><div class="sk" style="height:10px;width:60%"></div><div class="sk" style="height:10px;width:70%"></div></div>
    <div class="mmain"><div class="mhero"><div class="mart"></div><div><div class="eyebrow">Album</div><div style="font-size:30px;font-weight:700;letter-spacing:-0.5px">Field Recordings</div><div class="muted">Lowlight · 2025 · 9 songs</div>
      <div class="row" style="margin-top:12px"><button class="btn primary" id="mplay" style="background:#1ed760">${S.playing ? 'Pause' : 'Play'}</button><span class="faint" style="font-size:12.5px">Placeholder app. Only the play button works.</span></div></div></div>
      ${[1, 2, 3, 4, 5, 6].map((i) => `<div class="mrow"><span class="faint">${i}</span><div class="sk" style="height:11px;width:${40 + ((i * 13) % 40)}%"></div><span class="faint" style="font-size:12px">${3 + (i % 3)}:${10 + i * 7}</span></div>`).join('')}</div></div>`;
  $('#mplay', w.body).onclick = () => { S.playing = !S.playing; renderTop(); refresh('music'); };
}

/* ---------------- files ---------------- */
function renderFiles(w, o) {
  const q = o.q || '';
  w.setTitle('Files');
  const cards = [['Pricing proposal 2027, v2', 'From Anna Berg · 14 Oct · 2 comments by you', '#f3f2ee'], ['Q4 supplier review', 'Made by Halden · draft 3', '#f3f2ee'], ['Supplier invoices 2026', 'Table · 48 rows', '#e3f3ea'], ['Pasta from scratch', 'Video you watched · yesterday', '#3b2a1d'], ['Lisbon booking', 'Email attachment · PDF', '#f3f2ee'], ['Board deck Q3', 'Slides · 6', '#ecebfb']];
  w.body.innerHTML = `<div class="skel"><div class="sside">${['Recent', 'People', 'Projects', 'Made by Halden', 'Shared with me', 'As folders'].map((x, i) => `<div class="side-i ${i === 0 ? 'on' : ''}">${x}</div>`).join('')}<div class="faint" style="font-size:11.5px;margin-top:auto">Folders are one view of your things, not where they live.</div></div>
    <div class="smain"><div class="askin" style="height:42px"><span class="faint">⌕</span><input id="fq" placeholder="Describe what you are looking for" value="${q}"><button>↑</button></div>
      <div id="fans"></div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px">${cards.map(([t, d, c]) => `<div style="border:1px solid var(--line);border-radius:12px;overflow:hidden;background:rgba(255,255,255,0.03)"><div style="height:90px;background:${c};opacity:0.9"></div><div style="padding:10px 12px"><div style="font-weight:600;font-size:13px">${t}</div><div class="faint" style="font-size:12px">${d}</div></div></div>`).join('')}</div></div></div>`;
  const ans = () => { const v = $('#fq', w.body).value.toLowerCase(); $('#fans', w.body).innerHTML = v.includes('anna') || v.includes('pricing') ? `<div class="wy" style="font-size:13.5px"><div class="h">✦ Answer</div>Anna Berg sent <b>Pricing proposal 2027, v2</b> on 14 October. You commented twice. A newer v3 from 2 November is unopened.</div>` : ''; };
  $('#fq', w.body).onkeydown = (e) => { if (e.key === 'Enter') ans(); }; $('.askin button', w.body).onclick = ans; ans();
}

/* ---------------- mail (skeleton) ---------------- */
function renderMail(w) {
  w.setTitle('Mail');
  w.body.innerHTML = `<div class="skel"><div class="sside">${['Inbox 4', 'Drafts by Halden 12', 'Sent', 'Archive'].map((x, i) => `<div class="side-i ${i === 0 ? 'on' : ''}">${x.replace(/ (\d+)$/, '')}<span class="faint">${(x.match(/\d+$/) || [''])[0]}</span></div>`).join('')}</div>
    <div class="smain"><div class="wy" style="border-color:rgba(240,176,79,0.4)"><div class="h"><span class="dot need"></span>12 renewal offers drafted by the Renewal offers job</div>Nothing is sent until you approve.<div class="row" style="margin-top:8px"><button class="btn primary" style="height:28px" id="toapp">Review and send</button></div></div>
      ${['Anna Berg · Re: pricing proposal v3', 'Petra Hartmann · Delivery dates for January', 'Lisbon Hotels · Your booking', 'Jonas Weber · Price confirmation'].map((x) => `<div style="padding:12px 4px;border-bottom:1px solid var(--line)"><div style="font-weight:600;font-size:13.5px">${x}</div><div class="sk" style="height:10px;width:70%;margin-top:8px"></div></div>`).join('')}</div></div>`;
  $('#toapp', w.body).onclick = () => openApp('approve');
}

/* ---------------- terminal ---------------- */
function renderTerm(w) {
  w.setTitle('Terminal');
  const jobs = S.jobs.map((j) => `  ${j.id.padEnd(8)} ${j.state.padEnd(6)} ${j.title}`).join('\n');
  w.body.innerHTML = `<pre class="term">${S.user.id}@halden ~ $ halden jobs
${jobs}

${S.user.id}@halden ~ $ halden why notes/recipes
  ${S.recipe ? `changed ${S.history.slice(-1)[0].t} by Ask (Browser)\n  source  clipstream.example/watch/pasta-from-scratch, captions 03:12 to 07:40\n  undo    halden rewind --before ${S.history.slice(-1)[0].t} notes/recipes` : 'no changes today'}

${S.user.id}@halden ~ $ halden scope q4
  read    mail: 9 suppliers, since March · erp: shipments Q4
  write   draft deck, Q4 report (snapshot first)
  send    nothing · network: none

${S.user.id}@halden ~ $ <span style="background:#c9c9d2"> </span></pre>`;
}

/* ---------------- settings ---------------- */
function renderSettings(w) {
  w.setTitle('Settings · AI and privacy');
  const rows = [
    ['What Halden can see on screen', 'Only the window where you press ✦ Ask', ['Only when I ask', 'Never']],
    ['Microphone', 'Halden never listens in the background', ['Never', 'Ask each time']],
    ['Where the AI runs', 'Private things stay on this computer', ['This device first', 'Cloud allowed']],
    ['Anything that leaves this computer', 'Sending, paying, posting, deleting', ['Always ask me', 'Ask once per job']],
    ['Memory', 'What Halden remembers about your things', ['30 days', '1 year', 'Off']],
    ['Snapshots', 'Taken before every change, for every app', ['30 days', '90 days']],
  ];
  w.body.innerHTML = `<div class="set"><div class="sside">${['General', 'Display', 'Sound', 'Network', 'Users', 'AI and privacy', 'Apps', 'Updates'].map((x) => `<div class="side-i ${x === 'AI and privacy' ? 'on' : ''}">${x}</div>`).join('')}</div>
    <div class="setmain"><div style="font-size:20px;font-weight:600;margin-bottom:4px">AI and privacy</div><div class="muted" style="margin-bottom:10px">One place for what Halden may see, keep and do.</div>
      ${rows.map(([t, d, opts]) => `<div class="setrow"><div class="tx"><div>${t}</div><div>${d}</div></div><div class="seg">${opts.map((x, i) => `<span class="${i === 0 ? 'on' : ''}">${x}</span>`).join('')}</div></div>`).join('')}
      <div class="eyebrow" style="margin:22px 0 8px">Per app</div>
      ${[['Browser', 'Page text and captions, when you press Ask'], ['Mail', 'Read and draft. Sending always asks.'], ['Music', 'Track names only'], ['Terminal', 'Nothing']].map(([a, d]) => `<div class="setrow"><div class="tx"><div>${a}</div><div>${d}</div></div><button class="btn" style="height:28px">Change</button></div>`).join('')}</div></div>`;
  $$('.seg', w.body).forEach((s) => $$('span', s).forEach((x) => x.onclick = () => { $$('span', s).forEach((y) => y.classList.remove('on')); x.classList.add('on'); }));
}

/* ---------------- launcher ---------------- */
function openLauncher() {
  if ($('#launcher')) return;
  const L = el(`<div id="launcher"><div class="lbox"><div class="lin"><span style="color:var(--acc)">✦</span><input id="lq" placeholder="Ask, open an app, or hand over a job"><span class="faint" style="font-size:12px">Esc</span></div><div class="lres" id="lres"></div>
    <div class="lfootbar"><span>↵ do it</span><span>Ctrl ↵ start as a job</span><span>Things that take longer than a few seconds become Jobs</span></div></div></div>`);
  $('#desk').appendChild(L);
  const q = $('#lq'); q.focus();
  const close = () => L.remove();
  L.onclick = (e) => { if (e.target === L) close(); };
  q.onkeydown = (e) => { if (e.key === 'Escape') close(); if (e.key === 'Enter') { const f = $('.lr', L); f && f.click(); } };
  const paint = () => {
    const v = q.value.trim(); const lv = v.toLowerCase();
    const apps = Object.entries(APPS).filter(([k, a]) => !a.hidden && (!v || a.name.toLowerCase().includes(lv)));
    const items = [];
    if (v) {
      items.push(['acts', `Start a job: "${v}"`, 'J', 'linear-gradient(135deg,#8c8dff,#4b4dc8)', 'plan first', () => { close(); openApp('plan', { goal: v }); }]);
      items.push(['acts', `Ask: "${v}"`, '✦', 'linear-gradient(135deg,#b9baff,#6b6df0)', 'answer here', () => { close(); toast({ h: '✦ ' + v, b: 'Mock answer. Quick questions are answered right here; longer work becomes a Job you can watch.' }); }]);
    } else {
      items.push(['Suggested', 'Prepare the board update for Thursday', 'J', 'linear-gradient(135deg,#8c8dff,#4b4dc8)', 'new job', () => { close(); openApp('plan', { goal: 'Prepare the board update for Thursday from the Q4 sales sheet' }); }]);
      items.push(['Suggested', 'Find the pricing proposal Anna sent', 'F', APPS.files.c, 'files', () => { close(); openApp('files', { q: 'the pricing proposal Anna sent in October' }); }]);
      items.push(['Suggested', 'Review Q4 supplier review (2 need you)', 'R', 'linear-gradient(135deg,#f0b04f,#c27a1f)', 'review', () => { close(); openJob('q4'); }]);
    }
    apps.forEach(([k, a]) => items.push(['Apps', a.name, a.g, a.c, 'open', () => { close(); openApp(k); }]));
    let sec = ''; const R = $('#lres'); R.innerHTML = '';
    items.forEach(([s, t, g, c, k, fn], i) => {
      if (s !== sec && s !== 'acts') { R.appendChild(el(`<div class="lsec eyebrow">${s}</div>`)); } sec = s;
      const r = el(`<div class="lr ${i === 0 ? 'on' : ''}"><span class="ic" style="background:${c}">${g}</span><span>${t}</span><span class="k">${k}</span></div>`);
      r.onclick = fn; R.appendChild(r);
    });
  };
  q.oninput = paint; paint();
}
addEventListener('keydown', (e) => {
  if (!$('#desk') || $('#desk').classList.contains('hidden')) return;
  if (e.ctrlKey && e.code === 'Space') { e.preventDefault(); openLauncher(); }
  if (e.key === 'Escape') { $('#rewind') && $('#rewind').remove(); }
});

/* ---------------- jobs ---------------- */
function togglePanel() { $('#panel').classList.toggle('off'); renderPanel(); }
function renderPanel() {
  const P = $('#panel'); if (!P) return;
  const grp = (title, filter) => { const js = S.jobs.filter(filter); return js.length ? `<div class="eyebrow" style="padding:10px 4px 6px">${title}</div>` + js.map((j) => `<div class="job" data-j="${j.id}"><div class="h"><span class="dot ${j.state === 'run' ? 'run' : j.state === 'done' ? 'ok' : 'need'}"></span>${j.title}</div><div class="s">${j.note}</div>${j.state === 'run' ? `<div class="prog"><b style="width:${j.p}%"></b></div>` : ''}</div>`).join('') : ''; };
  P.innerHTML = `<div class="ph"><b style="font-size:15px">Jobs</b><span class="faint" style="font-size:12.5px">work you handed over</span><span style="flex:1"></span><button class="btn" style="height:28px" id="nj">+ New</button></div>
    <div class="pbody">${grp('Needs you', (j) => j.state === 'need' || j.state === 'ready')}${grp('Running', (j) => j.state === 'run')}${grp('Done today', (j) => j.state === 'done')}</div>`;
  $$('[data-j]', P).forEach((x) => x.onclick = () => openJob(x.dataset.j));
  $('#nj', P).onclick = () => { P.classList.add('off'); openLauncher(); };
  $('#toasts').classList.toggle('shift', !P.classList.contains('off'));
  renderTop(); renderGlance();
}
function openJob(id) {
  const j = S.jobs.find((x) => x.id === id); if (!j) return;
  $('#panel').classList.add('off');
  if (j.state === 'ready') openApp('review', { job: id });
  else if (j.state === 'need') openApp('approve');
  else { $('#panel').classList.remove('off'); toast({ h: j.title, b: j.note + '. In the full OS this opens the live run view.' }); }
}
function renderPlan(w, o) {
  const goal = o.goal || 'New job';
  const board = /board/i.test(goal);
  const steps = board ? ['Read the Q4 sales sheet and the Q3 deck', 'Compare every figure, list moves over 10%', 'Rebuild the 6 slides, same layout', 'Flag each big move with a reason', 'Check every figure traces to a cell'] : ['Work out what is needed', 'Gather what it needs from your things', 'Make a draft', 'Check the draft against your goal'];
  w.setTitle('New job');
  w.body.innerHTML = `<div class="plan" style="flex:1;overflow:auto"><div class="row"><span class="eyebrow">New job</span><span class="chip">Plan drafted in 1.4 s</span></div>
    <div class="goal">${goal}</div>${steps.map((s, i) => `<div class="pst"><span class="nn">${i + 1}</span>${s}<span class="chip">${i < 2 ? 'read' : i === steps.length - 1 ? 'check' : 'draft'}</span></div>`).join('')}
    <div style="display:grid;grid-template-columns:90px 1fr;gap:8px;margin-top:14px;font-size:13px;align-items:center"><span class="faint">Can read</span><div class="row" style="gap:6px">${board ? '<span class="chip">Q4 sales sheet</span><span class="chip">Q3 board deck</span>' : '<span class="chip">Files you pick</span>'}</div>
      <span class="faint">Can write</span><div><span class="chip">A new draft</span></div><span class="faint">Can send</span><div class="row" style="gap:6px"><span class="chip">Nothing</span><span class="chip">No internet</span></div></div>
    <div class="row" style="margin-top:18px"><span class="faint" style="font-size:12.5px;flex:1">Nothing changes until you review it.</span><button class="btn">Edit steps</button><button class="btn primary" id="start">Start ↵</button></div></div>`;
  $('#start', w.body).onclick = () => { closeWin('plan'); startJob(board ? 'Board update' : goal.slice(0, 40)); };
}
function startJob(title) {
  const j = { id: 'j' + Date.now(), title, state: 'run', note: 'Step 1 of 5', p: 5 };
  S.jobs.unshift(j); $('#panel').classList.remove('off'); renderPanel();
  toast({ h: 'Job started', dot: 'run', b: `${title}. Keep working, it runs in the background.` });
  let k = 1;
  const iv = setInterval(() => {
    k++; j.p = Math.min(100, k * 20); j.note = k <= 5 ? `Step ${k} of 5` : 'Ready to review';
    if (k > 5) { clearInterval(iv); j.state = 'ready'; j.note = '9 checked changes, 1 needs you'; toast({ h: `${title} is ready`, dot: 'need', b: '9 changes passed their checks. 1 needs your call.', a: [['Review', () => openApp('review', { job: j.id })]], ms: 12000 }); }
    renderPanel();
  }, 1600);
}
function renderReview(w, o) {
  const j = S.jobs.find((x) => x.id === o.job) || S.jobs[0];
  w.setTitle('Review · ' + j.title);
  w.body.innerHTML = `<div class="rv"><div class="rvh"><b>Changes from ${j.title}</b><span class="chip green">10 checked</span><span class="chip amber">1 needs you</span><span class="chip red">1 failed a check</span><span style="flex:1"></span><button class="btn">One by one</button><button class="btn primary" id="apply">Apply 10 checked changes</button></div>
    <div class="rvb"><div class="rvdoc"><h2>Summary</h2><p>Seven of nine suppliers delivered within agreed terms. Nordwerk and Baltic Freight account for <span class="del">64%</span> <span class="ins">71%</span><span class="n">1</span> of late days this quarter. <span class="ins">Nordwerk also invoiced two shipments above the approved price.</span><span class="n" style="background:#e0a03a">2</span></p>
      <h2 style="margin-top:18px">Recommendation</h2><p><span class="ins">Hold the Nordwerk renewal until the price difference is explained.</span><span class="n">3</span> Move express freight for line 3 to Mareo. Mareo spend: <span class="ins">221,300</span><span class="n r">4</span></p></div>
      <div class="rvwhy"><div class="wy"><div class="h"><span class="n">1</span>71% of late days<span style="flex:1"></span><span class="chip green">✓</span></div><span class="faint">Source: ERP shipments, 412 rows</span></div>
        <div class="wy" style="border-color:rgba(240,176,79,0.45)"><div class="h"><span class="n" style="background:#e0a03a">2</span>New sentence on prices</div>Finance has not confirmed the prices. Keep it?<div class="row" style="margin-top:6px"><button class="btn" style="height:26px">Keep</button><button class="btn" style="height:26px">Remove</button></div></div>
        <div class="wy"><div class="h"><span class="n">3</span>Recommendation<span style="flex:1"></span><span class="chip green">✓</span></div><span class="faint">Based on changes 1 and 2</span></div>
        <div class="wy bad"><div class="h"><span class="n r">4</span>Mareo spend<span style="flex:1"></span><span class="chip red">✕</span></div>Does not match the ledger (219,840). Left out of Apply.</div></div></div></div>`;
  $('#apply', w.body).onclick = () => {
    closeWin('review'); j.state = 'done'; j.note = 'Applied ' + hhmm(); renderPanel();
    S.history.push({ t: hhmm(), label: 'Applied Q4 review changes', kind: 'a', what: 'Q4 supplier review: 10 changes' });
    toast({ h: 'Applied 10 changes', dot: 'ok', b: 'A snapshot was taken first. Use Rewind to go back.', a: [['Undo', () => { j.state = 'ready'; j.note = '10 checked changes, 2 need you'; renderPanel(); toast({ h: 'Undone', dot: 'ok' }); }]] });
  };
}
function renderApprove(w) {
  w.setTitle('Approve · Renewal offers');
  w.body.innerHTML = `<div class="rv"><div class="rvh"><span class="chip amber">Leaves the company · cannot be undone</span><b>Send 12 renewal offers</b></div>
    <div class="rvb" style="grid-template-columns:220px 1fr"><div class="rvwhy" style="border:0;border-right:1px solid var(--line)">${['Kessler Verpackung', 'Mareo Logistics', 'Teuber & Sohn', 'Alvar Components', 'Rhein Kartonagen', '+ 7 more'].map((x, i) => `<div class="side-i ${i === 0 ? 'on' : ''}">${x}</div>`).join('')}</div>
      <div style="padding:20px 24px;overflow:auto"><div class="faint" style="font-size:12.5px">To: m.kessler@kessler-verpackung.example · Attachment: Price schedule 2027.pdf</div>
        <p style="margin-top:12px;line-height:1.6">Dear Mr Kessler,<br>thank you for a reliable year. Our offer for 2027 is attached. Folding box size B moves from 0.42 to 0.44, pallet delivery from 96.00 to 99.50.</p>
        <div class="wy" style="margin-top:16px">Checks: prices match the approved list · recipient matches the signed contract · no internal figures</div>
        <div class="row" style="margin-top:18px"><span style="flex:1"></span><button class="btn">Decline</button><button class="btn">Change</button><button class="btn primary" id="send">Send 12</button></div></div></div></div>`;
  $('#send', w.body).onclick = () => {
    closeWin('approve'); const j = S.jobs.find((x) => x.id === 'renew'); j.state = 'done'; j.note = 'Sent 12 at ' + hhmm(); renderPanel();
    S.history.push({ t: hhmm(), label: '12 emails sent', kind: 'x', what: '12 renewal offers (cannot be undone)' });
    toast({ h: 'Sent 12 emails', dot: 'ok', b: 'This cannot be undone. It is in History with exactly what went out.' });
  };
}

/* ---------------- rewind ---------------- */
function openRewind() {
  if ($('#rewind')) return;
  const H = [...S.history, { t: hhmm(), label: 'Now', kind: 'now' }];
  let sel = Math.max(0, H.length - 2);
  const R = el(`<div id="rewind"><div class="rwbox"><div class="row"><b style="font-size:16px">↺ Rewind</b><span class="faint" style="font-size:12.5px">A snapshot before every change, for every app. Pick a point.</span><span style="flex:1"></span><button class="btn" id="rwx">Close</button></div>
    <div class="rwtrack"><div class="ln"></div>${H.map((h, i) => { const x = 4 + (i * 92) / Math.max(1, H.length - 1); return `<span class="rwlb" style="left:${x}%">${h.label}</span><span class="rwtk ${h.kind === 'x' ? 'x' : h.kind === 'a' ? 'a' : ''}" data-i="${i}" style="left:${x}%"></span><span class="rwtm" style="left:${x}%">${h.t}</span>`; }).join('')}</div>
    <div id="rwl"></div></div></div>`);
  $('#desk').appendChild(R);
  $('#rwx').onclick = () => R.remove();
  R.onclick = (e) => { if (e.target === R) R.remove(); };
  const paint = () => {
    $$('.rwtk', R).forEach((t) => t.classList.toggle('sel', +t.dataset.i === sel));
    const after = H.slice(sel, -1);
    $('#rwl', R).innerHTML = after.length ? `<div class="eyebrow" style="margin-top:10px">Going back to just before ${H[sel].t} would</div><div class="rwlist">${after.map((h) => `<div class="rwi">${h.kind === 'x' ? '<span style="color:var(--amber)">Stay: </span>' : '<span style="color:#cfd0ff">Undo: </span>'}${h.what}${h.kind === 'x' ? '<div class="faint" style="margin-top:3px">Already left this computer</div>' : ''}</div>`).join('')}</div>
      <div class="row" style="margin-top:12px"><span style="flex:1"></span><button class="btn">Compare with now</button><button class="btn primary" id="rwgo">Restore</button></div>` : '<div class="faint" style="margin-top:10px">Nothing to undo after this point.</div>';
    const go = $('#rwgo', R); if (go) go.onclick = () => { after.forEach((h) => h.undo && h.undo()); S.history = S.history.slice(0, sel).concat(after.filter((h) => h.kind === 'x')); R.remove(); toast({ h: 'Restored', dot: 'ok', b: `Back to just before ${H[sel].t}. The current state was snapshotted first.` }); };
  };
  $$('.rwtk', R).forEach((t) => t.onclick = () => { sel = +t.dataset.i; paint(); });
  paint();
}

setInterval(() => { const c = $('#clock'); if (c) c.textContent = hhmm(); const l = $('#lt'); if (l) l.textContent = hhmm(); }, 10000);
renderLogin();
