// Модульні тести конвертера XML → catalog.json (scripts/build-catalog.mjs)
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const script = path.join(root, 'scripts/build-catalog.mjs');
const fixture = fs.readFileSync(path.join(root, 'tests/fixtures/feed.xml'), 'utf8');

function convert(xml) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'spectre-'));
  const f = path.join(dir, 'feed.xml'); fs.writeFileSync(f, xml);
  const r = spawnSync('node', [script, f], { cwd: dir, encoding: 'utf8' });
  const out = path.join(dir, 'data/catalog.json');
  return { status: r.status, stderr: r.stderr, catalog: fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : null };
}
const item = (extra) => `<item><g:id>9001</g:id><g:title>Тест</g:title><g:price>100 UAH</g:price><g:availability>in stock</g:availability><g:product_type>а &gt; б</g:product_type>${extra || ''}</item>`;
const wrap = (items) => `<?xml version="1.0"?><rss xmlns:g="http://base.google.com/ns/1.0" version="2.0"><channel>${items}</channel></rss>`;

test('імпортує всі товари з фіду та рахує наявність', () => {
  const { catalog } = convert(fixture);
  assert.equal(catalog.products.length, 8);
  assert.equal(catalog.products.filter((p) => p.s).length, 7);
});
test('ціна перетворюється на число', () => {
  const p = convert(fixture).catalog.products.find((x) => x.i === '240782955');
  assert.equal(p.p, 36.3);
});
test('не створює дублікатів за ID', () => {
  const { catalog } = convert(wrap(item() + item()));
  assert.equal(catalog.products.length, 1);
});
test('пропускає товари без ціни та без ID', () => {
  const { catalog } = convert(wrap(item() + '<item><g:id>2</g:id><g:title>Без ціни</g:title></item><item><g:title>Без ID</g:title><g:price>5 UAH</g:price></item>'));
  assert.equal(catalog.products.length, 1);
});
test('нормалізує бренд: «Без бренду» та «China» стають порожніми', () => {
  const { catalog } = convert(wrap(item('<g:brand>Без бренду</g:brand>') + item('<g:brand>China</g:brand>').replace('9001', '9002') + item('<g:brand>Acme</g:brand>').replace('9001', '9003')));
  assert.deepEqual(catalog.products.map((p) => p.b), ['', '', 'Acme']);
});
test('розбиває product_type на шлях категорій з великої літери', () => {
  const p = convert(fixture).catalog.products.find((x) => x.i === '243909581');
  assert.equal(p.c[0], 'Техніка та електроніка');
  assert.ok(p.c.length >= 3);
});
test('sale_price стає поточною ціною, а price — старою', () => {
  const p = convert(wrap(item('<g:sale_price>80 UAH</g:sale_price>'))).catalog.products[0];
  assert.equal(p.p, 80); assert.equal(p.o, 100);
});
test('характеристики та колір потрапляють у масив a', () => {
  const p = convert(fixture).catalog.products.find((x) => x.i === '243909581');
  assert.ok(p.a.some(([n, v]) => n === 'Колір' && v === 'Чорний'));
  assert.ok(p.a.some(([n]) => n === 'Версія USB'));
});
test('порожній фід не перезаписує каталог і завершується з помилкою', () => {
  const r = convert(wrap(''));
  assert.notEqual(r.status, 0); assert.equal(r.catalog, null);
});
test('повторний імпорт того самого фіду дає ідентичний набір товарів', () => {
  const a = convert(fixture).catalog.products, b = convert(fixture).catalog.products;
  assert.deepEqual(a, b);
});
