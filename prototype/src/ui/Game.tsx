import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

// Low-poly characters built from simple shapes. Knight pieces can leave, nomad pieces can arrive.
type Part = { obj: THREE.Object3D; at: number; slow?: boolean };
type Tint = { mat: THREE.MeshStandardMaterial; from: THREE.Color; to: THREE.Color };
type Figure = { root: THREE.Group; knight: Part[]; nomad: Part[]; tints: Tint[] };

const C = {
  skin: '#c99a7a', steel: '#8d96a6', dark: '#3a3f4b', blue: '#33508f', red: '#a8323a', wood: '#7a5634',
  sand: '#d8b98a', ochre: '#b98a4e', rust: '#9c5a3c', cream: '#ecdcbc', leather: '#6b4a31', gold: '#c9a54a',
};
const mat = (c: string, metal = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: metal ? 0.38 : 0.82, metalness: metal, flatShading: true });

function build(variant: 0 | 1 | 2): Figure {
  const root = new THREE.Group();
  const knight: Part[] = [];
  const nomad: Part[] = [];
  const tints: Tint[] = [];
  const wide = variant === 1 ? 1.18 : variant === 2 ? 0.9 : 1;
  const add = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z = 0, parent: THREE.Object3D = root) => {
    const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; parent.add(o); return o;
  };
  const tint = (from: string, to: string, metal = 0) => { const m = mat(from, metal); tints.push({ mat: m, from: new THREE.Color(from), to: new THREE.Color(to) }); return m; };
  const skin = mat(C.skin);
  const trousers = tint(C.dark, C.cream);
  const boots = tint('#2c2f36', C.leather);
  const under = tint('#4b5a78', C.ochre);
  const tabardM = tint(variant === 2 ? '#2f6b52' : C.blue, C.sand);

  [-1, 1].forEach((s) => {
    add(new THREE.CylinderGeometry(0.11 * wide, 0.085, 0.8, 6), trousers, s * 0.13 * wide, 0.46);
    add(new THREE.BoxGeometry(0.17, 0.13, 0.28), boots, s * 0.13 * wide, 0.07, 0.04);
    const arm = add(new THREE.CylinderGeometry(0.08 * wide, 0.065, 0.64, 6), under, s * 0.38 * wide, 1.22);
    arm.rotation.z = s * 0.12;
    add(new THREE.IcosahedronGeometry(0.075, 0), skin, s * 0.42 * wide, 0.86);
  });
  add(new THREE.CylinderGeometry(0.26 * wide, 0.24 * wide, 0.24, 7), trousers, 0, 0.9);
  add(new THREE.CylinderGeometry(0.29 * wide, 0.24 * wide, 0.62, 7), under, 0, 1.3);
  add(new THREE.CylinderGeometry(0.08, 0.09, 0.14, 6), skin, 0, 1.66);
  add(new THREE.IcosahedronGeometry(0.17, 1), skin, 0, 1.84);

  const k = (o: THREE.Object3D, at: number) => knight.push({ obj: o, at });
  const steel = mat(C.steel, 0.65);
  // knight
  const helm = new THREE.Group(); helm.position.set(0, 1.86, 0); root.add(helm);
  add(new THREE.CylinderGeometry(0.205, 0.2, 0.28, 8), steel, 0, 0, 0, helm);
  add(new THREE.ConeGeometry(0.21, 0.16, 8), steel, 0, 0.22, 0, helm);
  add(new THREE.BoxGeometry(0.26, 0.025, 0.05), mat('#111'), 0, 0.02, 0.19, helm);
  k(helm, 1.1);
  if (variant !== 1) k(add(new THREE.ConeGeometry(0.05, 0.34, 5), mat(C.red), 0, 2.2, -0.03), 0.8);
  [-1, 1].forEach((s) => k(add(new THREE.SphereGeometry(0.17 * wide, 7, 4, 0, Math.PI * 2, 0, Math.PI / 2), steel, s * 0.36 * wide, 1.5), 1.7 + s * 0.08));
  k(add(new THREE.CylinderGeometry(0.315 * wide, 0.265 * wide, 0.5, 7), steel, 0, 1.36), 2.3);
  const tabard = add(new THREE.BoxGeometry(0.34 * wide, 0.56, 0.03), tabardM, 0, 1.0, 0.25);
  k(tabard, 2.6);
  if (variant === 0) {
    const shield = add(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 6), mat(C.blue), -0.56, 1.1, 0.06);
    shield.rotation.set(Math.PI / 2, 0, Math.PI / 2); shield.rotation.z = Math.PI / 2; shield.rotation.y = 0.2;
    add(new THREE.CylinderGeometry(0.1, 0.1, 0.06, 6), mat(C.gold, 0.6), 0, 0.01, 0, shield);
    k(shield, 1.4);
    const sword = new THREE.Group(); sword.position.set(0.43, 0.86, 0.06); root.add(sword);
    add(new THREE.BoxGeometry(0.05, 0.86, 0.016), mat('#c9d0db', 0.8), 0, 0.42, 0, sword);
    add(new THREE.BoxGeometry(0.22, 0.04, 0.05), mat(C.gold, 0.6), 0, 0, 0, sword);
    k(sword, 2.0);
  } else if (variant === 1) {
    const ham = new THREE.Group(); ham.position.set(0.5, 0.86, 0.04); root.add(ham);
    add(new THREE.CylinderGeometry(0.025, 0.025, 0.8, 5), mat(C.wood), 0, 0.2, 0, ham);
    add(new THREE.BoxGeometry(0.26, 0.15, 0.15), steel, 0, 0.6, 0, ham);
    k(ham, 2.0);
  } else {
    const bow = add(new THREE.TorusGeometry(0.42, 0.018, 4, 12, Math.PI), mat(C.wood), -0.5, 1.15, 0.05);
    bow.rotation.z = Math.PI / 2;
    k(bow, 2.0);
  }

  // nomad
  const n = (o: THREE.Object3D, at: number, slow = false) => { o.scale.setScalar(0.0001); nomad.push({ obj: o, at, slow }); };
  const sand = mat(C.sand); const cream = mat(C.cream); const rust = mat(C.rust); const ochre = mat(C.ochre);
  const cloakGeo = new THREE.CylinderGeometry(0.33 * wide, 0.62 * wide, 1.42, 10, 1, true, Math.PI * 0.18, Math.PI * 1.64);
  cloakGeo.translate(0, -0.71, 0);
  const cloakM = new THREE.MeshStandardMaterial({ color: C.ochre, roughness: 0.9, flatShading: true, side: THREE.DoubleSide });
  const cloak = add(cloakGeo, cloakM, 0, 1.6, -0.02);
  n(cloak, 3.0, true);
  n(add(new THREE.SphereGeometry(0.235, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.6), sand, 0, 1.86, -0.03), 2.6);
  n(add(new THREE.CylinderGeometry(0.18, 0.185, 0.1, 9), cream, 0, 1.76, 0.01), 2.85);
  const scarf = add(new THREE.TorusGeometry(0.16, 0.06, 5, 10), rust, 0, 1.63, 0); scarf.rotation.x = Math.PI / 2;
  n(scarf, 3.15);
  const tail = add(new THREE.BoxGeometry(0.1, 0.46, 0.03), rust, -0.12, 1.36, 0.24); tail.rotation.z = 0.18;
  n(tail, 3.35);
  const sash = add(new THREE.CylinderGeometry(0.27 * wide, 0.27 * wide, 0.08, 7), cream, 0, 1.02, 0);
  n(sash, 3.5);
  const staff = add(new THREE.CylinderGeometry(0.022, 0.026, 1.95, 5), mat(C.wood), 0.44 * wide, 0.98, 0.07);
  staff.rotation.z = -0.04;
  n(staff, 3.9);
  n(add(new THREE.BoxGeometry(0.2, 0.18, 0.08), ochre, -0.3 * wide, 0.86, 0.14), 4.1);
  return { root, knight, nomad, tints };
}

const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3));
const back = (x: number) => { if (x <= 0) return 0.0001; if (x >= 1) return 1; const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };

// Where the figure is at time tau: knight pieces leave, nomad pieces arrive, colours drift to sand.
function pose(f: Figure, tau: number) {
  f.knight.forEach((p) => { const k = 1 - ease((tau - p.at) / 0.45); p.obj.scale.setScalar(Math.max(k, 0.0001)); p.obj.visible = k > 0.001; });
  f.nomad.forEach((p) => {
    const k = p.slow ? Math.max(0.0001, ease((tau - p.at) / 1.1)) : back((tau - p.at) / 0.6);
    p.obj.scale.setScalar(k);
    p.obj.visible = tau > p.at;
  });
  const c = ease((tau - 3.6) / 1.8);
  f.tints.forEach((t) => t.mat.color.copy(t.from).lerp(t.to, c));
}

function stage(canvas: HTMLCanvasElement, bg: number) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, preserveDrawingBuffer: true });
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  r.setSize(1120, 680, false);
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(bg);
  scene.add(new THREE.HemisphereLight(0xdfe6ff, 0x3a3028, 2.2));
  const key = new THREE.DirectionalLight(0xfff1dc, 3.0);
  key.position.set(2.5, 4, 3); key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -3; key.shadow.camera.right = 3; key.shadow.camera.top = 3; key.shadow.camera.bottom = -1;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x9fb0ff, 1.2); rim.position.set(-3, 2.5, -3); scene.add(rim);
  return { r, scene, key, rim };
}

/* ---------- Turntables: the three characters as they were finished overnight ---------- */
export function Turntables({ shown }: { shown: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const live = useRef(shown);
  live.current = shown;
  useEffect(() => {
    const { r, scene } = stage(ref.current!, 0x1c1d23);
    scene.fog = new THREE.Fog(0x1c1d23, 10, 18);
    const cam = new THREE.PerspectiveCamera(30, 1120 / 680, 0.1, 50);
    cam.position.set(0, 1.9, 8.2); cam.lookAt(0, 1.05, 0);
    const figs = ([0, 1, 2] as const).map((v, i) => {
      const f = build(v);
      f.root.position.x = (i - 1) * 2.15;
      scene.add(f.root);
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.76, 0.06, 32), new THREE.MeshStandardMaterial({ color: 0x26272e, roughness: 0.6 }));
      disc.position.set(f.root.position.x, -0.03, 0); disc.receiveShadow = true; scene.add(disc);
      return f;
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.35 }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -0.06; floor.receiveShadow = true; scene.add(floor);
    let raf = 0; let a = 0.4; let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (live.current) a += dt * 0.5;
      figs.forEach((f, i) => { f.root.rotation.y = a + i * 0.9; });
      if (live.current || a === 0.4) r.render(scene, cam);
      raf = requestAnimationFrame(frame);
    };
    r.render(scene, cam);
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); r.dispose(); };
  }, []);
  return (
    <div className="gm-turn">
      <canvas ref={ref} width={1120} height={680} />
      <div className="gm-names"><span>Wanderer</span><span>Smith</span><span>Scout</span></div>
    </div>
  );
}

/* ---------- The Blender viewport where the wanderer changes live ---------- */
const RENDER_AT = 5.8;
const RENDER_END = 10.2;
const REFS = ['ref-dunes', 'ref-scarves', 'ref-cloth'];

export function Viewport({ shown, final = false }: { shown: boolean; final?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const noise = useRef<HTMLCanvasElement>(null);
  const live = useRef(shown);
  live.current = shown;
  const [sample, setSample] = useState(final ? 256 : 0);
  const [phase, setPhase] = useState<'solid' | 'render' | 'done'>(final ? 'done' : 'solid');

  useEffect(() => {
    const { r, scene, key, rim } = stage(ref.current!, 0x303030);
    const cam = new THREE.PerspectiveCamera(32, 1120 / 680, 0.1, 80);
    cam.position.set(3.2, 2.4, 5.6); cam.lookAt(0, 1.0, 0);
    const grid = new THREE.GridHelper(24, 48, 0x4a4a4a, 0x3a3a3a); scene.add(grid);
    const axes: THREE.Object3D[] = [];
    const ax = (c: number, a: THREE.Vector3) => { const g = new THREE.BufferGeometry().setFromPoints([a.clone().multiplyScalar(-12), a.clone().multiplyScalar(12)]); const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: c })); axes.push(l); scene.add(l); };
    ax(0x9a3c46, new THREE.Vector3(1, 0.001, 0)); ax(0x6a8a2c, new THREE.Vector3(0, 0.001, 1));
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.0 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    const f = build(0); scene.add(f.root);
    const nctx = noise.current!.getContext('2d')!;
    const img = nctx.createImageData(noise.current!.width, noise.current!.height);
    let t0 = final ? -100 : -1;
    let raf = 0;
    let lastSample = -1;
    let lastPr = 1;
    const frame = (now: number) => {
      if (t0 < 0 && live.current) t0 = now;
      const tau = final ? 99 : t0 < 0 ? 0 : (now - t0) / 1000;
      pose(f, tau);
      f.root.rotation.y = 0.25 + Math.min(tau, RENDER_AT) * 0.11;
      const p = Math.min(1, Math.max(0, (tau - RENDER_AT) / (RENDER_END - RENDER_AT)));
      const rendering = tau >= RENDER_AT;
      // solid viewport shading first, then a lit render that settles from noise to sharp
      key.intensity = rendering ? 3.0 : 1.6;
      rim.intensity = rendering ? 1.6 : 0.6;
      (floor.material as THREE.ShadowMaterial).opacity = rendering ? 0.45 * ease(p * 2) : 0;
      grid.visible = !rendering;
      axes.forEach((a) => { a.visible = !rendering; });
      scene.background = new THREE.Color(rendering ? 0x221f1c : 0x303030);
      const pr = rendering ? Math.round((0.16 + 0.84 * ease(p)) * 10) / 10 : 1;
      if (pr !== lastPr) { lastPr = pr; r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5) * pr); r.setSize(1120, 680, false); }
      r.render(scene, cam);
      const amt = rendering ? Math.pow(1 - p, 1.6) : 0;
      if (amt > 0.002) {
        const d = img.data;
        for (let i = 0; i < d.length; i += 4) { const v = Math.random() * 255; d[i] = v; d[i + 1] = v * 0.96; d[i + 2] = v * 0.9; d[i + 3] = Math.random() < 0.6 ? 255 * amt : 0; }
        nctx.putImageData(img, 0, 0);
      } else nctx.clearRect(0, 0, img.width, img.height);
      const s = rendering ? Math.round(1 + 255 * p * p) : 0;
      if (s !== lastSample) { lastSample = s; setSample(s); setPhase(!rendering ? 'solid' : p >= 1 ? 'done' : 'render'); }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); r.dispose(); };
  }, [final]);

  return (
    <div className={`gm-vp ph-${phase}`}>
      <canvas ref={ref} width={1120} height={680} />
      <canvas ref={noise} className="gm-noise" width={560} height={340} />
      <svg className="gm-gizmo" viewBox="0 0 64 64">
        <line x1="32" y1="32" x2="54" y2="38" stroke="#e0505f" strokeWidth="2" /><line x1="32" y1="32" x2="14" y2="42" stroke="#86b43a" strokeWidth="2" /><line x1="32" y1="32" x2="32" y2="9" stroke="#4f8fe8" strokeWidth="2" />
        <circle cx="54" cy="38" r="6" fill="#e0505f" /><circle cx="14" cy="42" r="6" fill="#86b43a" /><circle cx="32" cy="9" r="6" fill="#4f8fe8" />
        <text x="54" y="40.5" fontSize="7" textAnchor="middle" fill="#1b1b1b" fontWeight="700">X</text><text x="14" y="44.5" fontSize="7" textAnchor="middle" fill="#1b1b1b" fontWeight="700">Y</text><text x="32" y="11.5" fontSize="7" textAnchor="middle" fill="#1b1b1b" fontWeight="700">Z</text>
      </svg>
      <div className="gm-refs">{REFS.map((r) => <img key={r} src={`assets/${r}.jpg`} alt="" />)}</div>
      {phase !== 'solid' && <div className="gm-sample"><i style={{ width: `${(sample / 256) * 100}%` }} /></div>}
    </div>
  );
}
