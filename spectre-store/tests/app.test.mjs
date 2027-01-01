// Інтеграційні тести вітрини в jsdom: каталог, кошик, замовлення, лояльність, акції, безпека
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { boot, closeAll, product, sleep } from './helpers.mjs';
after(closeAll);

const NOW = new Date('2026-12-10T12:00:00').getTime();
const cheap = product({ i: '11', t: 'Кабель USB', p: 50, c: ['Електроніка', 'Кабелі', 'Кабелі USB'], b: 'Acme' });
const pricey = product({ i: '12', t: 'Зарядка швидка', p: 2000, c: ['Електроніка', 'Зарядки', 'Мережеві зарядки'] });
const cat = { products: [cheap, pricey, product({ i: '13', t: 'Кабель HDMI', p: 120, c: ['Електроніка', 'Кабелі', 'Кабелі HDMI'] }), product({ i: '14', t: 'Кабель AUX', p: 70, s: 0, c: ['Електроніка', 'Кабелі', 'Кабелі AUX'] }),
  product({ i: '15', t: 'Кабель Type-C', p: 90, c: ['Електроніка', 'Кабелі', 'Кабелі USB'] }), product({ i: '16', t: 'Кабель microUSB', p: 40, c: ['Електроніка', 'Кабелі', 'Кабелі USB'] })] };

test('головна показує всі категорії в лівому меню', async () => {
  const { $$ } = await boot({ catalog: cat });
  assert.equal($$('.side .sc:not(.all)').length, 2);
});
test('пошук знаходить товари за назвою, а підказки з’являються при введенні', async () => {
  const { go, $$, $, w } = await boot({ catalog: cat });
  await go('#/catalog?q=кабель'); assert.equal($$('.card').length, 5);
  $('#q').value = 'type'; $('#q').dispatchEvent(new w.Event('input')); assert.equal($$('#sg a').length, 1);
});
test('пошук працює за артикулом і брендом', async () => {
  const { go, $$ } = await boot({ catalog: cat });
  await go('#/catalog?q=12'); assert.equal($$('.card').length, 1);
  await go('#/catalog?q=acme'); assert.equal($$('.card').length, 1);
});
test('фільтри за ціною та наявністю', async () => {
  const { go, $$ } = await boot({ catalog: cat });
  await go('#/catalog?min=60&max=130'); assert.equal($$('.card').length, 3);
  await go('#/catalog?stock=1'); assert.equal($$('.card').length, 5);
});
test('сортування за ціною від дорогих', async () => {
  const { go, $$ } = await boot({ catalog: cat });
  await go('#/catalog?sort=pd'); assert.match($$('.card .pr')[0].textContent, /2\s?000/);
});
test('додавання в кошик оновлює лічильник і збереження', async () => {
  const { go, $, ls } = await boot({ catalog: cat });
  await go('#/product/11'); $('[data-act=addq]').click(); await sleep(20);
  assert.deepEqual(ls('cart'), { 11: 1 }); assert.equal($('.bc').textContent, '1');
});
test('кошик перераховує суму та застосовує купон', async () => {
  const { go, $ } = await boot({ catalog: cat, storage: { cart: { 11: 2 }, cpns: [{ code: 'SPTEST', pct: 10, exp: Date.now() + 1e9, used: false }], cc: 'SPTEST' } });
  await go('#/cart'); assert.match($('.sum').textContent, /Знижка/); assert.match($('.sum .t2').textContent, /90/);
});
test('оформлення замовлення створює замовлення, нараховує 3% бонусів і очищує кошик', async () => {
  const { go, $, ls } = await boot({ catalog: cat, storage: { cart: { 11: 2 } } });
  await go('#/checkout');
  for (const [n, v] of [['name', 'Іван Тест'], ['phone', '+380501234567'], ['city', 'Київ'], ['point', '5']]) $(`#co [name=${n}]`).value = v;
  $('[data-act=order]').click(); await sleep(40);
  assert.equal(ls('orders').length, 1); assert.equal(ls('orders')[0].total, 100);
  assert.equal(ls('bonus').reduce((a, b) => a + b.n, 0), 3); assert.deepEqual(ls('cart'), {});
});
test('замовлення з некоректним телефоном не оформлюється', async () => {
  const { go, $, ls } = await boot({ catalog: cat, storage: { cart: { 11: 1 } } });
  await go('#/checkout');
  for (const [n, v] of [['name', 'Іван'], ['phone', '123'], ['city', 'Київ'], ['point', '5']]) $(`#co [name=${n}]`).value = v;
  $('[data-act=order]').click(); await sleep(20);
  assert.equal(ls('orders', []).length, 0); assert.match($('#err').textContent, /телефону/);
});
test('безкоштовна доставка від 1 500 ₴', async () => {
  const { go, $ } = await boot({ catalog: cat, storage: { cart: { 12: 1 } } });
  await go('#/checkout'); assert.match($('#sum').textContent, /Безкоштовно/);
});
test('оплата бонусами обмежена 30% суми замовлення', async () => {
  const { go, $, w } = await boot({ catalog: cat, storage: { cart: { 12: 1 }, bonus: [{ n: 5000, why: 't', ts: 1 }] } });
  await go('#/checkout'); $('#ub').checked = true; $('#ub').dispatchEvent(new w.Event('change', { bubbles: true }));
  assert.match($('#sum .t2').textContent, /1\s?400/);
});
test('порівняння обмежене чотирма товарами', async () => {
  const { go, $$, ls } = await boot({ catalog: cat });
  await go('#/catalog'); const b = $$('.qa [data-act=cmp]'); b.slice(0, 5).forEach((x) => x.click());
  assert.equal(ls('cmp').length, 4);
});
test('таблиця порівняння підсвічує відмінності', async () => {
  const { go, $$ } = await boot({ catalog: cat, storage: { cmp: ['11', '12'] } });
  await go('#/compare'); assert.equal($$('.cmp thead td').length, 2); assert.ok($$('tr.df').length >= 1);
});
test('швидкий перегляд відкривається та закривається клавішею Esc', async () => {
  const { $$, $, w } = await boot({ catalog: cat });
  $$('[data-act=qv]')[0].click(); assert.ok($('#qv'));
  w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape' })); assert.equal($('#qv'), null);
});
test('акція знижує ціну, зберігає стару ціну й додає стікер SALE', async () => {
  const { go, $ } = await boot({ catalog: cat, promos: { promos: [{ id: 'a', title: 'Кабелі', pct: 20, match: { sub: 'usb' }, until: '2027-01-31' }] }, now: NOW });
  await go('#/product/11'); assert.match($('.big-pr').textContent, /40/); assert.match($('.tag.sale').textContent, /−20%/);
});
test('завершена акція не застосовується', async () => {
  const { go, $ } = await boot({ catalog: cat, promos: { promos: [{ id: 'a', pct: 20, match: { sub: 'usb' }, until: '2026-12-01' }] }, now: NOW });
  await go('#/product/11'); assert.match($('.big-pr').textContent, /50/); assert.equal($('.tag.sale'), null);
});
test('акція без умови відбору нікого не зачіпає', async () => {
  const { go, $ } = await boot({ catalog: cat, promos: { promos: [{ id: 'a', pct: 50, match: {} }] } });
  await go('#/product/11'); assert.match($('.big-pr').textContent, /50/);
});
test('стікер «НОВИНКА!» отримують найсвіжіші товари', async () => {
  const { go, $$ } = await boot({ catalog: cat });
  await go('#/catalog'); assert.ok($$('.tag.new').length >= 1);
});
test('рекомендації з’являються після перегляду товару', async () => {
  const { go, $$ } = await boot({ catalog: cat });
  assert.ok(![...$$('section.sec')].some((s) => s.textContent.includes('Рекомендуємо')));
  await go('#/product/11'); await go('#/');
  assert.ok([...$$('section.sec')].some((s) => s.textContent.includes('Рекомендуємо вам')));
});
test('адвент-календар: подарунок можна забрати лише раз і лише в поточний день', async () => {
  const { go, $, $$, ls } = await boot({ catalog: cat, now: NOW });
  await go('#/advent'); assert.equal($$('.dy.today').length, 1); $('.dy.today').click(); await sleep(30);
  const first = ls('bonus').length; assert.equal(first, 1); assert.equal($$('.dy.today').length, 0);
  assert.equal($$('.dy:not([disabled])').length, 0);
});
test('адвент-календар закритий поза груднем', async () => {
  const { go, $ } = await boot({ catalog: cat, now: new Date('2026-06-10T12:00:00').getTime() });
  await go('#/advent'); assert.equal($('.dy'), null); assert.match($('#app').textContent, /1 грудня/);
});
test('колесо фортуни дозволяє одну спробу на добу', async () => {
  const { go, $ } = await boot({ catalog: cat, storage: { wheel: Date.now() } });
  await go('#/wheel'); assert.equal($('#spin').disabled, true);
});
test('XSS: HTML у назві товару виводиться текстом', async () => {
  const bad = { products: [product({ i: '99', t: '<img src=x onerror=alert(1)>', d: '<script>alert(1)</script>' })] };
  const { go, $$, $ } = await boot({ catalog: bad });
  await go('#/catalog'); assert.equal($$('.card img[src="x"]').length, 0);
  await go('#/product/99'); assert.equal($('#app script'), null); assert.match($('h1').textContent, /<img/);
});
test('сповіщення в Telegram надсилається на endpoint із даними замовлення', async () => {
  const { go, $, calls } = await boot({ catalog: cat, config: { telegram: { endpoint: 'https://worker.test/tg' } }, storage: { cart: { 11: 1 } } });
  await go('#/checkout');
  for (const [n, v] of [['name', 'Іван Тест'], ['phone', '+380501234567'], ['city', 'Київ'], ['point', '5']]) $(`#co [name=${n}]`).value = v;
  $('[data-act=order]').click(); await sleep(40);
  assert.equal(calls.length, 1); assert.equal(calls[0].url, 'https://worker.test/tg'); assert.match(calls[0].body.text, /Нове замовлення/);
});
test('без налаштувань Telegram замовлення оформлюється без запитів назовні', async () => {
  const { go, $, calls, ls } = await boot({ catalog: cat, storage: { cart: { 11: 1 } } });
  await go('#/checkout');
  for (const [n, v] of [['name', 'Іван Тест'], ['phone', '+380501234567'], ['city', 'Київ'], ['point', '5']]) $(`#co [name=${n}]`).value = v;
  $('[data-act=order]').click(); await sleep(40);
  assert.equal(calls.length, 0); assert.equal(ls('orders').length, 1);
});
test('перемикач теми змінює атрибут та запам’ятовує вибір', async () => {
  const { $, w, ls } = await boot({ catalog: cat });
  $('#tg').click(); assert.equal(w.document.documentElement.dataset.theme, 'light'); assert.equal(ls('theme'), 'light');
});
test('регресія: класи градієнтів слайдера не збігаються з класами сіток форм (.g2)', async () => {
  const { $$ } = await boot({ catalog: cat });
  const cls = $$('.slide').map((s) => [...s.classList].find((c) => c !== 'slide'));
  assert.equal(cls.length, 6); assert.ok(cls.every((c) => /^gr[1-6]$/.test(c)));
});
