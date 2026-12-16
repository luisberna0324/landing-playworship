// DOM behavior only. Contrast and visual layout still require a browser.
const { JSDOM } = require(process.env.PLAYWORSHIP_QA_JSDOM || 'jsdom');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const dist = path.resolve(__dirname, '../dist');
const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const { window: w } = new JSDOM(html, {
  url: 'https://preview.invalid', runScripts: 'outside-only', pretendToBeVisual: true,
});
const d = w.document;
const system = Object.assign(new w.EventTarget(), { matches: false });
w.matchMedia = query => query.includes('prefers-color-scheme') ? system : new w.EventTarget();
w.fetch = async () => ({ ok: false, status: 503 });
w.eval(d.querySelector('#theme-init').textContent);
w.eval(fs.readFileSync(path.join(dist, d.querySelector('script[type="module"]').getAttribute('src')), 'utf8'));

const checks = [];
function test(name, fn) {
  fn();
  checks.push({ name, result: 'pass' });
}
const wait = () => new Promise(resolve => setTimeout(resolve, 30));
const key = value => d.activeElement.dispatchEvent(new w.KeyboardEvent('keydown', { key: value, bubbles: true }));
const links = () => [...d.querySelectorAll('a[href]')].map(a => a.getAttribute('href'));

(async () => {
  for (let i = 0; i < 60 && !d.querySelector('.theme-toggle'); i++) await wait();
  const trigger = d.querySelector('.theme-toggle');
  const originalLinks = links();
  test('Product navigation, downloads and guide links have targets', () => {
    for (const href of originalLinks.filter(href => href.startsWith('#')))
      assert.ok(d.getElementById(href.slice(1)), href);
    for (const href of ['#main', '#producto', '#demo', '#movil', '#descargas', '#precios'])
      assert.ok(originalLinks.includes(href), href);
    assert.equal(d.querySelectorAll('#producto a[href^="https://help.playworship.app/#"]').length, 3);
    assert.equal(d.querySelectorAll('#descargas .platform-download').length, 4);
  });
  trigger.click();
  await wait();
  const choices = [...d.querySelectorAll('[role="menuitemradio"]')];
  test('The theme menu focuses the selected system preference', () => {
    assert.equal(trigger.getAttribute('aria-expanded'), 'true');
    assert.equal(d.getElementById(trigger.getAttribute('aria-controls')).getAttribute('role'), 'menu');
    assert.deepEqual(choices.map(item => item.textContent.trim()), ['Claro', 'Oscuro', 'Sistema']);
    assert.equal(choices[2].getAttribute('aria-checked'), 'true');
    assert.ok(d.activeElement === choices[2]);
  });
  choices[1].click();
  await wait();
  test('Dark mode persists, closes the menu and restores keyboard focus', () => {
    assert.equal(d.documentElement.dataset.theme, 'dark');
    assert.equal(w.localStorage.getItem('playworship-theme'), 'dark');
    assert.equal(trigger.getAttribute('aria-expanded'), 'false');
    assert.ok(d.activeElement === trigger);
  });
  trigger.click();
  await wait();
  key('Home');
  await wait();
  assert.equal(d.activeElement.textContent.trim(), 'Claro');
  d.activeElement.click();
  await wait();
  system.matches = true;
  system.dispatchEvent(new w.Event('change'));
  test('Home selects light mode independently of the system color scheme', () => {
    assert.equal(d.documentElement.dataset.theme, 'light');
    assert.equal(w.localStorage.getItem('playworship-theme'), 'light');
  });
  key('ArrowUp');
  await wait();
  assert.equal(d.activeElement.textContent.trim(), 'Sistema');
  d.activeElement.click();
  await wait();
  test('System mode follows changes without replacing links', () => {
    assert.equal(w.localStorage.getItem('playworship-theme'), 'system');
    assert.equal(d.documentElement.dataset.theme, 'dark');
    system.matches = false;
    system.dispatchEvent(new w.Event('change'));
    assert.equal(d.documentElement.dataset.theme, 'light');
    assert.deepEqual(links(), originalLinks);
  });
  trigger.click();
  await wait();
  key('Escape');
  await wait();
  test('Escape returns focus without changing the preference', () => {
    assert.ok(d.activeElement === trigger);
    assert.equal(trigger.getAttribute('aria-expanded'), 'false');
    assert.equal(d.documentElement.dataset.themePreference, 'system');
  });
  const result = { type: 'DOM behavior checks, not rendered browser evidence', checks };
  fs.writeFileSync(path.join(__dirname, 'appearance-results.json'), JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify(result, null, 2));
})().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => w.close());
