import { useEffect, useRef } from 'react';

// Slow light through mist and glass, drawn in a fragment shader. Three moods follow the clock.
export type Mood = 'morning' | 'day' | 'night';
export function moodOf(time: string): Mood {
  const [h, m] = time.split(':').map(Number);
  const t = h + m / 60;
  if (t >= 18 || t < 6) return 'night';
  return t < 10 ? 'morning' : 'day';
}

type Pal = { top: number[]; low: number[]; light: number[]; mist: number[]; src: [number, number]; power: number };
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);
const MOODS: Record<Mood, Pal> = {
  morning: { top: hex('#1c1524'), low: hex('#07070c'), light: hex('#ffc49a'), mist: hex('#c77f93'), src: [0.16, 1.08], power: 1.0 },
  day: { top: hex('#101a2c'), low: hex('#05070c'), light: hex('#d6e4ff'), mist: hex('#6b85c8'), src: [0.52, 1.12], power: 0.95 },
  night: { top: hex('#0a0b1c'), low: hex('#020309'), light: hex('#9aa0ff'), mist: hex('#3b3f92'), src: [0.84, 1.06], power: 0.7 },
};

const VERT = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }';
const FRAG = `
precision highp float;
uniform vec2 res; uniform float t;
uniform vec3 top, low, light, mist; uniform vec2 src; uniform float power;
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { float v = 0.0, a = 0.5; mat2 r = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 5; i++) { v += a * n(p); p = r * p * 2.02; a *= 0.5; } return v; }
void main() {
  vec2 uv = gl_FragCoord.xy / res;
  float asp = res.x / res.y;
  vec2 q = vec2(uv.x * asp, uv.y);
  vec2 s = vec2(src.x * asp, src.y);
  vec3 col = mix(low, top, smoothstep(0.0, 1.0, uv.y));
  // mist drifting sideways, warped by itself
  vec2 w = vec2(fbm(q * 1.4 + vec2(t * 0.012, 0.0)), fbm(q * 1.4 + vec2(3.1, t * 0.009)));
  float m = fbm(q * 1.8 + w * 1.6 + vec2(-t * 0.018, t * 0.004));
  float m2 = fbm(q * 3.6 - w + vec2(t * 0.025, 0.0));
  // shafts of light fanning from the source, broken up by the mist
  vec2 d = q - s; float dist = length(d); float ang = atan(d.x, -d.y);
  float rays = fbm(vec2(ang * 6.0, t * 0.03)) * 0.7 + fbm(vec2(ang * 15.0 - t * 0.02, 1.7)) * 0.45;
  rays = smoothstep(0.35, 1.0, rays);
  float fall = exp(-dist * 1.35);
  float shaft = rays * fall * (0.45 + 0.9 * m);
  float glow = exp(-dist * 3.2) * 0.55 + exp(-dist * 0.9) * 0.10;
  // a faint pane of glass: caustic ribbons where the light passes through
  float c = fbm(q * 2.4 + w * 2.0 + t * 0.01);
  float rib = pow(1.0 - abs(sin(c * 5.0 + t * 0.04)), 5.0) * fall * 0.07;
  col += mist * m * m * 0.30 * (0.5 + 0.5 * uv.y);
  col += mist * m2 * 0.05;
  col += light * (shaft * 0.34 + glow * 0.7 + rib) * power;
  // vignette and a hush toward the bottom so the interface reads
  float v = smoothstep(1.25, 0.35, length((uv - vec2(0.5, 0.55)) * vec2(asp * 0.75, 1.0)));
  col *= mix(0.55, 1.0, v);
  col *= mix(0.72, 1.0, smoothstep(0.0, 0.45, uv.y));
  col = col / (1.0 + col * 0.35);
  col += (h(gl_FragCoord.xy + fract(t)) - 0.5) / 160.0;
  gl_FragColor = vec4(col, 1.0);
}`;

function setup(cv: HTMLCanvasElement) {
  const gl = cv.getContext('webgl', { antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: false });
  if (!gl) return null;
  const sh = (type: number, src: string) => { const x = gl.createShader(type)!; gl.shaderSource(x, src); gl.compileShader(x); return x; };
  const pr = gl.createProgram()!;
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (name: string) => gl.getUniformLocation(pr, name);
  return { gl, u };
}

const mix = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k);

export function Wallpaper({ locked, time }: { locked: boolean; time: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const target = useRef<Pal>(MOODS[moodOf(time)]);
  target.current = MOODS[moodOf(time)];

  useEffect(() => {
    const cv = ref.current!;
    const g = setup(cv);
    if (!g) { cv.classList.add('nogl'); return; }
    const { gl, u } = g;
    let cur: Pal = { ...target.current };
    let raf = 0;
    const t0 = performance.now() - 40000;
    const size = () => {
      const k = 0.5 * Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(window.innerWidth * k);
      cv.height = Math.round(window.innerHeight * k);
      gl.viewport(0, 0, cv.width, cv.height);
    };
    size();
    window.addEventListener('resize', size);
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const k = 1 - Math.exp(-dt / 1.6); // moods cross-fade over a few seconds
      const tg = target.current;
      cur = { top: mix(cur.top, tg.top, k), low: mix(cur.low, tg.low, k), light: mix(cur.light, tg.light, k), mist: mix(cur.mist, tg.mist, k),
        src: mix(cur.src, tg.src, k) as [number, number], power: cur.power + (tg.power - cur.power) * k };
      gl.uniform2f(u('res'), cv.width, cv.height);
      gl.uniform1f(u('t'), (now - t0) / 1000);
      gl.uniform3fv(u('top'), cur.top);
      gl.uniform3fv(u('low'), cur.low);
      gl.uniform3fv(u('light'), cur.light);
      gl.uniform3fv(u('mist'), cur.mist);
      gl.uniform2fv(u('src'), cur.src);
      gl.uniform1f(u('power'), cur.power);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', size); };
  }, []);

  return (
    <div className={`wall ${locked ? 'locked' : ''}`}>
      <canvas ref={ref} className="wall-gl" />
      <div className="grain" />
      <div className="veil" />
    </div>
  );
}
