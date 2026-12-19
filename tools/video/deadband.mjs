// Holds each pixel until it changes by more than a threshold, so the slow wallpaper drift does not rewrite every GIF frame.
import fs from 'node:fs';
const [W, H, THR, out] = [960, 540, +process.argv[2], process.argv[3]];
const N = W * H * 3;
const fd = fs.openSync(out, 'w');
let prev = null, buf = Buffer.alloc(0);
process.stdin.on('data', (d) => {
  buf = Buffer.concat([buf, d]);
  while (buf.length >= N) {
    const f = Buffer.from(buf.subarray(0, N));
    buf = buf.subarray(N);
    if (prev) for (let i = 0; i < N; i += 3) {
      const dd = Math.abs(f[i] - prev[i]) + Math.abs(f[i + 1] - prev[i + 1]) + Math.abs(f[i + 2] - prev[i + 2]);
      if (dd <= THR) { f[i] = prev[i]; f[i + 1] = prev[i + 1]; f[i + 2] = prev[i + 2]; }
    }
    fs.writeSync(fd, f);
    prev = f;
  }
});
process.stdin.on('end', () => fs.closeSync(fd));
