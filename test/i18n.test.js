/* Translations, regional examples and voice navigation. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const D = require('../public/js/detect.js');
const R = require('../public/js/router.js');

// Load the browser-only translation file in a tiny fake browser.
const ctx = { window: {}, localStorage: { getItem: () => null, setItem() {} }, document: { documentElement: {} } };
ctx.window.ScamDetect = D;
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../public/js/storage.js'), 'utf8'), ctx);
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../public/js/i18n.js'), 'utf8'), ctx);
const I = ctx.window.I18N;

test('every language translates every core string', () => {
  I.set('hi');
  const keys = ['home_h1a', 'orb_label', 'v_scam_t', 'v_suspicious_t', 'v_safe_t', 'v_need_more_t', 'sp_scam', 'say_sos', 'say_unknown', 'say_lang', 'yes', 'no', 'help_h1', 'call_now'];
  D.CATEGORIES.forEach((c) => {
    keys.push('cat_' + c.id, 'steps_' + c.id);
    c.signals.forEach((s) => keys.push(s.id));
  });
  D.FLAGS.forEach((f) => keys.push(f.id));
  ['money', 'credential', 'link', 'secrecy', 'urgency'].forEach((q) => keys.push('q_' + q));
  for (const l of I.LANGS) {
    I.set(l.code);
    for (const k of keys) {
      const v = I.t(k);
      assert.ok(v && v !== k, `${l.code} missing ${k}`);
    }
    assert.equal(I.t('sos_steps').length, 5, l.code + ' sos steps');
    assert.ok(I.t('examples').length >= 4, l.code + ' examples');
    assert.equal(I.t('suggest').length, 5, l.code + ' suggestions');
  }
});

test('about and microphone pages have localized copy in all six languages', () => {
  const aboutLeads = new Set();
  const micHeadings = new Set();
  let aboutShape;
  let micShape;
  const shape = (value) => Array.isArray(value)
    ? value.map(shape)
    : value && typeof value === 'object'
      ? Object.keys(value).sort().map((key) => [key, shape(value[key])])
      : typeof value;
  const strings = (value) => Array.isArray(value)
    ? value.flatMap(strings)
    : value && typeof value === 'object'
      ? Object.values(value).flatMap(strings)
      : [value];
  for (const language of I.LANGS) {
    I.set(language.code);
    const about = I.t('about_copy');
    const mic = I.t('mic_copy');
    assert.equal(about.features.length, 12, language.code + ' about features');
    assert.equal(about.stats.length, 3, language.code + ' about statistics');
    assert.equal(mic.tips.length, 4, language.code + ' microphone tips');
    assert.ok(strings(about).every((text) => typeof text === 'string' && text.trim()), language.code + ' about text');
    assert.ok(strings(mic).every((text) => typeof text === 'string' && text.trim()), language.code + ' microphone text');
    const currentAboutShape = JSON.stringify(shape(about));
    const currentMicShape = JSON.stringify(shape(mic));
    if (aboutShape) assert.equal(currentAboutShape, aboutShape, language.code + ' about translation shape');
    if (micShape) assert.equal(currentMicShape, micShape, language.code + ' microphone translation shape');
    aboutShape = currentAboutShape;
    micShape = currentMicShape;
    aboutLeads.add(about.lead);
    micHeadings.add(mic.heading);
  }
  assert.equal(aboutLeads.size, 6, 'each language has translated About copy');
  assert.equal(micHeadings.size, 6, 'each language has a translated microphone heading');
});

test('example stories in every language are recognised as scams', () => {
  for (const l of I.LANGS) {
    I.set(l.code);
    const ex = I.t('examples');
    const scam = ex.filter((e) => D.analyze(e.text).verdict === 'scam').length;
    assert.ok(scam >= 3, `${l.code}: only ${scam}/${ex.length} examples flagged as scam`);
  }
});

test('suggested phrases in every language route somewhere useful', () => {
  for (const l of I.LANGS) {
    I.set(l.code);
    const intents = I.t('suggest').map((s) => R.route(s).intent);
    assert.ok(!intents.includes('unknown'), `${l.code}: ${JSON.stringify(intents)}`);
    assert.equal(intents[0], 'check', `${l.code} first suggestion should be a check: ${intents[0]}`);
    assert.equal(intents[4], 'sos', `${l.code} last suggestion should be SOS: ${intents[4]}`);
  }
});

test('language switch by voice', () => {
  assert.equal(R.route('तमिल में बात करो').lang, 'ta');
  assert.equal(R.route('switch to bengali').lang, 'bn');
  assert.equal(R.route('English').lang, 'en');
  assert.equal(R.route('తెలుగు').lang, 'te');
  assert.equal(R.route('मराठी').lang, 'mr');
  assert.equal(R.route('हिंदी में बोलो').lang, 'hi');
});

test('yes / no in regional languages', () => {
  assert.equal(D.yesNo('হ্যাঁ'), true);
  assert.equal(D.yesNo('না'), false);
  assert.equal(D.yesNo('ஆமா'), true);
  assert.equal(D.yesNo('இல்லை'), false);
  assert.equal(D.yesNo('అవును'), true);
  assert.equal(D.yesNo('లేదు'), false);
  assert.equal(D.yesNo('होय'), true);
  assert.equal(D.yesNo('नाही'), false);
});
