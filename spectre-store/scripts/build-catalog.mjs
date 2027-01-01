// Перетворює XML-фід (Google Merchant, RSS 2.0) у data/catalog.json.
// Запуск: FEED_URL="https://..." node scripts/build-catalog.mjs   або   node scripts/build-catalog.mjs ./feed.xml
import { XMLParser } from 'fast-xml-parser';
import fs from 'node:fs';

const file = process.argv[2];
const url = process.env.FEED_URL;
let xml;
if (file) xml = fs.readFileSync(file, 'utf8');
else if (url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error('Фід недоступний: HTTP ' + r.status);
  xml = await r.text();
} else {
  console.log('FEED_URL не задано — лишаю наявний data/catalog.json');
  process.exit(0);
}

const parser = new XMLParser({
  ignoreAttributes: true, parseTagValue: false, trimValues: true,
  isArray: (n) => ['item', 'g:additional_image_link', 'g:product_detail'].includes(n),
});
const items = parser.parse(xml)?.rss?.channel?.item ?? [];
const num = (v) => parseFloat(String(v ?? '').replace(/[^\d.]/g, ''));
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const NO_BRAND = /^(без бренду|china|китай|no brand|n\/a)?$/i;

const seen = new Set();
const products = [];
for (const it of items) {
  const id = String(it['g:id'] ?? '').trim();
  const price = num(it['g:sale_price'] ?? it['g:price']);
  if (!id || seen.has(id) || !(price > 0)) continue;
  seen.add(id);
  const old = it['g:sale_price'] ? num(it['g:price']) : 0;
  let desc = String(it['g:description'] ?? '').replace(/^Опис\s+/, '');
  const k = desc.indexOf(' Характеристики ');
  if (k > 0) desc = desc.slice(0, k);
  const attrs = (it['g:product_detail'] ?? [])
    .map((d) => [String(d['g:attribute_name'] ?? '').trim(), String(d['g:attribute_value'] ?? '').trim()])
    .filter(([a, b]) => a && b);
  if (it['g:color']) attrs.unshift(['Колір', cap(String(it['g:color']))]);
  const brand = String(it['g:brand'] ?? '').trim();
  products.push({
    i: id,
    t: String(it['g:title'] ?? '').trim(),
    d: desc.trim(),
    p: price,
    ...(old > price ? { o: old } : {}),
    im: [it['g:image_link'], ...(it['g:additional_image_link'] ?? [])].filter(Boolean).slice(0, 6),
    s: /^in.?stock$/i.test(String(it['g:availability'] ?? '')) ? 1 : 0,
    c: String(it['g:product_type'] ?? '').split('>').map((x) => cap(x.trim())).filter(Boolean),
    b: NO_BRAND.test(brand) ? '' : brand,
    a: attrs,
  });
}
if (!products.length) throw new Error('У фіді не знайдено жодного товару — каталог не перезаписано');
fs.mkdirSync('data', { recursive: true });
fs.writeFileSync('data/catalog.json', JSON.stringify({ updated: new Date().toISOString(), products }));
console.log(`Каталог оновлено: ${products.length} товарів, в наявності ${products.filter((p) => p.s).length}`);
