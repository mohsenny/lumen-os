// Lists CC0 images on Wikimedia Commons for a query: title, thumb url, author, licence, size.
const q = process.argv[2];
const n = process.argv[3] || 12;
const u = new URL('https://commons.wikimedia.org/w/api.php');
Object.entries({ action: 'query', format: 'json', generator: 'search', gsrnamespace: '6', gsrlimit: String(n),
  gsrsearch: `${q} filetype:bitmap haswbstatement:P275=Q6938433`, prop: 'imageinfo', iiprop: 'url|size|extmetadata', iiurlwidth: '800' })
  .forEach(([k, v]) => u.searchParams.set(k, v));
const r = await fetch(u, { headers: { 'User-Agent': 'lumen-prototype-asset-fetch/0.1' } });
const j = await r.json();
for (const p of Object.values(j.query?.pages ?? {})) {
  const ii = p.imageinfo[0]; const m = ii.extmetadata;
  const strip = (s) => (s?.value ?? '').replace(/<[^>]+>/g, '').trim().slice(0, 50);
  console.log([p.title, ii.width + 'x' + ii.height, strip(m.LicenseShortName), strip(m.Artist), ii.thumburl].join(' | '));
}
