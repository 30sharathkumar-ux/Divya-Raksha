/* Load the same classic scripts and storage format used by installed browsers. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const detect = require('../public/js/detect');

function browser(entries = []) {
  const values = new Map(entries);
  const window = { ScamDetect: detect, AuviraReports: require('../public/js/reports') };
  const context = vm.createContext({
    window, document: { documentElement: {} }, clearTimeout, setTimeout,
    localStorage: {
      getItem: (k) => values.get(k) ?? null,
      setItem: (k, v) => values.set(k, String(v)),
      removeItem: (k) => values.delete(k),
    },
  });
  const load = (name) => {
    const filename = path.join(__dirname, '../public/js', name + '.js');
    vm.runInContext(fs.readFileSync(filename, 'utf8'), context, { filename });
  };
  for (const name of ['storage', 'i18n', 'ui', 'view', 'shell']) load(name);
  return { window, values, load, context };
}

test('HTML escaping preserves plain text in markup and quoted attributes', () => {
  const { escapeHtml } = browser().window.AuviraUI;
  assert.equal(escapeHtml(`<a title="A&B">'hello'</a>`), '&lt;a title=&quot;A&amp;B&quot;&gt;&#39;hello&#39;&lt;/a&gt;');
  assert.equal(escapeHtml('नाम'), 'नाम');
  assert.equal(escapeHtml(42), '42');
});

test('migration preserves newer values, survives reload, and clears legacy history', () => {
  const row = { text: 'saved story', verdict: 'safe', category: null, at: new Date().toISOString() };
  const { window, values, load, context } = browser([
    ['pp-lang', 'mr'], ['pp-name', 'old name'], ['auvira-name', 'new name'],
    ['pp-history', JSON.stringify([null, row, { ...row, verdict: 'invalid' }])],
    ['pp-reports', JSON.stringify([{ at: 7, verdict: 'scam', category: 'kyc' }, {}])],
  ]);
  assert.equal(window.AuviraStorage.get('name'), 'new name');
  assert.equal(window.AuviraStorage.readHistory().length, 1);
  assert.equal(window.AuviraStorage.readHistory()[0].text, row.text);
  assert.equal(window.AuviraStorage.readReports().length, 1);
  assert.equal(context.document.documentElement.lang, 'mr');
  window.AuviraApp.history.clear();
  load('storage');
  assert.equal(window.AuviraStorage.readHistory().length, 0);
  assert.equal([...values.keys()].some((k) => k.startsWith('pp-')), false);
});

test('malformed stored arrays and inherited language names use safe defaults', () => {
  const { window } = browser([['auvira-history', '{}'], ['auvira-reports', '['], ['auvira-lang', 'constructor']]);
  assert.equal(window.AuviraStorage.readReports(), null);
  assert.equal(window.AuviraStorage.readHistory().length, 0);
  assert.equal(window.I18N.lang, 'en');
});

test('live risk scores respect the band for each verdict', () => {
  const { riskOf } = browser().window.AuviraApp;
  for (const [verdict, score, expected] of [
    ['safe', 0, 0], ['safe', 4, 30], ['suspicious', 2, 55], ['suspicious', 10, 75],
    ['scam', 2, 86], ['scam', 12, 100],
  ]) assert.equal(riskOf({ verdict, score }), expected);
});

test('navigation cancels pending input work, repeated input schedules once', async () => {
  const view = browser().window.AuviraView;
  let calls = 0;
  const update = view.debounce(() => calls++, 1);
  update();
  update();
  await new Promise((done) => setTimeout(done, 15));
  assert.equal(calls, 1);
  update();
  view.leave();
  await new Promise((done) => setTimeout(done, 15));
  assert.equal(calls, 1);
});

test('reduced motion draws a single frame and the active waveform is cancellable', () => {
  const { window, context } = browser();
  let scheduled = 0;
  let cancelled;
  context.requestAnimationFrame = () => ++scheduled;
  context.cancelAnimationFrame = (id) => { cancelled = id; };
  const brush = {
    clearRect() {}, beginPath() {}, rect() {}, fill() {},
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const wave = window.AuviraUI.Wave({ getContext: () => brush, clientWidth: 600, clientHeight: 60 });
  window.matchMedia = () => ({ matches: true });
  wave.startFake();
  assert.equal(scheduled, 0);
  window.matchMedia = () => ({ matches: false });
  wave.startFake();
  wave.startFake();
  assert.equal(scheduled, 1);
  wave.stop();
  assert.equal(cancelled, 1);
});

test('spoken check summaries lead with the localised verdict and include a concrete next step', () => {
  const { AuviraApp: app, I18N: lang } = browser().window;
  const result = detect.analyze('A CBI officer says I am under digital arrest on a video call.');
  for (const code of ['en', 'hi', 'mr', 'bn', 'ta', 'te']) {
    lang.set(code);
    const summary = app.spokenSummary(result);
    assert.ok(summary.startsWith(lang.t('sp_scam')));
    assert.ok(summary.endsWith(app.stepsOf(result)[0]));
  }
});
