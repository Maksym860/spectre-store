// Допоміжний модуль: запускає сайт (index.html + assets/app.js) у jsdom з підміненими даними.
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const open = [];
export const closeAll = () => open.splice(0).forEach((w) => w.close());

export async function boot({ catalog, promos = { promos: [] }, config = {}, now, hash = '#/', storage = {} } = {}) {
  const html = read('index.html').replace(/<link[^>]*(fonts|stylesheet)[^>]*>/g, '').replace('<script src="assets/app.js"></script>', '');
  const vc = new VirtualConsole(); const errors = [];
  vc.on('jsdomError', (e) => { if (!/getContext/.test(e.message)) errors.push(e.message); });
  const dom = new JSDOM(html, { url: 'https://shop.test/' + hash, runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: vc });
  const w = dom.window, calls = []; open.push(w);
  for (const [k, v] of Object.entries(storage)) w.localStorage.setItem('sp_' + k, JSON.stringify(v));
  if (now) { const D = w.Date; w.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(now); } static now() { return now; } }; }
  const cat = catalog || JSON.parse(read('data/catalog.json'));
  w.fetch = async (u, o) => {
    if (o && o.method === 'POST') { calls.push({ url: u, body: JSON.parse(o.body) }); return { ok: true }; }
    return { json: async () => (u.includes('promos') ? promos : u.includes('config') ? config : cat) };
  };
  w.scrollTo = () => {};
  w.eval(read('assets/app.js'));
  await sleep(80);
  const $ = (s) => w.document.querySelector(s), $$ = (s) => [...w.document.querySelectorAll(s)];
  const go = async (h) => { w.location.hash = h; await sleep(40); };
  const ls = (k, d) => { const v = w.localStorage.getItem('sp_' + k); return v == null ? d : JSON.parse(v); };
  return { w, $, $$, go, ls, calls, errors };
}
export const product = (o) => ({ i: '1', t: 'Тест', d: 'Опис', p: 100, im: [], s: 1, c: ['Електроніка', 'Кабелі', 'Кабелі USB'], b: '', a: [], ...o });
