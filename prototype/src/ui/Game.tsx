import { useEffect, useRef, useState } from 'react';
import { pub } from '../base';
import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';

// Characters are Quaternius models (CC0, see ASSETS.md). The cloak and scarf are built here from curves.
const W = 1120;
const H = 680;
const PR = () => Math.min(window.devicePixelRatio || 1, 1.5);

const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);
const cache = new Map<string, Promise<GLTF>>();
const load = (n: string) => {
  let p = cache.get(n);
  if (!p) { p = loader.loadAsync(pub(`models/${n}.glb`)); cache.set(n, p); }
  return p;
};
['wanderer', 'smith', 'scout', 'armor', 'shield'].forEach(load);

type Cast = { file: string; hide: (m: THREE.Mesh) => boolean; tint?: Record<string, string>; gear?: boolean };
const CAST: Cast[] = [
  { file: 'wanderer', hide: (m) => /Backpack/.test(m.name), gear: true },
  { file: 'smith', hide: (m) => /Head/.test(m.name) && (m.material as THREE.Material).name === 'Gold', tint: { Blue: '#6a4a33' } },
  { file: 'scout', hide: () => false },
];

const bone = (root: THREE.Object3D, name: string) => {
  let b: THREE.Object3D | undefined;
  root.traverse((c) => { if (!b && (c as THREE.Bone).isBone && c.name === name) b = c; });
  return b!;
};

// Armour and shield of the knight look, fitted to the wanderer's chest and forearm bones.
function gear(fig: THREE.Object3D, armor: GLTF, shield: GLTF) {
  fig.updateMatrixWorld(true);
  const put = (src: THREE.Object3D, at: string, pos: [number, number, number], s: number, rot: [number, number, number]) => {
    const b = bone(fig, at);
    const ws = new THREE.Vector3(); b.getWorldScale(ws);
    const g = new THREE.Group(); g.scale.setScalar(1 / ws.x);
    const o = src.clone(true); o.position.set(...pos); o.scale.setScalar(s); o.rotation.set(...rot);
    o.traverse((c) => { c.castShadow = true; });
    g.add(o); b.add(g);
    return g;
  };
  return [put(armor.scene, 'Chest', [0, -0.085, 0.02], 0.44, [0, Math.PI, 0]), put(shield.scene, 'LowerArmL', [0.07, 0.12, 0], 0.2, [0, 0.6, 0])];
}

function dress(o: THREE.Object3D, c: Cast) {
  o.traverse((m) => {
    const mesh = m as THREE.Mesh;
    if (!mesh.isMesh) return;
    if (c.hide(mesh)) { mesh.visible = false; return; }
    mesh.castShadow = true;
    const mat = (mesh.material as THREE.MeshStandardMaterial).clone();
    mat.flatShading = true;
    const t = c.tint?.[mat.name];
    if (t) mat.color.set(t);
    mesh.material = mat;
  });
}

// A soft round shadow under each figure, cheaper and softer than a shadow map.
function blob() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const x = cv.getContext('2d')!;
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(0.45, 'rgba(0,0,0,0.28)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(cv);
}

function renderer(canvas: HTMLCanvasElement, alpha = false) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha, preserveDrawingBuffer: true });
  r.setPixelRatio(PR());
  r.setSize(W, H, false);
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  return r;
}

/* ---------- Turntables: the three characters as they were finished overnight ---------- */
export function Turntables({ shown }: { shown: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const live = useRef(shown);
  live.current = shown;
  useEffect(() => {
    let gone = false;
    const r = renderer(ref.current!, true);
    r.toneMappingExposure = 1.05;
    const scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(r);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.55;
    scene.add(new THREE.HemisphereLight(0xfff4e6, 0x2a2622, 0.9));
    const key = new THREE.DirectionalLight(0xffe7cc, 2.4); key.position.set(-2.5, 4, 4); scene.add(key);
    const rim = new THREE.DirectionalLight(0xb8c8ff, 2.2); rim.position.set(3, 3, -4); scene.add(rim);
    const cam = new THREE.PerspectiveCamera(28, W / H, 0.1, 50);
    cam.position.set(0, 1.4, 5.7); cam.lookAt(0, 0.9, 0);
    const shadow = blob();
    const mixers: THREE.AnimationMixer[] = [];
    const figs: THREE.Object3D[] = [];
    let dirty = true;
    Promise.all([...CAST.map((c) => load(c.file)), load('armor'), load('shield')]).then((gl) => {
      if (gone) return;
      CAST.forEach((c, i) => {
        const o = SkeletonUtils.clone(gl[i].scene);
        dress(o, c);
        if (c.gear) gear(o, gl[3], gl[4]);
        o.position.x = (i - 1) * 1.5;
        scene.add(o); figs.push(o);
        const m = new THREE.AnimationMixer(o);
        const idle = gl[i].animations.find((a) => /Idle$/.test(a.name));
        if (idle) { const a = m.clipAction(idle); a.play(); a.time = i * 0.7; }
        m.update(0);
        mixers.push(m);
        const s = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshBasicMaterial({ map: shadow, transparent: true, depthWrite: false }));
        s.rotation.x = -Math.PI / 2; s.position.set(o.position.x, 0.002, 0.04); scene.add(s);
      });
      dirty = true;
    });
    let raf = 0; let a = 0.5; let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (live.current) { a += dt * 0.32; mixers.forEach((m) => m.update(dt)); }
      figs.forEach((f, i) => { f.rotation.y = a + (i - 1) * 0.55; });
      if (live.current || dirty) { r.render(scene, cam); dirty = false; }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { gone = true; cancelAnimationFrame(raf); pm.dispose(); r.dispose(); };
  }, []);
  return (
    <div className="gm-turn">
      <canvas ref={ref} width={W} height={H} />
      <div className="gm-names"><span>Wanderer</span><span>Smith</span><span>Scout</span></div>
    </div>
  );
}

/* ---------- Geometry for the new cloth: a grid surface plus its quad edges in drawing order ---------- */
type Sheet = { geo: THREE.BufferGeometry; edges: THREE.BufferGeometry; count: number };
function sheet(f: (u: number, v: number, o: THREE.Vector3) => void, nu: number, nv: number, closed = false): Sheet {
  const cols = closed ? nu : nu + 1;
  const pos = new Float32Array(cols * (nv + 1) * 3);
  const p = new THREE.Vector3();
  for (let j = 0; j <= nv; j++) for (let i = 0; i < cols; i++) { f(i / nu, j / nv, p); p.toArray(pos, (j * cols + i) * 3); }
  const at = (i: number, j: number) => j * cols + (closed ? i % nu : i);
  const idx: number[] = [];
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = at(i, j), b = at(i + 1, j), c = at(i, j + 1), d = at(i + 1, j + 1); idx.push(a, c, b, b, c, d); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const seg: number[] = [];
  const push = (a: number) => seg.push(pos[a * 3], pos[a * 3 + 1], pos[a * 3 + 2]);
  for (let j = 0; j <= nv; j++) {
    for (let i = 0; i < nu; i++) { push(at(i, j)); push(at(i + 1, j)); }
    if (j < nv) for (let i = 0; i < cols; i++) { push(at(i, j)); push(at(i, j + 1)); }
  }
  const edges = new THREE.BufferGeometry();
  edges.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3));
  return { geo, edges, count: seg.length / 3 };
}

const sm = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
const keys = (k: number[], s: number) => { const i = Math.min(k.length - 2, Math.floor(s)); const t = s - i; return k[i] + (k[i + 1] - k[i]) * sm(t); };

// Hangs from the collar over the shoulders, open at the front, with folds that deepen towards the hem.
function cloak() {
  const Y = [1.585, 1.51, 1.435, 1.31, 1.0, 0.7, 0.34];
  const RX = [0.135, 0.235, 0.31, 0.34, 0.365, 0.39, 0.42];
  const RZ = [0.14, 0.175, 0.2, 0.21, 0.24, 0.275, 0.31];
  return sheet((u, v, o) => {
    const s = v * (Y.length - 1);
    const tm = Math.PI * (0.8 - 0.19 * sm(v * 3));
    const th = (u * 2 - 1) * tm;
    const fold = 1 + sm((s - 1.6) / 3.5) * (0.11 * Math.sin(th * 6 + 0.6) + 0.025 * Math.sin(th * 13 + 1.3));
    const y = keys(Y, s) - v * v * (0.05 * Math.cos(th) + 0.04 * Math.sin(th * 4));
    o.set(0.008 + keys(RX, s) * Math.sin(th) * fold, y, 0.075 - keys(RZ, s) * Math.cos(th) * fold);
  }, 44, 26);
}

// Two wraps round the neck and a tail falling over the chest.
function scarf() {
  const N = new THREE.Vector3(); const B = new THREE.Vector3(); const C = new THREE.Vector3();
  const wrap = (y0: number, tilt: number, rx: number, rz: number, h: number) => sheet((u, v, o) => {
    const ph = u * Math.PI * 2;
    C.set(0.006 + rx * Math.sin(ph), y0 + tilt * Math.cos(ph), 0.095 + rz * Math.cos(ph));
    N.set(Math.sin(ph) / rx, 0, Math.cos(ph) / rz).normalize();
    const hh = h * (1 + 0.22 * Math.sin(ph * 3 + 1));
    const a = v * Math.PI * 2;
    o.copy(C).addScaledVector(N, 0.017 * Math.cos(a)).add(B.set(0, hh * Math.sin(a), 0));
  }, 48, 8, true);
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.075, 1.5, 0.228), new THREE.Vector3(0.105, 1.43, 0.252), new THREE.Vector3(0.125, 1.29, 0.24), new THREE.Vector3(0.14, 1.1, 0.232),
  ]);
  const T = new THREE.Vector3();
  const tail = sheet((u, v, o) => {
    curve.getPointAt(u, C); curve.getTangentAt(u, T);
    B.set(1, 0, -0.15).normalize(); N.crossVectors(T, B).normalize(); B.crossVectors(N, T).normalize();
    const w = 0.05 * (1 - 0.25 * u) * (1 + 0.08 * Math.sin(u * 9));
    const a = v * Math.PI * 2;
    o.copy(C).addScaledVector(B, w * Math.cos(a)).addScaledVector(N, 0.011 * Math.sin(a));
  }, 20, 8, false);
  return [wrap(1.505, -0.035, 0.138, 0.146, 0.04), wrap(1.55, -0.012, 0.128, 0.152, 0.036), tail];
}

/* ---------- Bakes the posed figure into static meshes, so wire, clay and colour layers can share it ---------- */
type Part = { geo: THREE.BufferGeometry; kind: 'body' | 'gear' | 'cloak' | 'scarf'; color: THREE.Color; name: string };
const NOMAD: Record<string, string> = { Green: '#cdb690', LightGreen: '#b89c74', Brown2: '#a98a62', Brown: '#8d6a48', Black: '#5b4231', Grey: '#6e5440' };

function bake(o: THREE.Object3D, kind: Part['kind'], tint = true): Part[] {
  o.updateMatrixWorld(true);
  const out: Part[] = [];
  const v = new THREE.Vector3();
  o.traverse((c) => {
    const m = c as THREE.Mesh;
    if (!m.isMesh || !m.visible) return;
    let hidden = false; m.traverseAncestors((a) => { if (!a.visible) hidden = true; });
    if (hidden) return;
    const src = m.geometry.attributes.position;
    const pos = new Float32Array(src.count * 3);
    const sk = (m as THREE.SkinnedMesh).isSkinnedMesh ? (m as THREE.SkinnedMesh) : null;
    for (let i = 0; i < src.count; i++) {
      v.fromBufferAttribute(src, i);
      if (sk) sk.applyBoneTransform(i, v);
      v.applyMatrix4(m.matrixWorld).toArray(pos, i * 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    if (m.geometry.index) geo.setIndex(Array.from(m.geometry.index.array));
    geo.computeVertexNormals();
    const mat = m.material as THREE.MeshStandardMaterial;
    const color = mat.color.clone();
    if (tint && NOMAD[mat.name]) color.set(NOMAD[mat.name]);
    out.push({ geo, kind, color, name: mat.name });
  });
  return out;
}

function matcap() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256;
  const x = cv.getContext('2d')!;
  x.fillStyle = '#4a4a4a'; x.fillRect(0, 0, 256, 256);
  const g = x.createRadialGradient(104, 88, 4, 128, 128, 132);
  g.addColorStop(0, '#f6f6f6'); g.addColorStop(0.35, '#d2d2d2'); g.addColorStop(0.75, '#9a9a9a'); g.addColorStop(1, '#6a6a6a');
  x.fillStyle = g; x.beginPath(); x.arc(128, 128, 128, 0, Math.PI * 2); x.fill();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ---------- Progressive render: noise and coarse pixels that clear as samples add up ---------- */
const POST_V = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const POST_F = `
uniform sampler2D tex; uniform vec2 res; uniform float amt; uniform float blk; uniform float seed;
varying vec2 vUv;
float h(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031 + seed * 0.0173); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main() {
  vec2 px = floor(vUv * res / blk) * blk + 0.5 * blk;
  vec3 c = texture2D(tex, px / res).rgb;
  vec2 q = floor(vUv * res / max(1.0, blk * 0.5));
  vec3 g = vec3(h(q), h(q + 17.0), h(q + 41.0)) - 0.5;
  c *= max(vec3(0.0), 1.0 + amt * 2.2 * (g + 0.25 * (h(q + 5.0) - 0.5)));
  c += amt * step(0.9965, h(q + 3.0)) * vec3(2.2, 2.0, 1.7);
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/* ---------- The Blender viewport where the wanderer changes live ---------- */
type Mode = 'wire' | 'solid' | 'material' | 'rendered';
const MODES: { id: Mode; label: string }[] = [
  { id: 'wire', label: 'Wireframe' }, { id: 'solid', label: 'Solid' }, { id: 'material', label: 'Material Preview' }, { id: 'rendered', label: 'Rendered' },
];
// Seconds from the moment the viewport opens.
const T = { gearOut: [0.4, 1.4], cloak: [1.0, 3.0], scarf: [2.0, 3.4], solid: 3.6, clay: [3.6, 4.6], lines: [3.8, 5.0], material: 6.0, wash: [6.1, 7.5], rendered: 8.4, settle: 12.0 };
const SAMPLES = 128;
const REFS = ['ref-dunes', 'ref-scarves', 'ref-cloth'];
const span = (t: number, [a, b]: number[]) => sm((t - a) / (b - a));
const modeAt = (t: number): Mode => (t >= T.rendered ? 'rendered' : t >= T.material ? 'material' : t >= T.solid ? 'solid' : 'wire');

function ShadeIcon({ id }: { id: Mode }) {
  if (id === 'wire') return <svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="1.1" /><ellipse cx="8" cy="8" rx="2.6" ry="6" fill="none" stroke="currentColor" strokeWidth="0.9" /><path d="M2.3 6h11.4M2.3 10h11.4" stroke="currentColor" strokeWidth="0.9" /></svg>;
  if (id === 'solid') return <svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" fill="currentColor" /></svg>;
  if (id === 'material') return <svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="1.1" /><path d="M8 2a6 6 0 0 1 0 12z" fill="currentColor" /><path d="M2 8h6M8 2v6" stroke="currentColor" strokeWidth="1" /></svg>;
  return <svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="1.1" /><path d="M3.8 11.5A6 6 0 0 0 14 8a5 5 0 0 1-10.2 3.5z" fill="currentColor" /><circle cx="6" cy="5.8" r="1.3" fill="currentColor" /></svg>;
}

export function Viewport({ shown, final = false }: { shown: boolean; final?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const live = useRef(shown);
  live.current = shown;
  const [mode, setMode] = useState<Mode>(final ? 'rendered' : 'wire');
  const [sample, setSample] = useState(final ? SAMPLES : 1);

  useEffect(() => {
    let gone = false;
    const r = renderer(ref.current!);
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    r.localClippingEnabled = true;
    const BG = new THREE.Color(0x3d3d3d);
    const WORLD = new THREE.Color(0x3a3734);
    const scene = new THREE.Scene();
    scene.background = BG.clone();
    scene.fog = new THREE.Fog(0x3d3d3d, 9, 20);
    const pm = new THREE.PMREMGenerator(r);
    const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    const hemi = new THREE.HemisphereLight(0xfff2e0, 0x3a3128, 0.6); scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xffe2bf, 0); sun.position.set(-2.6, 4.2, 2.4); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 6; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
    Object.assign(sun.shadow.camera, { left: -1.6, right: 1.6, top: 2.2, bottom: -0.6, near: 1, far: 12 });
    sun.shadow.camera.updateProjectionMatrix();
    scene.add(sun);
    const back = new THREE.DirectionalLight(0xbcd0ff, 0); back.position.set(2.5, 2.6, -3.5); scene.add(back);
    const cam = new THREE.PerspectiveCamera(30, W / H, 0.1, 80);

    const grid = new THREE.GridHelper(40, 40, 0x575757, 0x4b4b4b);
    (grid.material as THREE.LineBasicMaterial).transparent = true;
    scene.add(grid);
    const axis = (c: number, d: THREE.Vector3) => {
      const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([d.clone().multiplyScalar(-20), d.clone().multiplyScalar(20)]), new THREE.LineBasicMaterial({ color: c, transparent: true }));
      l.position.y = 0.001; scene.add(l); return l;
    };
    const axes = [axis(0x9b3b48, new THREE.Vector3(1, 0, 0)), axis(0x6f9230, new THREE.Vector3(0, 0, 1))];
    const catcher = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0, color: 0x1a120a }));
    catcher.rotation.x = -Math.PI / 2; catcher.receiveShadow = true; scene.add(catcher);
    const contact = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), new THREE.MeshBasicMaterial({ map: blob(), transparent: true, depthWrite: false, opacity: 0 }));
    contact.rotation.x = -Math.PI / 2; contact.position.set(0, 0.003, 0.05); scene.add(contact);

    const mc = matcap();
    const clayMats: THREE.MeshMatcapMaterial[] = [];
    const colourMats: THREE.MeshStandardMaterial[] = [];
    const above = new THREE.Plane(new THREE.Vector3(0.18, 1, 0.1).normalize(), 0);
    const below = new THREE.Plane(new THREE.Vector3(-0.18, -1, -0.1).normalize(), 0);
    type Layer = { kind: Part['kind']; lines: THREE.LineSegments; clay: THREE.Mesh; col: THREE.Mesh; count: number };
    const layers: Layer[] = [];
    const fig = new THREE.Group(); scene.add(fig);

    const addPart = (p: Part, edges?: THREE.BufferGeometry, count = 0) => {
      const cloth = p.kind === 'cloak' || p.kind === 'scarf';
      const clayM = new THREE.MeshMatcapMaterial({ matcap: mc, flatShading: !cloth, transparent: true, opacity: 0, side: cloth ? THREE.DoubleSide : THREE.FrontSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, clippingPlanes: [below] });
      clayM.colorWrite = false;
      const clay = new THREE.Mesh(p.geo, clayM); clay.renderOrder = 0; clayMats.push(clayM);
      const colM = cloth
        ? new THREE.MeshPhysicalMaterial({ color: p.color, roughness: 0.92, sheen: 0.45, sheenRoughness: 0.7, sheenColor: new THREE.Color(p.color).lerp(new THREE.Color(0xffffff), 0.45), side: THREE.DoubleSide, clippingPlanes: [above] })
        : new THREE.MeshStandardMaterial({ color: p.color, roughness: /Metal|Steel|Gold/.test(p.name) ? 0.35 : 0.85, metalness: /Metal|Steel|Gold/.test(p.name) ? 0.6 : 0, flatShading: true, clippingPlanes: [above] });
      const col = new THREE.Mesh(p.geo, colM); col.castShadow = true; col.visible = false; colourMats.push(colM);
      const eg = edges ?? new THREE.EdgesGeometry(p.geo, 18);
      const lines = new THREE.LineSegments(eg, new THREE.LineBasicMaterial({ color: cloth ? 0xffa64d : 0xdde1e8, transparent: true, opacity: 0.85, toneMapped: false }));
      lines.renderOrder = 1;
      const g = new THREE.Group(); g.add(clay, col, lines); fig.add(g);
      layers.push({ kind: p.kind, lines, clay, col, count: count || eg.attributes.position.count });
      return g;
    };

    const gearGroups: THREE.Group[] = [];
    Promise.all([load('wanderer'), load('armor'), load('shield')]).then(([w, a, s]) => {
      if (gone) return;
      const o = SkeletonUtils.clone(w.scene);
      dress(o, CAST[0]);
      const gg = gear(o, a, s);
      gg.forEach((g) => { g.visible = false; });
      bake(o, 'body').forEach((p) => addPart(p));
      gg.forEach((g) => { g.visible = true; });
      const gp = new THREE.Group(); fig.add(gp);
      gg.forEach((g) => bake(g, 'gear', false).forEach((p) => { const part = addPart(p); gp.add(part); }));
      gearGroups.push(gp);
      const ck = cloak();
      addPart({ geo: ck.geo, kind: 'cloak', color: new THREE.Color('#a8885e'), name: 'Cloak' }, ck.edges, ck.count);
      scarf().forEach((sf) => addPart({ geo: sf.geo, kind: 'scarf', color: new THREE.Color('#8c3521'), name: 'Scarf' }, sf.edges, sf.count));
      dirty = true;
    });

    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      vertexShader: POST_V, fragmentShader: POST_F, depthTest: false, depthWrite: false,
      uniforms: { tex: { value: null }, res: { value: new THREE.Vector2(W * PR(), H * PR()) }, amt: { value: 1 }, blk: { value: 1 }, seed: { value: 0 } },
    }));
    const post = new THREE.Scene(); post.add(quad);
    const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const rt = new THREE.WebGLRenderTarget(W * PR(), H * PR(), { samples: 4, type: THREE.HalfFloatType });
    const pu = (quad.material as THREE.ShaderMaterial).uniforms;
    pu.tex.value = rt.texture;

    let dirty = true;
    let t0 = final ? -1e9 : -1;
    let raf = 0;
    let lastMode: Mode | '' = '';
    let lastSample = -1;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (t0 === -1 && live.current && layers.length) t0 = now;
      const going = !final && t0 !== -1 && live.current;
      if (!going && !dirty) return;
      dirty = false;
      const t = final ? 99 : t0 === -1 ? 0 : (now - t0) / 1000;
      const md = modeAt(t);
      const ang = 0.62 + Math.min(t, T.settle) * 0.035;
      cam.position.set(Math.sin(ang) * 4.7, 1.75, Math.cos(ang) * 4.7); cam.lookAt(0, 0.98, 0);

      // wireframe: armour leaves, cloth is drawn in edge by edge
      const gOut = span(t, T.gearOut);
      gearGroups.forEach((g) => { g.visible = gOut < 1; g.position.y = gOut * 0.12; });
      const lineFade = 1 - span(t, T.lines);
      layers.forEach((l) => {
        const lm = l.lines.material as THREE.LineBasicMaterial;
        if (l.kind === 'cloak' || l.kind === 'scarf') {
          const k = span(t, l.kind === 'cloak' ? T.cloak : T.scarf);
          l.lines.geometry.setDrawRange(0, Math.floor((k * l.count) / 2) * 2);
          lm.color.set(k < 1 ? 0xffa64d : 0xffc98a);
          lm.opacity = 0.95 * lineFade;
        } else lm.opacity = (l.kind === 'gear' ? 1 - gOut : 1) * 0.8 * lineFade;
        l.lines.visible = lm.opacity > 0.01;
      });
      // solid: grey clay fades in over the wires
      const clay = span(t, T.clay);
      const wash = span(t, T.wash);
      const sweep = 2.05 - wash * 2.4;
      above.constant = -sweep; below.constant = sweep;
      clayMats.forEach((m) => {
        m.opacity = clay; m.colorWrite = clay > 0; m.transparent = clay < 1;
        m.depthWrite = true;
      });
      layers.forEach((l) => {
        const cloth = l.kind === 'cloak' || l.kind === 'scarf';
        l.clay.visible = wash < 1 && (l.kind === 'gear' ? gOut < 0.4 : !cloth || t >= T.clay[0]);
        l.col.visible = t >= T.material;
      });
      // material preview: sand and fabric colours wash over the clay, studio light from the environment
      const rendered = t >= T.rendered;
      const rp = rendered ? Math.min(1, (t - T.rendered) / (T.settle - T.rendered)) : 0;
      scene.environmentIntensity = rendered ? 0.35 : md === 'material' ? 1.0 : 0.8;
      hemi.intensity = rendered ? 0.45 : 0.6;
      sun.intensity = rendered ? 3.2 : md === 'material' ? 0.9 : 0;
      sun.castShadow = rendered;
      back.intensity = rendered ? 2.4 : 0;
      (catcher.material as THREE.ShadowMaterial).opacity = rendered ? 0.5 : 0;
      (contact.material as THREE.MeshBasicMaterial).opacity = rendered ? 0.75 : md === 'material' ? 0.35 : 0;
      grid.visible = !rendered; axes.forEach((x) => { x.visible = !rendered; });
      scene.background = rendered ? WORLD : BG;
      scene.fog!.color.copy(rendered ? WORLD : BG);

      if (rendered) {
        // progressive: coarse pixels first, then grain and fireflies that clear as samples add up
        r.setRenderTarget(rt); r.render(scene, cam); r.setRenderTarget(null);
        pu.blk.value = rp < 0.05 ? 10 : rp < 0.1 ? 5 : rp < 0.15 ? 2.5 : 1;
        pu.amt.value = Math.pow(1 - rp, 1.8);
        pu.seed.value = (now * 0.013) % 100;
        r.render(post, ortho);
      } else r.render(scene, cam);

      const s = rendered ? Math.max(1, Math.round(SAMPLES * rp * rp)) : 1;
      if (md !== lastMode) { lastMode = md; setMode(md); }
      if (s !== lastSample && (s === SAMPLES || Math.abs(s - lastSample) >= 3 || s < 8)) { lastSample = s; setSample(s); }
    };
    raf = requestAnimationFrame(frame);
    return () => { gone = true; cancelAnimationFrame(raf); rt.dispose(); pm.dispose(); r.dispose(); };
  }, [final]);

  return (
    <div className={`gm-vp m-${mode}`}>
      <canvas ref={ref} width={W} height={H} />
      <div className="bl-head">
        <span className="bl-ed"><svg viewBox="0 0 16 16"><path d="M2 5l6-3 6 3v6l-6 3-6-3z" fill="none" stroke="currentColor" strokeWidth="1.2" /><path d="M2 5l6 3 6-3M8 8v6" fill="none" stroke="currentColor" strokeWidth="1.2" /></svg></span>
        <span className="bl-dd">Object Mode</span>
        <span>View</span><span>Select</span><span>Add</span><span>Object</span>
        <span className="bl-gap" />
        <span className="bl-dd">Global</span>
        <div className="bl-shade">
          {MODES.map((m) => <span key={m.id} className={mode === m.id ? 'on' : ''} title={m.label}><ShadeIcon id={m.id} /></span>)}
        </div>
      </div>
      <div className="bl-info">
        <b>User Perspective</b>
        <span>(1) Collection | Wanderer</span>
        <span className="bl-mode">{MODES.find((m) => m.id === mode)!.label}</span>
        {mode === 'rendered' && <span>{sample < SAMPLES ? `Sample ${sample}/${SAMPLES}` : 'Finished'}</span>}
      </div>
      <svg className="gm-gizmo" viewBox="0 0 64 64">
        <circle cx="32" cy="32" r="30" fill="rgba(255,255,255,0.06)" />
        <line x1="32" y1="32" x2="52" y2="40" stroke="#e0505f" strokeWidth="2" /><line x1="32" y1="32" x2="14" y2="42" stroke="#86b43a" strokeWidth="2" /><line x1="32" y1="32" x2="32" y2="10" stroke="#4f8fe8" strokeWidth="2" />
        <circle cx="52" cy="40" r="6" fill="#e0505f" /><circle cx="14" cy="42" r="6" fill="#86b43a" /><circle cx="32" cy="10" r="6" fill="#4f8fe8" />
        <text x="52" y="42.5" fontSize="7" textAnchor="middle" fill="#1b1b1b" fontWeight="700">X</text><text x="14" y="44.5" fontSize="7" textAnchor="middle" fill="#1b1b1b" fontWeight="700">Y</text><text x="32" y="12.5" fontSize="7" textAnchor="middle" fill="#1b1b1b" fontWeight="700">Z</text>
      </svg>
      <div className="gm-refs">{REFS.map((x) => <img key={x} src={pub(`assets/${x}.jpg`)} alt="" />)}</div>
    </div>
  );
}
