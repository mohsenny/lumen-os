// Downloads Openverse CC0 candidates (thumbnails) into tools/assets-cand with a meta.json.
import fs from 'fs';
const dir = process.argv[2];
const plan = [
  ['beach', 'tropical beach', 6], ['coast', 'beach coast turquoise', 5], ['dunes', 'sand dunes desert', 4], ['textile', 'woven fabric texture', 4],
  ['cook', 'cooking pan vegetables', 4], ['bread', 'bread baking', 2], ['lake', 'mountain lake', 2], ['wood', 'woodworking tools', 2],
  ['synth', 'synthesizer', 2], ['album', 'neon abstract light', 4],
];
const meta = {};
for (const [name, q, n] of plan) {
  const r = await fetch(`https://api.openverse.org/v1/images/?q=${encodeURIComponent(q)}&license=cc0,pdm&page_size=${n + 4}&aspect_ratio=wide&mature=false`, { headers: { 'User-Agent': 'lumen-prototype-asset-fetch/0.1' } });
  if (!r.ok) { console.log(name, 'HTTP', r.status); continue; }
  const items = (await r.json()).results.slice(0, n);
  let i = 0;
  for (const x of items) {
    const t = await fetch(x.thumbnail, { headers: { 'User-Agent': 'lumen-prototype-asset-fetch/0.1' } });
    if (!t.ok) continue;
    const f = `${name}-${i++}.jpg`;
    fs.writeFileSync(`${dir}/${f}`, Buffer.from(await t.arrayBuffer()));
    meta[f] = { id: x.id, title: x.title, creator: x.creator, license: x.license, source: x.source, landing: x.foreign_landing_url, url: x.url };
  }
  console.log(name, i);
  await new Promise((res) => setTimeout(res, 1500));
}
fs.writeFileSync(`${dir}/meta.json`, JSON.stringify(meta, null, 1));
