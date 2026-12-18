// Exercise the built page with simulated playback. No network or browser required.
const { JSDOM } = require(process.env.PLAYWORSHIP_QA_JSDOM || 'jsdom');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const dist = path.resolve(__dirname, '../dist');
const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const wait = () => new Promise(resolve => setTimeout(resolve, 30));
const tests = [];
function test(name, fn) {
  fn();
  tests.push({ name, result: 'pass' });
}

async function scenario(reduced) {
  const { window: w } = new JSDOM(html, {
    url: 'https://preview.invalid', runScripts: 'outside-only', pretendToBeVisual: true,
  });
  const d = w.document;
  const mode = reduced ? 'Reduced motion' : 'Default motion';
  const motion = Object.assign(new w.EventTarget(), { matches: reduced });
  w.matchMedia = query => query.includes('prefers-reduced-motion') ? motion : new w.EventTarget();
  w.fetch = async () => ({ ok: false, status: 503 });
  let loads = 0, plays = 0;
  const media = w.HTMLMediaElement.prototype;
  // jsdom does not treat a native video as focusable even with controls.
  let focusRequested;
  media.focus = function () { focusRequested = this; };
  const playing = new WeakSet();
  Object.defineProperty(media, 'paused', { get() { return !playing.has(this); } });
  media.load = () => { loads++; };
  media.play = async function () {
    plays++;
    playing.add(this);
    this.dispatchEvent(new w.Event('play'));
  };
  media.pause = function () {
    if (playing.delete(this)) this.dispatchEvent(new w.Event('pause'));
  };
  function setHidden(hidden) {
    Object.defineProperty(d, 'hidden', { configurable: true, value: hidden });
    d.dispatchEvent(new w.Event('visibilitychange'));
  }

  try {
    w.eval(fs.readFileSync(path.join(dist, d.querySelector('script[type="module"]').getAttribute('src')), 'utf8'));
    for (let i = 0; i < 60 && !d.querySelector('.recording-link'); i++) await wait();
    w.dispatchEvent(new w.Event('scroll'));
    await wait();
    test(mode + ' keeps demos idle until requested', () => {
      assert.equal(d.querySelector('video'), null);
      assert.equal(loads, 0);
      assert.equal(plays, 0);
      assert.ok(d.querySelector('.hero-visual button.recording-link img'));
      assert.ok(d.querySelector('#demo button.recording-link img'));
    });
    if (reduced) test('Reduced motion exposes content and disables smooth scrolling and transitions', () => {
      assert.equal(d.querySelector('.reveal:not(.is-visible)'), null);
      const cssFile = d.querySelector('link[rel="stylesheet"]').getAttribute('href');
      const css = fs.readFileSync(path.join(dist, cssFile), 'utf8');
      assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*?scroll-behavior:\s*auto[\s\S]*?animation:\s*none[\s\S]*?transition:\s*none/);
    });
    d.querySelector('#demo button.recording-link').click();
    await wait();
    const video = d.querySelector('#demo video');
    test(mode + ' starts one inline demo after one click and requests focus', () => {
      assert.ok(video.controls && video.muted && video.hasAttribute('playsinline'));
      assert.ok(focusRequested === video);
      assert.equal(loads, 1);
      assert.equal(plays, 1);
      assert.equal(video.paused, false);
    });
    setHidden(true);
    assert.equal(video.paused, true);
    setHidden(false);
    await wait();
    test(mode + ' pauses on page hide and respects the motion preference on return', () => {
      assert.equal(video.paused, reduced);
      assert.equal(plays, reduced ? 1 : 2);
      assert.equal(loads, 1);
    });
    if (!reduced) test('Switching to reduced motion pauses an active demo', () => {
      motion.matches = true;
      motion.dispatchEvent(new w.Event('change'));
      assert.equal(video.paused, true);
    });
    const tab = d.querySelector('#demo-tab-setlists');
    tab.focus();
    tab.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await wait();
    test(mode + ' changing tabs removes the old recording and focuses the next tab', () => {
      assert.equal(d.activeElement.id, 'demo-tab-secciones');
      assert.equal(video.isConnected, false);
      assert.equal(d.querySelector('video'), null);
      assert.equal(loads, 1);
    });
    const panel = d.querySelector('#feature-demo-panel');
    assert.equal(d.querySelector('#demo-tab-preparar, #demo-tab-equilibrio'), null);
    for (const id of ['letras', 'ruteo', 'reproduccion', 'tempo', 'ecualizador']) {
      d.activeElement.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      await wait();
      test(mode + ' shows the ' + id + ' capture without loading a video', () => {
        const active = 'demo-tab-' + id;
        assert.equal(panel.getAttribute('aria-labelledby'), active);
        assert.equal(d.querySelector('#demo [aria-selected="true"]').id, active);
        assert.equal(d.activeElement.id, active);
        if (id === 'ecualizador') assert.equal(panel.querySelector('.eyebrow').textContent, 'En beta');
        const image = panel.querySelector('img');
        assert.equal(image.getAttribute('src'), '/assets/captures/' + id + (['tempo', 'reproduccion'].includes(id) ? '-panel.png' : '.webp'));
        assert.ok(image.alt && fs.existsSync(path.join(dist, image.getAttribute('src'))));
        assert.equal(panel.querySelector('video'), null);
        assert.equal(loads, 1);
      });
    }
    assert.equal(panel.querySelector('.feature-guides a').href,
      'https://help.playworship.app/#mezclador-automatizacion/ecualizador');
  } finally {
    w.close();
  }
}

(async () => {
  await scenario(false);
  await scenario(true);
  const result = { type: 'DOM checks with simulated media, not rendered playback', tests };
  fs.writeFileSync(path.join(__dirname, 'motion-results.json'), JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify(result, null, 2));
})().catch(error => { console.error(error); process.exitCode = 1; });
