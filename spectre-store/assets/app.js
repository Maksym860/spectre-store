'use strict';
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LS = {
  g(k, d) { try { const v = localStorage.getItem('sp_' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  s(k, v) { try { localStorage.setItem('sp_' + k, JSON.stringify(v)); } catch { /* сховище недоступне */ } },
};
const money = (n) => new Intl.NumberFormat('uk-UA', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 }).format(n) + ' ₴';
const rnd = (n) => { const a = new Uint32Array(1); crypto.getRandomValues(a); return (a[0] / 2 ** 32) * n; };
const BONUS_RATE = 0.03, MAX_PAY_BY_BONUS = 0.3, FREE_SHIP = 1500;
const IC = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6"/>',
  heart: '<path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/>',
  wheel: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M12 3v7M12 14v7M3 12h7M14 12h7M5.6 5.6l5 5M13.4 13.4l5 5M18.4 5.6l-5 5M10.6 13.4l-5 5"/>',
  calendar: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4M8 14h2M14 14h2M8 17.5h2"/>',
  truck: '<path d="M1 5h13v11H1zM14 9h4l4 4v3h-8"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
  undo: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  wallet: '<path d="M3 7a2 2 0 0 1 2-2h13v4"/><path d="M3 7v11a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2z"/><circle cx="16.5" cy="14.5" r="1"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  percent: '<path d="M19 5 5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',
  plug: '<path d="M9 2v6M15 2v6M6 8h12v4a6 6 0 0 1-12 0zM12 18v4"/>',
  monitor: '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
  tv: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="m8 2 4 5 4-5"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',
  battery: '<rect x="2" y="7" width="18" height="10" rx="2"/><path d="M22 11v2M6 10v4M10 10v4"/>',
  wifi: '<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1"/>',
  box: '<path d="M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
  home: '<path d="M3 11 12 3l9 8M5 10v10h14V10"/>',
  scale: '<path d="M12 3v18M5 7h14M5 7l-3 8a3 3 0 0 0 6 0zM19 7l-3 8a3 3 0 0 0 6 0zM8 21h8"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
  chevl: '<path d="m15 5-7 7 7 7"/>', chevr: '<path d="m9 5 7 7-7 7"/>',
};
const ico = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || IC.box}</svg>`;
const catIcon = (n) => { n = n.toLowerCase(); return /кабел|роз.єм|адаптер/.test(n) ? 'plug' : /комп|ноутбук|пк/.test(n) ? 'monitor' : /tv|відео|аудіо/.test(n) ? 'tv' : /телефон|смартфон|гаджет/.test(n) ? 'phone' : /батаре|акумул/.test(n) ? 'battery' : /мереж|телеком|зв.язок|wi/.test(n) ? 'wifi' : /електро|освітл|світл/.test(n) ? 'bulb' : 'box'; };
const hydrate = () => { const t = $('#tg'); if (t) t.dataset.i = document.documentElement.dataset.theme === 'light' ? 'moon' : 'sun'; document.querySelectorAll('[data-i]').forEach((e) => { e.innerHTML = ico(e.dataset.i); }); };
const BAN = [
  { i: 'star', c: 'gr1', h: 'Бонуси 3% з кожного замовлення', p: 'Накопичуйте бали та оплачуйте ними до 30% наступної покупки.', a: '#/info/faq', b: 'Як це працює' },
  { i: 'wheel', c: 'gr2', h: 'Колесо фортуни: знижки до −10%', p: 'Одна спроба на добу: бонуси або купон на знижку.', a: '#/wheel', b: 'Крутити колесо' },
  { i: 'calendar', c: 'gr3', h: 'Адвент-календар', p: 'Щодня в грудні новий подарунок: бонуси та купони.', a: '#/advent', b: 'Забрати подарунок' },
  { i: 'truck', c: 'gr4', h: 'Безкоштовна доставка від 1 500 ₴', p: 'Замовляйте на суму від 1 500 ₴, і доставку ми беремо на себе.', a: '#/info/delivery', b: 'Умови доставки' },
  { i: 'wallet', c: 'gr5', h: 'Оплата при отриманні', p: 'Спершу перевірте посилку у відділенні, потім платіть.', a: '#/catalog', b: 'До каталогу' },
  { i: 'percent', c: 'gr6', h: 'Акційні пропозиції', p: 'Вибрані товари зі знижками, поки діє акція.', a: '#/catalog?sale=1', b: 'Дивитись акції' },
];
let slT = 0, slI = 0, PROMOS = [], CFG = {};
const cmp = () => LS.g('cmp', []);
const markSeen = (id) => LS.s('seen', [id, ...LS.g('seen', []).filter((x) => x !== id)].slice(0, 30));
function recs() {
  const sig = new Map(), add = (i, w) => sig.set(i, (sig.get(i) || 0) + w);
  LS.g('seen', []).forEach((i, k) => add(i, 1 / (1 + k * 0.25))); favs().forEach((i) => add(i, 2)); Object.keys(cart()).forEach((i) => add(i, 2));
  LS.g('orders', []).forEach((o) => o.items.forEach((x) => add(x.i, 1.5)));
  const sw = {}, cw = {}, bw = {};
  sig.forEach((w, i) => { const p = BY.get(i); if (!p) return; sw[p.sub] = (sw[p.sub] || 0) + w; cw[p.cat] = (cw[p.cat] || 0) + w; if (p.b) bw[p.b] = (bw[p.b] || 0) + w; });
  if (!Object.keys(sw).length) return [];
  return P.filter((p) => p.s && !sig.has(p.i)).map((p) => ({ p, sc: (sw[p.sub] || 0) * 3 + (cw[p.cat] || 0) + (bw[p.b] || 0) * 0.5 })).filter((x) => x.sc > 0).sort((a, b) => b.sc - a.sc || +b.p.i - +a.p.i).slice(0, 8).map((x) => x.p);
}
function notifyTg(o) {
  const t = CFG.telegram || {};
  const text = `🛒 Нове замовлення ${o.n}\n${o.cust.name}, ${o.cust.phone}\n${o.cust.del}: ${o.cust.city}, ${o.cust.point}\n\n${o.items.map((i) => `• ${i.t} × ${i.q} — ${money(i.p * i.q)}`).join('\n')}\n\nДо сплати: ${money(o.total)} (оплата при отриманні)${o.cust.note ? `\nКоментар: ${o.cust.note}` : ''}`;
  const post = (u, b) => fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).catch(() => {});
  try { if (t.endpoint) post(t.endpoint, { text }); else if (t.botToken && t.chatId) post(`https://api.telegram.org/bot${t.botToken}/sendMessage`, { chat_id: t.chatId, text }); } catch { /* замовлення вже збережене */ }
}
function closeQ() { $('#qv')?.remove(); document.body.style.overflow = ''; }
function quick(id) {
  const p = BY.get(id); if (!p) return; closeQ(); markSeen(id);
  const d = document.createElement('div'); d.className = 'qv'; d.id = 'qv';
  d.innerHTML = `<div class="qb" role="dialog" aria-modal="true" aria-label="${esc(p.t)}"><button class="qx" data-act="qclose" aria-label="Закрити">${ico('close')}</button>
<div class="gal"><div class="big"><img id="qimg" src="${esc(p.im[0] || '')}" alt="${esc(p.t)}"></div>${p.im.length > 1 ? `<div class="th">${p.im.map((u, i) => `<button class="${i ? '' : 'on'}" data-act="qth" data-u="${esc(u)}"><img src="${esc(u)}" alt=""></button>`).join('')}</div>` : ''}</div>
<div class="qi">${tags(p, 1)}<h2>${esc(p.t)}</h2><div class="meta"><span>Артикул: ${esc(p.i)}</span>${p.b ? `<span>Бренд: ${esc(p.b)}</span>` : ''}</div>
<div class="st ${p.s ? '' : 'no'}">${p.s ? 'В наявності' : 'Немає в наявності'}</div><div class="big-pr" style="font-size:28px">${p.o ? `<span class="old">${money(p.o)}</span>` : ''}${money(p.p)}</div>
<p class="desc" style="margin-bottom:14px">${esc(p.d.slice(0, 220))}${p.d.length > 220 ? '…' : ''}</p>
${p.a.length ? `<table class="sp">${p.a.slice(0, 5).map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</table>` : ''}
<div class="buy">${p.s ? `<button class="btn" data-act="add" data-id="${esc(p.i)}">У кошик</button>` : '<button class="btn" disabled>Немає в наявності</button>'}
<button class="ic ${favs().includes(p.i) ? 'on' : ''}" data-act="fav" data-id="${esc(p.i)}" aria-label="В обране">${favs().includes(p.i) ? '♥' : '♡'}</button>
<button class="ic ${cmp().includes(p.i) ? 'on' : ''}" data-act="cmp" data-id="${esc(p.i)}" aria-label="Порівняти">${ico('scale')}</button></div>
<a href="#/product/${esc(p.i)}" style="color:var(--b);font-size:14px">Детальніше про товар →</a></div></div>`;
  document.body.appendChild(d); document.body.style.overflow = 'hidden'; d.querySelector('.qx').focus();
}
const tags = (p, inl) => { const t = []; if (p.o) t.push(`<span class="tag sale">SALE −${Math.round((1 - p.p / p.o) * 100)}%</span>`); if (p._new) t.push('<span class="tag new">НОВИНКА!</span>'); return t.length ? `<div class="tags ${inl ? 'in' : ''}">${t.join('')}</div>` : ''; };
const slide = (i) => { const t = $('#sl .trk'); if (!t) return; slI = (i + BAN.length) % BAN.length; t.style.transform = `translateX(-${slI * 100}%)`; document.querySelectorAll('#sl .dots button').forEach((b, k) => b.classList.toggle('on', k === slI)); };
const startSl = () => { clearInterval(slT); slT = setInterval(() => slide(slI + 1), 5500); };
const io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.06 }) : null;
let P = [], BY = new Map(), curQ = new URLSearchParams(), post = null, spinning = false, pq = 1;

/* ---------- стан ---------- */
const cart = () => LS.g('cart', {});
const favs = () => LS.g('fav', []);
const bonusLog = () => LS.g('bonus', []);
const balance = () => bonusLog().reduce((a, b) => a + b.n, 0);
const addBonus = (n, why) => LS.s('bonus', [{ n, why, ts: Date.now() }, ...bonusLog()]);
const coupons = () => LS.g('cpns', []).filter((c) => !c.used && c.exp > Date.now());
function addCoupon(pct) {
  const code = 'SP' + Math.floor(rnd(36 ** 6)).toString(36).toUpperCase().padStart(6, '0');
  LS.s('cpns', [...LS.g('cpns', []), { code, pct, exp: Date.now() + 14 * 864e5, used: false }]);
  return code;
}
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2400); }
function badges() {
  const n = Object.values(cart()).reduce((a, b) => a + b, 0), f = favs().length;
  document.querySelectorAll('.bc').forEach((e) => { e.textContent = n || ''; });
  document.querySelectorAll('.bf').forEach((e) => { e.textContent = f || ''; });
  const cb = $('#cbar'); if (cb) { const k = cmp().length; cb.innerHTML = ico('scale') + ` Порівняти · ${k}`; cb.classList.toggle('on', k > 0 && !location.hash.startsWith('#/compare')); }
}
const href = (base, q, o = {}) => {
  const x = new URLSearchParams(q);
  for (const k in o) (o[k] === '' || o[k] == null) ? x.delete(k) : x.set(k, o[k]);
  const s = x.toString(); return '#/' + base + (s ? '?' + s : '');
};

/* ---------- розрахунки ---------- */
function lines() { return Object.entries(cart()).map(([id, q]) => ({ p: BY.get(id), q })).filter((l) => l.p); }
function calc(code, useBonus) {
  const L = lines(), sub = L.reduce((a, l) => a + l.p.p * l.q, 0);
  const c = coupons().find((x) => x.code === code);
  const disc = c ? Math.round((sub * c.pct) / 100) : 0;
  const base = sub - disc;
  const bon = useBonus ? Math.min(balance(), Math.floor(base * MAX_PAY_BY_BONUS)) : 0;
  return { L, sub, c, disc, bon, total: base - bon };
}

/* ---------- компоненти ---------- */
const Card = (p) => `<article class="card ${p.s ? '' : 'out'}">${tags(p)}
<a class="ph" href="#/product/${esc(p.i)}"><img loading="lazy" src="${esc(p.im[0] || '')}" alt="${esc(p.t)}"></a>
<div class="qa"><button class="${cmp().includes(p.i) ? 'on' : ''}" data-act="cmp" data-id="${esc(p.i)}" aria-label="Порівняти" title="Порівняти">${ico('scale')}</button><button data-act="qv" data-id="${esc(p.i)}" aria-label="Швидкий перегляд" title="Швидкий перегляд">${ico('eye')}</button></div>
<div class="cb"><a class="t" href="#/product/${esc(p.i)}">${esc(p.t)}</a>
<div class="row"><b class="pr">${p.o ? `<s>${money(p.o)}</s>` : ''}${money(p.p)}</b>
<button class="ic ${favs().includes(p.i) ? 'on' : ''}" data-act="fav" data-id="${esc(p.i)}" aria-label="В обране">${favs().includes(p.i) ? '♥' : '♡'}</button></div>
${p.s ? `<button class="btn sm" data-act="add" data-id="${esc(p.i)}">У кошик</button>` : '<span class="na">Немає в наявності</span>'}</div></article>`;
const Grid = (L, v) => `<div class="grid ${v === 'list' ? 'list' : ''}">${L.map(Card).join('')}</div>`;
const Empty = (h, t, link = '#/catalog', b = 'Перейти до каталогу') => `<div class="empty"><h3>${h}</h3><p>${t}</p><a class="btn" href="${link}">${b}</a></div>`;
const count = (L, f) => Object.entries(L.reduce((m, p) => ((m[f(p)] = (m[f(p)] || 0) + 1), m), {})).sort((a, b) => b[1] - a[1]);

/* ---------- сторінки ---------- */
function Home() {
  document.title = 'Spectre — інтернет-магазин електроніки та аксесуарів';
  const ins = P.filter((p) => p.s);
  const pop = [...ins].sort((a, b) => b.im.length - a.im.length).slice(0, 8);
  const nw = [...ins].sort((a, b) => +b.i - +a.i).slice(0, 4);
  const sale = P.filter((p) => p.o).sort((a, b) => b.s - a.s).slice(0, 8);
  const cats = count(P, (p) => p.cat), rc = recs();
  post = () => { slide(0); startSl(); const el = $('#sl'); el.onmouseenter = () => clearInterval(slT); el.onmouseleave = startSl; };
  return `<div class="w"><div class="home"><aside class="side"><h3>${ico('grid')} Усі категорії</h3><div class="sl-list">${cats.map(([c, n]) => `<a class="sc" href="${href('catalog', '', { cat: c })}">${ico(catIcon(c))}<span>${esc(c)}</span><i>${n}</i></a>`).join('')}</div><a class="sc all" href="#/catalog">${ico('box')}<span>Усі товари</span><i>${P.length}</i></a></aside>
<div class="mainc"><div class="sl" id="sl"><div class="trk">${BAN.map((b) => `<article class="slide ${b.c}"><div class="sx"><h2>${b.h}</h2><p>${b.p}</p><a class="btn" href="${b.a}">${b.b}</a></div><div class="sv">${ico(b.i)}</div></article>`).join('')}</div>
<button class="ar l" data-act="sl" data-d="-1" aria-label="Назад">${ico('chevl')}</button><button class="ar r" data-act="sl" data-d="1" aria-label="Далі">${ico('chevr')}</button>
<div class="dots">${BAN.map((_, k) => `<button data-act="sd" data-d="${k}" aria-label="Слайд ${k + 1}"></button>`).join('')}</div></div>
<div class="perks">${[['truck', 'Нова пошта та Укрпошта'], ['wallet', 'Оплата при отриманні'], ['star', 'Бонуси 3% з покупки'], ['undo', 'Повернення 14 днів']].map(([i, t]) => `<div class="perk">${ico(i)}<span>${t}</span></div>`).join('')}</div></div></div>
<section class="sec promo"><a class="pr2 a" href="#/wheel"><div><h3>Колесо фортуни</h3><p>Раз на добу: бонуси або знижка на наступне замовлення.</p><span class="btn sm">Крутити</span></div><div class="mw"></div></a>
<a class="pr2 b" href="#/advent"><div><h3>Адвент-календар</h3><p>Новий подарунок щодня в грудні: бонуси та купони.</p><span class="btn sm">Відкрити</span></div><div class="mc">${'<i></i>'.repeat(24)}</div></a></section>
${rc.length ? `<section class="sec"><div class="sh"><h2>${ico('sparkle')} Рекомендуємо вам</h2><span class="sub">На основі ваших переглядів</span></div>${Grid(rc)}</section>` : ''}
${sale.length ? `<section class="sec"><div class="sh"><h2>${ico('percent')} Акції</h2><a href="#/catalog?sale=1">Усі акційні товари</a></div><div class="deals">${PROMOS.map((x) => `<a class="deal" href="#/catalog?sale=1"><b>−${x.pct}%</b><span><strong>${esc(x.title)}</strong>${esc(x.text || '')}${x.until ? `<em>до ${new Date(x.until + 'T12:00:00').toLocaleDateString('uk-UA', { day: 'numeric', month: 'long' })}</em>` : ''}</span></a>`).join('')}</div>${Grid(sale)}</section>` : ''}
${pop.length ? `<section class="sec"><div class="sh"><h2>Популярне</h2><a href="#/catalog">Дивитись усе</a></div>${Grid(pop)}</section>` : ''}
${nw.length ? `<section class="sec"><div class="sh"><h2>Новинки</h2></div>${Grid(nw)}</section>` : ''}</div>`;
}

function Catalog(s, q) {
  curQ = q; const g = (k) => q.get(k) || '';
  const txt = g('q').toLowerCase().trim(), cat = g('cat'), sub = g('sub'), sort = g('sort') || 'rel', stock = g('stock') === '1', sale = g('sale') === '1';
  const mn = +g('min') || 0, mx = +g('max') || Infinity, per = [24, 48, 96].includes(+g('n')) ? +g('n') : 24, pg = Math.max(1, +g('p') || 1), v = g('v');
  let L = P;
  if (txt) { const w = txt.split(/\s+/); L = L.filter((p) => w.every((x) => p._s.includes(x))); }
  const cc = count(L, (p) => p.cat);
  if (cat) L = L.filter((p) => p.cat === cat);
  const sc = cat ? count(L, (p) => p.sub).filter(([n]) => n !== cat) : [];
  if (sub) L = L.filter((p) => p.sub === sub);
  if (stock) L = L.filter((p) => p.s);
  if (sale) L = L.filter((p) => p.o);
  L = L.filter((p) => p.p >= mn && p.p <= mx);
  const cmp = { rel: (a, b) => b.s - a.s, pa: (a, b) => a.p - b.p, pd: (a, b) => b.p - a.p, nm: (a, b) => a.t.localeCompare(b.t, 'uk') }[sort] || (() => 0);
  L = [...L].sort(cmp);
  const pages = Math.max(1, Math.ceil(L.length / per)), cur = Math.min(pg, pages), view = L.slice((cur - 1) * per, cur * per);
  const title = txt ? `Пошук: «${esc(g('q'))}»` : esc(sub || cat || (sale ? 'Акційні товари' : 'Усі товари'));
  document.title = `${title.replace(/&[^;]+;/g, '')} — Spectre`;
  const nums = []; for (let i = 1; i <= pages; i++) if (i === 1 || i === pages || Math.abs(i - cur) <= 2) nums.push(i);
  const pgn = nums.map((n, i) => `${i && n - nums[i - 1] > 1 ? '<span>…</span>' : ''}<a class="${n === cur ? 'on' : ''}" href="${href('catalog', q, { p: n > 1 ? n : '' })}">${n}</a>`).join('');
  return `<div class="w"><div class="crumbs"><a href="#/">Головна</a> / <a href="#/catalog">Каталог</a>${cat ? ` / <a href="${href('catalog', '', { cat })}">${esc(cat)}</a>` : ''}</div>
<div class="pg"><aside class="fl"><div><h4>Категорії</h4><a class="c ${cat ? '' : 'on'}" href="${href('catalog', q, { cat: '', sub: '', p: '' })}">Усі <i></i></a>
${cc.map(([n, c]) => `<a class="c ${n === cat ? 'on' : ''}" href="${href('catalog', q, { cat: n, sub: '', p: '' })}">${ico(catIcon(n))}<span>${esc(n)}</span><i>${c}</i></a>${n === cat ? sc.map(([m, k]) => `<a class="c sub ${m === sub ? 'on' : ''}" href="${href('catalog', q, { sub: m, p: '' })}"><span>${esc(m)}</span><i>${k}</i></a>`).join('') : ''}`).join('')}</div>
<div><h4>Ціна, ₴</h4><div class="row"><input type="number" min="0" placeholder="від" data-f="min" value="${g('min')}"><input type="number" min="0" placeholder="до" data-f="max" value="${g('max')}"></div></div>
<label class="chk" style="display:flex;gap:10px;align-items:center"><input type="checkbox" data-f="stock" ${stock ? 'checked' : ''}> Лише в наявності</label>
<label class="chk" style="display:flex;gap:10px;align-items:center"><input type="checkbox" data-f="sale" ${sale ? 'checked' : ''}> Лише акційні</label></aside>
<section><div class="tb"><h2 style="font-size:22px">${title} <small style="color:var(--mut);font-family:var(--r);font-size:14px;font-weight:400">знайдено ${L.length}</small></h2>
<div class="row"><select data-f="sort" aria-label="Сортування"><option value="rel">Спочатку в наявності</option><option value="pa" ${sort === 'pa' ? 'selected' : ''}>Від дешевих</option><option value="pd" ${sort === 'pd' ? 'selected' : ''}>Від дорогих</option><option value="nm" ${sort === 'nm' ? 'selected' : ''}>За назвою</option></select>
<select data-f="n" aria-label="На сторінці">${[24, 48, 96].map((n) => `<option ${n === per ? 'selected' : ''}>${n}</option>`).join('')}</select>
<button class="btn2 sm" data-act="view">${v === 'list' ? 'Сітка' : 'Список'}</button></div></div>
${view.length ? Grid(view, v) : Empty('Нічого не знайдено', 'Спробуйте змінити запит або прибрати фільтри.')}
${pages > 1 ? `<nav class="pgn">${pgn}</nav>` : ''}</section></div></div>`;
}

function Product(s) {
  const p = BY.get(s[1]); if (!p) return `<div class="w">${Empty('Товар не знайдено', 'Можливо, його вже немає в каталозі.')}</div>`;
  document.title = `${p.t} — Spectre`; pq = 1;
  const seen = LS.g('seen', []).filter((x) => x !== p.i); markSeen(p.i);
  const rel = P.filter((x) => x.sub === p.sub && x.i !== p.i && x.s).slice(0, 4);
  const sn = seen.map((i) => BY.get(i)).filter(Boolean).slice(0, 4);
  const at = p.a.length ? `<table class="sp">${p.a.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</table>` : '';
  return `<div class="w"><div class="crumbs"><a href="#/">Головна</a> / <a href="${href('catalog', '', { cat: p.cat })}">${esc(p.cat)}</a>${p.sub !== p.cat ? ` / <a href="${href('catalog', '', { cat: p.cat, sub: p.sub })}">${esc(p.sub)}</a>` : ''}</div>
<div class="pp"><div class="gal"><div class="big"><img id="bigimg" src="${esc(p.im[0] || '')}" alt="${esc(p.t)}"></div>
${p.im.length > 1 ? `<div class="th">${p.im.map((u, i) => `<button class="${i ? '' : 'on'}" data-act="th" data-u="${esc(u)}"><img loading="lazy" src="${esc(u)}" alt=""></button>`).join('')}</div>` : ''}</div>
<div>${tags(p, 1)}<h1>${esc(p.t)}</h1><div class="meta"><span>Артикул: ${esc(p.i)}</span>${p.b ? `<span>Бренд: ${esc(p.b)}</span>` : ''}</div>
<div class="st ${p.s ? '' : 'no'}">${p.s ? 'В наявності' : 'Немає в наявності'}</div>
<div class="big-pr">${p.o ? `<span class="old">${money(p.o)}</span>` : ''}${money(p.p)}</div>
<p style="color:var(--mut);font-size:14px">Бонусів за покупку: ${Math.floor(p.p * BONUS_RATE)}</p>
${p.s ? `<div class="buy"><div class="qty"><button data-act="pq" data-d="-1">−</button><span id="pq">1</span><button data-act="pq" data-d="1">+</button></div>
<button class="btn" data-act="buy" data-id="${esc(p.i)}">Купити</button><button class="btn2" data-act="addq" data-id="${esc(p.i)}">Додати в кошик</button>` : '<div class="buy"><button class="btn" disabled>Немає в наявності</button>'}
<button class="btn2" data-act="fav" data-id="${esc(p.i)}">${favs().includes(p.i) ? '♥ В обраному' : '♡ В обране'}</button><button class="btn2" data-act="cmp" data-id="${esc(p.i)}">${ico('scale')} ${cmp().includes(p.i) ? 'У порівнянні' : 'Порівняти'}</button></div>
<div class="info"><div><b>Доставка:</b> Нова пошта (відділення, поштомат, кур'єр), Укрпошта</div><div><b>Оплата:</b> при отриманні</div><div><b>Повернення:</b> протягом 14 днів згідно із законодавством</div></div></div></div>
<div class="tabs"><h2 style="font-size:22px;margin-bottom:14px">Опис</h2><p class="desc">${esc(p.d)}</p>${at ? `<h2 style="font-size:22px;margin-bottom:14px">Характеристики</h2>${at}` : ''}</div>
${rel.length ? `<section class="sec"><div class="sh"><h2>Схожі товари</h2></div>${Grid(rel)}</section>` : ''}
${sn.length ? `<section class="sec"><div class="sh"><h2>Ви переглядали</h2></div>${Grid(sn)}</section>` : ''}</div>`;
}

function Cart() {
  document.title = 'Кошик — Spectre';
  const code = LS.g('cc', ''), t = calc(code, false);
  if (!t.L.length) return `<div class="w" style="padding-top:32px"><h1 style="font-size:28px;margin-bottom:20px">Кошик</h1>${Empty('Кошик порожній', 'Додайте товари з каталогу.')}</div>`;
  const cp = coupons();
  return `<div class="w"><div class="two"><div><h1 style="font-size:28px;margin-bottom:20px">Кошик</h1>
${t.L.map(({ p, q }) => `<div class="line"><a href="#/product/${esc(p.i)}"><img src="${esc(p.im[0] || '')}" alt=""></a><div><a class="t" href="#/product/${esc(p.i)}">${esc(p.t)}</a><div style="color:var(--mut);font-size:13px;margin-top:4px">${money(p.p)} за шт.</div></div>
<div class="rt"><b class="pr">${money(p.p * q)}</b><div class="qty"><button data-act="dec" data-id="${esc(p.i)}">−</button><span>${q}</span><button data-act="inc" data-id="${esc(p.i)}">+</button></div><button class="ic" data-act="rm" data-id="${esc(p.i)}" style="font-size:14px;width:auto">Видалити</button></div></div>`).join('')}</div>
<aside class="sum"><h3 style="font-size:16px">Разом</h3>
${cp.length ? `<label class="fm"><span style="color:var(--mut);font-size:14px">Купон</span><select data-act="cpn"><option value="">Без купона</option>${cp.map((c) => `<option value="${c.code}" ${c.code === code ? 'selected' : ''}>−${c.pct}% · ${c.code}</option>`).join('')}</select></label>` : ''}
<div class="r"><span>Товари</span><span>${money(t.sub)}</span></div>${t.disc ? `<div class="r"><span>Знижка</span><span>−${money(t.disc)}</span></div>` : ''}
<div class="r t2"><span>До сплати</span><span>${money(t.total)}</span></div><a class="btn full" href="#/checkout">Оформити замовлення</a></aside></div></div>`;
}

const DEL = { npb: ['Нова пошта — відділення або поштомат', 'Місто', 'Номер відділення або поштомата'], npc: ["Нова пошта — кур'єр", 'Місто', 'Вулиця, будинок, квартира'], up: ['Укрпошта', 'Місто', 'Індекс і адреса відділення'] };
function sumHtml() {
  const t = calc(LS.g('cc', ''), $('#ub')?.checked), bal = balance();
  return `<h3 style="font-size:16px">Ваше замовлення</h3>${t.L.map(({ p, q }) => `<div class="r"><span>${esc(p.t.slice(0, 34))}${p.t.length > 34 ? '…' : ''} × ${q}</span><span>${money(p.p * q)}</span></div>`).join('')}
<div class="r"><span>Товари</span><span>${money(t.sub)}</span></div>${t.disc ? `<div class="r"><span>Купон −${t.c.pct}%</span><span>−${money(t.disc)}</span></div>` : ''}${t.bon ? `<div class="r"><span>Оплата бонусами</span><span>−${money(t.bon)}</span></div>` : ''}
<div class="r"><span>Доставка</span><span>${t.sub - t.disc >= FREE_SHIP ? 'Безкоштовно' : 'за тарифами перевізника'}</span></div><div class="r t2"><span>До сплати</span><span>${money(t.total)}</span></div>
<button class="btn full" data-act="order">Підтвердити замовлення</button><p style="font-size:13px;color:var(--mut)">Оплата при отриманні. Бонусів за це замовлення: ${Math.floor(t.total * BONUS_RATE)}${bal ? `. На рахунку ${bal}` : ''}.</p>`;
}
function Checkout() {
  document.title = 'Оформлення замовлення — Spectre';
  if (!lines().length) return `<div class="w" style="padding-top:32px">${Empty('Кошик порожній', 'Спочатку додайте товари.')}</div>`;
  const pr = LS.g('profile', {}), bal = balance();
  return `<div class="w"><div class="two"><form class="fm" id="co" novalidate><h1 style="font-size:28px">Оформлення замовлення</h1>
<div class="box fm"><h3>Контакти</h3><div class="g2"><label>Ім'я та прізвище<input name="name" required autocomplete="name" value="${esc(pr.name)}"></label><label>Телефон<input name="phone" type="tel" required autocomplete="tel" placeholder="+380" value="${esc(pr.phone)}"></label></div></div>
<div class="box fm"><h3>Доставка</h3><label>Спосіб<select name="del" id="del">${Object.entries(DEL).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('')}</select></label>
<div class="g2"><label>Населений пункт<input name="city" required value="${esc(pr.city)}"></label><label id="ptl"><span id="ptt">${DEL.npb[2]}</span><input name="point" required></label></div></div>
<div class="box fm"><h3>Оплата</h3><label class="chk"><input type="radio" checked> Оплата при отриманні</label></div>
${bal ? `<div class="box fm"><label class="chk"><input type="checkbox" id="ub"> Оплатити бонусами (на рахунку ${bal}, до ${MAX_PAY_BY_BONUS * 100}% замовлення)</label></div>` : ''}
<div class="box fm"><label>Коментар до замовлення<textarea name="note" rows="3"></textarea></label></div><p id="err" style="color:#ff7a8c"></p></form>
<aside class="sum" id="sum">${sumHtml()}</aside></div></div>`;
}
function Done(s) {
  const o = LS.g('orders', []).find((x) => x.n === s[1]); document.title = 'Замовлення оформлено — Spectre';
  if (!o) return `<div class="w">${Empty('Замовлення не знайдено', 'Перегляньте історію у кабінеті.', '#/account', 'Кабінет')}</div>`;
  return `<div class="w ok"><img src="assets/logo-mark.png" alt="" style="height:90px;margin:0 auto"><h1>Дякуємо, ${esc(o.cust.name.split(' ')[0])}!</h1><div class="no">№ ${esc(o.n)}</div>
<p style="color:var(--mut);max-width:50ch;margin:12px auto 24px">Замовлення оформлено. Сума до сплати при отриманні — ${money(o.total)}.${o.earn ? ` Нараховано ${o.earn} бонусів.` : ''}</p><a class="btn" href="#/catalog">Продовжити покупки</a> <a class="btn2" href="#/account">Мої замовлення</a></div>`;
}

function Compare(s, q) {
  document.title = 'Порівняння товарів — Spectre';
  const L = cmp().map((i) => BY.get(i)).filter(Boolean), diff = q.get('d') === '1';
  if (!L.length) return `<div class="w" style="padding-top:32px"><h1 style="font-size:28px;margin-bottom:20px">Порівняння товарів</h1>${Empty('Немає товарів для порівняння', 'Натискайте іконку терезів на картках товарів, щоб додати до 4 позицій.')}</div>`;
  const names = [...new Set(L.flatMap((p) => p.a.map((x) => x[0])))], val = (p, n) => (p.a.find((x) => x[0] === n) || [])[1] || '—';
  const rows = [['Ціна', (p) => money(p.p)], ['Наявність', (p) => (p.s ? 'В наявності' : 'Немає')], ['Бренд', (p) => p.b || '—'], ['Артикул', (p) => p.i], ...names.map((n) => [n, (p) => val(p, n)])];
  const body = rows.map(([n, f]) => { const v = L.map(f), same = v.every((x) => x === v[0]); return diff && same ? '' : `<tr class="${same ? '' : 'df'}"><th>${esc(n)}</th>${v.map((x) => `<td>${esc(x)}</td>`).join('')}</tr>`; }).join('');
  return `<div class="w" style="padding-top:32px"><div class="tb"><h1 style="font-size:28px">Порівняння товарів</h1><div class="row"><label class="chk" style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-act="cmpd" ${diff ? 'checked' : ''}> Лише відмінності</label><button class="btn2 sm" data-act="cmpclr">Очистити</button></div></div>
<div class="cwrap"><table class="cmp"><thead><tr><th></th>${L.map((p) => `<td><button class="ic cx" data-act="cmp" data-id="${esc(p.i)}" aria-label="Прибрати">${ico('close')}</button><a href="#/product/${esc(p.i)}"><img src="${esc(p.im[0] || '')}" alt=""></a><a class="t" href="#/product/${esc(p.i)}">${esc(p.t)}</a>${p.s ? `<button class="btn sm" data-act="add" data-id="${esc(p.i)}">У кошик</button>` : '<span class="na">Немає в наявності</span>'}</td>`).join('')}</tr></thead><tbody>${body || '<tr><td colspan="9" style="padding:20px;color:var(--mut)">Усі характеристики однакові.</td></tr>'}</tbody></table></div></div>`;
}
function Fav() {
  document.title = 'Обране — Spectre'; const L = favs().map((i) => BY.get(i)).filter(Boolean);
  return `<div class="w" style="padding-top:32px"><h1 style="font-size:28px;margin-bottom:20px">Обране</h1>${L.length ? Grid(L) : Empty('Обране порожнє', 'Натискайте ♡ на картках товарів.')}</div>`;
}
function Account() {
  document.title = 'Кабінет — Spectre'; const pr = LS.g('profile', {}), os = LS.g('orders', []), log = bonusLog(), cp = coupons();
  return `<div class="w" style="padding-top:32px"><h1 style="font-size:28px;margin-bottom:20px">Особистий кабінет</h1>
<div class="two" style="padding-top:0"><div><div class="box"><h3>Замовлення</h3>${os.length ? os.map((o) => `<div class="line" style="grid-template-columns:1fr auto"><div><b>№ ${esc(o.n)}</b> <span style="color:var(--mut);font-size:13px">${new Date(o.ts).toLocaleDateString('uk-UA')} · ${esc(o.status)}</span>
<div style="font-size:14px;color:var(--mut);margin-top:4px">${o.items.map((i) => `${esc(i.t.slice(0, 40))} × ${i.q}`).join('<br>')}</div></div><div class="rt"><b class="pr">${money(o.total)}</b><button class="btn2 sm" data-act="reorder" data-n="${esc(o.n)}">Повторити</button></div></div>`).join('') : '<p style="color:var(--mut)">Замовлень ще немає.</p>'}</div>
<div class="box"><h3>Історія бонусів</h3>${log.length ? log.slice(0, 12).map((l) => `<div class="row" style="padding:4px 0"><span>${esc(l.why)}</span><b style="color:${l.n > 0 ? 'var(--c)' : '#ff7a8c'}">${l.n > 0 ? '+' : ''}${l.n}</b></div>`).join('') : '<p style="color:var(--mut)">Поки порожньо. Крутіть колесо або робіть покупки.</p>'}</div></div>
<aside><div class="box"><h3>Бонусний рахунок</h3><div class="big-pr">${balance()}</div><p style="color:var(--mut);font-size:14px">1 бонус = 1 ₴. Нараховуємо 3% від суми замовлення, оплатити бонусами можна до 30%.</p></div>
<div class="box"><h3>Мої купони</h3>${cp.length ? cp.map((c) => `<span class="cp">−${c.pct}% · ${c.code}</span>`).join('') : '<p style="color:var(--mut);font-size:14px">Купонів немає. Їх дає <a href="#/wheel" style="text-decoration:underline">колесо фортуни</a>.</p>'}</div>
<form class="box fm" id="pf"><h3>Особисті дані</h3><label>Ім'я<input name="name" value="${esc(pr.name)}"></label><label>Телефон<input name="phone" type="tel" value="${esc(pr.phone)}"></label><label>Місто<input name="city" value="${esc(pr.city)}"></label><button class="btn sm">Зберегти</button></form></aside></div></div>`;
}

/* ---------- колесо ---------- */
const SEC = [{ l: '+20', k: 'b', v: 20, w: 26 }, { l: '−5%', k: 'c', v: 5, w: 18 }, { l: '+50', k: 'b', v: 50, w: 14 }, { l: 'Ще раз', k: 'n', w: 16 }, { l: '−10%', k: 'c', v: 10, w: 8 }, { l: '+10', k: 'b', v: 10, w: 12 }, { l: '+100', k: 'b', v: 100, w: 4 }, { l: '−7%', k: 'c', v: 7, w: 10 }];
const COL = ['#7a2fe0', '#4458e8', '#0e93b3', '#b13fe0'];
function Wheel() {
  document.title = 'Колесо фортуни — Spectre';
  const left = (LS.g('wheel', 0) + 864e5) - Date.now(), ok = left <= 0;
  post = () => {
    const c = $('#wc'), x = c.getContext('2d'), R = c.width / 2, A = (Math.PI * 2) / SEC.length;
    SEC.forEach((s, i) => {
      const a0 = -Math.PI / 2 + i * A - A / 2;
      x.beginPath(); x.moveTo(R, R); x.arc(R, R, R - 4, a0, a0 + A); x.fillStyle = COL[i % 4]; x.fill(); x.strokeStyle = '#090a12'; x.lineWidth = 3; x.stroke();
      const fl = i * A > Math.PI / 2 && i * A < Math.PI * 1.5, two = s.k === 'b';
      x.save(); x.translate(R, R); x.rotate(i * A + (fl ? Math.PI : 0)); x.fillStyle = '#fff'; x.textAlign = 'center';
      x.font = '600 36px Unbounded, sans-serif'; x.fillText(s.l, 0, fl ? R - (two ? 100 : 78) : -R + 74);
      if (two) { x.font = '500 21px Onest, sans-serif'; x.fillText('бонусних балів', 0, fl ? R - 72 : -R + 104); } x.restore();
    });
    x.beginPath(); x.arc(R, R, 34, 0, 7); x.fillStyle = '#090a12'; x.fill();
  };
  return `<div class="w"><div class="wh"><div class="wheel"><canvas id="wc" width="800" height="800" role="img" aria-label="Колесо фортуни"></canvas></div>
<div><h1 style="font-size:clamp(26px,3.6vw,40px)">Колесо фортуни</h1><p style="color:var(--mut);margin:14px 0 22px;max-width:44ch">Одна спроба на добу. Виграш — бонуси на рахунок або купон на знижку, який діє 14 днів.</p>
<button class="btn" id="spin" data-act="spin" ${ok ? '' : 'disabled'}>${ok ? 'Крутити' : 'Наступна спроба через ' + Math.ceil(left / 36e5) + ' год'}</button><div class="res" id="res" aria-live="polite"></div></div></div></div>`;
}
function spin() {
  if (spinning || Date.now() - LS.g('wheel', 0) < 864e5) return;
  spinning = true; LS.s('wheel', Date.now());
  const tot = SEC.reduce((a, s) => a + s.w, 0); let r = rnd(tot), k = 0;
  for (; k < SEC.length; k++) { r -= SEC[k].w; if (r < 0) break; }
  k = Math.min(k, SEC.length - 1); const s = SEC[k], A = 360 / SEC.length;
  let msg;
  if (s.k === 'b') { addBonus(s.v, 'Колесо фортуни'); msg = `+${s.v} бонусів на рахунок!`; }
  else if (s.k === 'c') { msg = `Купон −${s.v}%: ${addCoupon(s.v)}. Він у кошику та в кабінеті.`; }
  else msg = 'Цього разу без призу. Приходьте завтра!';
  $('#spin').disabled = true;
  $('#wc').style.transform = `rotate(${360 * 6 + (360 - k * A) + (rnd(0.6) - 0.3) * A}deg)`;
  setTimeout(() => { $('#res').textContent = msg; $('#spin').textContent = 'Наступна спроба через 24 год'; spinning = false; badges(); }, 5400);
}

/* ---------- адвент ---------- */
const advReward = (d) => ({ bonus: d % 6 === 0 ? 60 : 10 + (d % 5) * 5, coupon: d === 12 || d === 24 ? 10 : 0 });
function Advent() {
  document.title = 'Адвент-календар — Spectre';
  const now = new Date(), y = now.getFullYear(), m = now.getMonth(), td = now.getDate(), cl = LS.g('adv', {});
  const head = '<h1 style="font-size:clamp(26px,3.6vw,40px)">Адвент-календар</h1>';
  if (m !== 11) return `<div class="w" style="padding-top:36px">${head}<p style="color:var(--mut);margin:14px 0 24px;max-width:50ch">Календар відкриється 1 грудня: кожного дня до 24-го — подарунок на бонусний рахунок, а 12-го й 24-го ще й купон −10%.</p><a class="btn" href="#/wheel">Тим часом — колесо фортуни</a></div>`;
  return `<div class="w" style="padding-top:36px">${head}<p style="color:var(--mut);margin:14px 0 24px;max-width:56ch">Подарунок можна забрати тільки в день, що відповідає дате. Пропущені дні не повертаються.</p>
<div class="adv">${Array.from({ length: 24 }, (_, i) => i + 1).map((d) => {
    const got = cl[y + '-' + d], r = advReward(d);
    const st = got ? 'got' : d === td ? 'today' : d < td || td > 24 ? 'miss' : '';
    return `<button class="dy ${st}" ${st === 'today' ? `data-act="claim" data-d="${d}"` : 'disabled'} aria-label="День ${d}">${d}<small>${got ? got : st === 'today' ? 'Забрати' : d > td ? 'Скоро' : 'Пропущено'}</small></button>`;
  }).join('')}</div></div>`;
}
function claim(d) {
  const y = new Date().getFullYear(), cl = LS.g('adv', {}), r = advReward(d);
  if (cl[y + '-' + d] || d !== new Date().getDate()) return;
  addBonus(r.bonus, `Адвент-календар, ${d} грудня`); let t = `+${r.bonus}`;
  if (r.coupon) { toast(`Купон −${r.coupon}%: ${addCoupon(r.coupon)}`); t += ' + купон'; } else toast(`+${r.bonus} бонусів на рахунок`);
  cl[y + '-' + d] = t; LS.s('adv', cl); route();
}

/* ---------- інформаційні сторінки ---------- */
const MAIL = 'maxlapajr2@gmail.com';
const INFO = {
  delivery: ['Оплата і доставка', `<h3>Доставка</h3><ul><li>Нова пошта: у відділення, поштомат або кур'єром за адресою.</li><li>Укрпошта: у відділення.</li></ul><p>Вартість доставки визначається тарифами перевізника і сплачується при отриманні.</p><h3>Оплата</h3><p>Оплата при отриманні: ви перевіряєте посилку у відділенні й платите там.</p>`],
  warranty: ['Гарантія та повернення', `<h3>Повернення</h3><p>Ви можете повернути товар належної якості протягом 14 днів після отримання, якщо він не був у використанні, збережено товарний вигляд, упаковку та споживчі властивості. Це право передбачене Законом України «Про захист прав споживачів».</p><h3>Гарантія</h3><p>Умови гарантії на конкретний товар залежать від виробника й вказуються під час замовлення. З питань гарантійних випадків пишіть на <a href="mailto:${MAIL}">${MAIL}</a>.</p>`],
  about: ['Про магазин', `<p>Spectre — інтернет-магазин електроніки та аксесуарів: кабелі, перехідники, зарядні пристрої, мережеве обладнання, комплектуючі для ПК. Ми додаємо до кожного товару повний опис і характеристики, щоб ви обирали без здогадок.</p><p>З кожного замовлення ви отримуєте бонуси, а колесо фортуни й адвент-календар щодня дають шанс на додаткову знижку.</p>`],
  contacts: ['Контакти', `<p>Електронна пошта: <a href="mailto:${MAIL}">${MAIL}</a></p><p>Номер замовлення вказуйте у листі, так відповімо швидше.</p>`],
  faq: ['Часті запитання', `<h3>Як оплатити замовлення?</h3><p>При отриманні, у відділенні перевізника.</p><h3>Як працюють бонуси?</h3><p>3% від суми кожного замовлення стають бонусами. 1 бонус = 1 ₴, ними можна оплатити до 30% наступного замовлення.</p><h3>Як працює колесо фортуни?</h3><p>Одна спроба на добу. Виграш: бонуси або купон на знижку на 14 днів.</p><h3>Чи можна оформити замовлення без реєстрації?</h3><p>Так, потрібні лише ім'я, телефон і дані для доставки.</p>`],
  privacy: ['Політика конфіденційності', `<p>Ми збираємо лише дані, потрібні для виконання замовлення: ім'я, телефон, місто та адресу доставки. Кошик, обране, бонуси й історія замовлень зберігаються у вашому браузері і не передаються третім особам.</p><p>Щоб видалити ці дані, очистіть дані сайту в налаштуваннях браузера. Питання: <a href="mailto:${MAIL}">${MAIL}</a>.</p>`],
  terms: ['Умови використання сайту', `<p>Користуючись сайтом, ви погоджуєтесь з цими умовами. Інформація про товари, ціни й наявність може змінюватися, актуальні дані — на сторінці товару на момент оформлення замовлення. Бонуси, купони та призи колеса фортуни не мають грошової вартості поза магазином, не обмінюються на готівку й діють у межах строків, вказаних у кабінеті.</p>`],
  offer: ['Публічна оферта', `<p>Розміщення на сайті товарів із цінами є публічною пропозицією укласти договір купівлі-продажу. Договір вважається укладеним з моменту підтвердження замовлення покупцем. Оплата здійснюється при отриманні товару. Права й обов'язки сторін визначаються законодавством України.</p>`],
};
function Info(s) { const [t, h] = INFO[s[1]] || INFO.about; document.title = `${t} — Spectre`; return `<div class="w prose"><h1>${t}</h1>${h}</div>`; }

/* ---------- роутер ---------- */
function route() {
  const [path, qs] = (location.hash.slice(1) || '/').split('?'), q = new URLSearchParams(qs || ''), s = path.split('/').filter(Boolean);
  const V = { compare: Compare, catalog: Catalog, product: Product, cart: Cart, checkout: Checkout, done: Done, account: Account, wheel: Wheel, advent: Advent, info: Info, fav: Fav }, v = s[0] || 'home';
  post = null; curQ = q; clearInterval(slT); closeQ();
  $('#app').innerHTML = (V[v] || Home)(s, q);
  document.querySelectorAll('.nv a,.bn a').forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#/' + (s[0] || '')));
  hydrate(); document.querySelectorAll('.sec,.perks').forEach((e) => { e.classList.add('rv'); io ? io.observe(e) : e.classList.add('in'); });
  if (post) post(); window.scrollTo(0, 0); badges();
}
function doOrder() {
  const f = $('#co'), d = Object.fromEntries(new FormData(f)), err = $('#err');
  if ((d.name || '').trim().length < 2) return (err.textContent = "Вкажіть ім'я та прізвище.");
  if ((d.phone || '').replace(/\D/g, '').length < 10) return (err.textContent = 'Вкажіть коректний номер телефону.');
  if (!(d.city || '').trim() || !(d.point || '').trim()) return (err.textContent = 'Вкажіть населений пункт і місце отримання.');
  const code = LS.g('cc', ''), t = calc(code, $('#ub')?.checked), n = 'SP-' + Date.now().toString(36).toUpperCase().slice(-6), earn = Math.floor(t.total * BONUS_RATE);
  if (t.bon) addBonus(-t.bon, `Оплата замовлення ${n}`);
  if (earn) addBonus(earn, `Замовлення ${n}`);
  if (t.c) LS.s('cpns', LS.g('cpns', []).map((c) => (c.code === t.c.code ? { ...c, used: true } : c)));
  const order = { n, ts: Date.now(), status: 'Нове', items: t.L.map(({ p, q }) => ({ i: p.i, t: p.t, p: p.p, q })), sub: t.sub, disc: t.disc, bon: t.bon, total: t.total, earn,
    cust: { name: d.name.trim(), phone: d.phone.trim(), city: d.city.trim(), del: DEL[d.del][0], point: d.point.trim(), note: (d.note || '').trim() } };
  LS.s('orders', [order, ...LS.g('orders', [])]); notifyTg(order);
  LS.s('profile', { name: d.name.trim(), phone: d.phone.trim(), city: d.city.trim() }); LS.s('cart', {}); LS.s('cc', '');
  location.hash = '#/done/' + n;
}
const setQ = (id, d) => { const c = cart(), p = BY.get(id); if (!p) return; c[id] = Math.max(0, Math.min(99, (c[id] || 0) + d)); if (!c[id]) delete c[id]; LS.s('cart', c); badges(); };

document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-act]'); if (!a) return; const id = a.dataset.id, act = a.dataset.act;
  if (act === 'add') { setQ(id, 1); toast('Додано в кошик'); }
  else if (act === 'addq') { setQ(id, pq); toast('Додано в кошик'); }
  else if (act === 'buy') { setQ(id, pq); location.hash = '#/checkout'; }
  else if (act === 'inc' || act === 'dec') { setQ(id, act === 'inc' ? 1 : -1); route(); }
  else if (act === 'rm') { const c = cart(); delete c[id]; LS.s('cart', c); route(); }
  else if (act === 'fav') { const f = favs(); LS.s('fav', f.includes(id) ? f.filter((x) => x !== id) : [...f, id]); (location.hash.startsWith('#/product') || location.hash.startsWith('#/fav')) ? route() : (a.classList.toggle('on'), a.textContent = a.classList.contains('on') ? '♥' : '♡', badges()); }
  else if (act === 'pq') { pq = Math.max(1, Math.min(99, pq + +a.dataset.d)); $('#pq').textContent = pq; }
  else if (act === 'th') { $('#bigimg').src = a.dataset.u; document.querySelectorAll('.th button').forEach((b) => b.classList.toggle('on', b === a)); }
  else if (act === 'view') location.hash = href('catalog', curQ, { v: curQ.get('v') === 'list' ? '' : 'list' });
  else if (act === 'theme') { const t = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'; document.documentElement.dataset.theme = t; LS.s('theme', t); hydrate(); }
  else if (act === 'sl') { slide(slI + +a.dataset.d); startSl(); }
  else if (act === 'sd') { slide(+a.dataset.d); startSl(); }
  else if (act === 'cmp') {
    const c = cmp();
    if (c.includes(id)) LS.s('cmp', c.filter((x) => x !== id)); else if (c.length >= 4) { toast('Можна порівняти до 4 товарів'); return; } else { LS.s('cmp', [...c, id]); toast('Додано до порівняння'); }
    if (/^#\/(product|compare)/.test(location.hash)) route(); else { a.classList.toggle('on', cmp().includes(id)); badges(); }
  }
  else if (act === 'cmpclr') { LS.s('cmp', []); route(); }
  else if (act === 'qv') quick(id);
  else if (act === 'qclose') closeQ();
  else if (act === 'qth') { $('#qimg').src = a.dataset.u; document.querySelectorAll('#qv .th button').forEach((b) => b.classList.toggle('on', b === a)); }
  else if (act === 'order') doOrder();
  else if (act === 'spin') spin();
  else if (act === 'claim') claim(+a.dataset.d);
  else if (act === 'reorder') { const o = LS.g('orders', []).find((x) => x.n === a.dataset.n), c = cart(); o?.items.forEach((i) => BY.get(i.i)?.s && (c[i.i] = (c[i.i] || 0) + i.q)); LS.s('cart', c); location.hash = '#/cart'; }
});
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.dataset.f) { const v = t.type === 'checkbox' ? (t.checked ? '1' : '') : t.value; location.hash = href('catalog', curQ, { [t.dataset.f]: v, p: '' }); }
  else if (t.dataset.act === 'cmpd') location.hash = t.checked ? '#/compare?d=1' : '#/compare';
  else if (t.dataset.act === 'cpn') { LS.s('cc', t.value); route(); }
  else if (t.id === 'del') { const d = DEL[t.value]; $('#ptt').textContent = d[2]; }
  else if (t.id === 'ub') $('#sum').innerHTML = sumHtml();
});
document.addEventListener('click', (e) => { if (e.target.id === 'qv') closeQ(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeQ(); });
document.addEventListener('submit', (e) => {
  if (e.target.id === 'pf') { e.preventDefault(); LS.s('profile', Object.fromEntries(new FormData(e.target))); toast('Збережено'); }
  if (e.target.id === 'co') e.preventDefault();
});

/* ---------- пошук ---------- */
const si = $('#q'), sg = $('#sg');
si.addEventListener('input', () => {
  const w = si.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const r = w.length ? P.filter((p) => w.every((x) => p._s.includes(x))).slice(0, 6) : [];
  sg.classList.toggle('on', r.length > 0);
  sg.innerHTML = r.map((p) => `<a href="#/product/${esc(p.i)}"><img src="${esc(p.im[0] || '')}" alt=""><span>${esc(p.t)}</span><b>${money(p.p)}</b></a>`).join('');
});
$('#sf').addEventListener('submit', (e) => { e.preventDefault(); sg.classList.remove('on'); location.hash = href('catalog', '', { q: si.value.trim() }); });
document.addEventListener('click', (e) => { if (!e.target.closest('.sr')) sg.classList.remove('on'); });
sg.addEventListener('click', () => { sg.classList.remove('on'); si.value = ''; });

/* ---------- старт ---------- */
hydrate();
const jf = (u) => fetch(u).then((r) => r.json());
Promise.all([jf('data/catalog.json'), jf('data/promos.json').catch(() => ({ promos: [] })), jf('data/config.json').catch(() => ({}))]).then(([d, pr, cf]) => {
  CFG = cf || {};
  P = d.products.map((p) => ({ ...p, cat: p.c[1] || p.c[0] || 'Інше', sub: p.c[p.c.length - 1] || 'Інше' }));
  P.forEach((p) => { p._s = `${p.t} ${p.b} ${p.i} ${p.sub} ${p.cat}`.toLowerCase(); BY.set(p.i, p); });
  const mt = (p, m) => Object.keys(m).length && (!m.cat || p.cat.toLowerCase().includes(m.cat.toLowerCase())) && (!m.sub || p.sub.toLowerCase().includes(m.sub.toLowerCase())) && (!m.brand || p.b.toLowerCase().includes(m.brand.toLowerCase())) && (!m.ids || m.ids.includes(p.i));
  PROMOS = (pr.promos || []).filter((x) => x.active !== false && (!x.until || new Date(x.until + 'T23:59:59') > Date.now()));
  PROMOS.forEach((x) => P.forEach((p) => { if (!p.o && mt(p, x.match || {})) { p.o = p.p; p.p = Math.round(p.p * (100 - x.pct)) / 100; } }));
  [...P].sort((a, b) => +b.i - +a.i).slice(0, Math.min(12, Math.ceil(P.length * 0.15))).forEach((p) => { p._new = true; });
  addEventListener('hashchange', route); route();
}).catch(() => { $('#app').innerHTML = '<div class="w">' + Empty('Каталог тимчасово недоступний', 'Оновіть сторінку за хвилину.', '#/', 'Оновити') + '</div>'; });
