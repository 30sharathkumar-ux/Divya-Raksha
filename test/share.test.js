/* Family message composition and masking. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const D = require('../public/js/detect.js');
const SG = require('../public/js/sms.js');
const { compose, maskOtp } = require('../public/js/share.js');

const ctx = { window: {}, localStorage: { getItem: () => null, setItem() {} }, document: { documentElement: {} } };
ctx.window.ScamDetect = D;
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../public/js/storage.js'), 'utf8'), ctx);
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../public/js/i18n.js'), 'utf8'), ctx);
const I = ctx.window.I18N;
const t = I.t;

const story = 'एक आदमी ने वीडियो कॉल किया, बोला मैं सीबीआई से हूँ, आपके आधार कार्ड से मनी लॉन्ड्रिंग का केस है, अभी पैसे भेजो वरना अरेस्ट';

function callCtx() {
  const r = D.analyze(story);
  return { source: 'call', verdict: r.verdict, category: t('cat_' + r.category.id), reasonIds: r.reasonIds, text: story, tip: t('steps_' + r.category.id)[0] };
}

test('inform message reads like a person wrote it and does not paste the raw text', () => {
  I.set('hi');
  const m = compose(callCtx(), { mode: 'inform', name: 'सुनीता' }, t);
  assert.match(m, /^नमस्ते, मैं सुनीता हूँ/);
  assert.match(m, /धोखे की एक कोशिश/);
  assert.match(m, /• खुद को पुलिस\/CBI/);
  assert.match(m, /यह धोखा है/);
  assert.match(m, /मैं ठीक हूँ/);
  assert.ok(!m.includes('मनी लॉन्ड्रिंग का केस है'), 'raw text must not be included by default');
  assert.ok(!m.includes('undefined') && !m.includes('{'), m);
});

test('help message asks for a call and mentions 1930', () => {
  I.set('en');
  const m = compose(callCtx(), { mode: 'help', name: 'Ravi' }, t);
  assert.match(m, /^Hi, this is Ravi/);
  assert.match(m, /I need your help urgently/);
  assert.match(m, /1930/);
  assert.match(m, /Please call me/);
});

test('warn message includes a safety tip', () => {
  I.set('en');
  const m = compose(callCtx(), { mode: 'warn' }, t);
  assert.match(m, /^Hi 🙏/);
  assert.match(m, /Remember: Hang up now/);
});

test('OTP SMS: amount and merchant in words, OTP masked when original is added', () => {
  I.set('en');
  const text = '482913 is your OTP for a transaction of Rs. 24,999.00 at FLIPKART. Do not share this OTP with anyone.';
  const sms = SG.analyzeSms(text, 'VM-SBIOTP');
  const m = compose({ source: 'sms', verdict: 'otp', sms, text, reasonIds: [] }, { mode: 'help', name: 'Asha', includeOriginal: true }, t);
  assert.match(m, /OTP SMS for a payment of ₹24,999 to FLIPKART/);
  assert.match(m, /I did not start this payment/);
  assert.ok(!m.includes('482913'), 'OTP must be masked');
  assert.match(m, /••••13/);
});

test('phishing SMS lists what the sender did', () => {
  I.set('hi');
  const text = 'Dear customer your SBI KYC is pending, account will be blocked today. Update now: bit.ly/sbi-kyc-upd';
  const sms = SG.analyzeSms(text, '+91 98765 43210');
  const m = compose({ source: 'sms', verdict: sms.verdict, sms, text, reasonIds: sms.flags.concat(sms.scam.reasonIds || []) }, { mode: 'inform' }, t);
  assert.match(m, /संदिग्ध SMS आया \(\+91 98765 43210 से\)/);
  assert.match(m, /• एक छोटा \(छिपा हुआ\) लिंक भेजा/);
});

test('SOS message without a check still makes sense', () => {
  I.set('hi');
  const m = compose({ source: 'sos' }, { mode: 'help', name: 'राम' }, t);
  assert.match(m, /मुझे तुरंत आपकी मदद चाहिए/);
  assert.match(m, /फ़ोन या ऑनलाइन धोखा/);
});

test('mask helper', () => {
  assert.equal(maskOtp('code 1234 now', '1234'), 'code ••34 now');
});

test('a spoken note is added to the family message', () => {
  I.set('en');
  const m = compose({ source: 'sos' }, { mode: 'help', name: 'Ravi', note: 'please call me on my other number' }, t);
  assert.match(m, /In my words: please call me on my other number/);
});
