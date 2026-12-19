// Searches Openverse for CC0 / public domain photos. Prints id | size | licence | creator | source | title.
const [q, n = 12] = process.argv.slice(2);
const u = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(q)}&license=cc0,pdm&page_size=${n}&aspect_ratio=wide&size=large&mature=false`;
const r = await fetch(u, { headers: { 'User-Agent': 'lumen-prototype-asset-fetch/0.1' } });
if (!r.ok) { console.log('HTTP', r.status, (await r.text()).slice(0, 120)); process.exit(); }
const j = await r.json();
for (const x of j.results) console.log([x.id, `${x.width}x${x.height}`, x.license, (x.creator || '').slice(0, 24), x.source, (x.title || '').slice(0, 60)].join(' | '));
