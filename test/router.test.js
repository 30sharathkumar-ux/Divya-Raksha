/* Voice intents and language switching. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('../public/js/router.js');

const cases = [
  ['मुझे एक कॉल आया, बोला मैं पुलिस से हूँ, पैसे भेजो', 'check', '/result'],
  ['किसी ने कहा आपका केवाईसी अपडेट करो लिंक पर क्लिक करो', 'check', '/result'],
  ['someone called and said my parcel has drugs', 'check', '/result'],
  ['मेरे पैसे कट गए', 'sos', '/help'],
  ['मैंने ओटीपी बता दिया अब क्या करूँ', 'sos', '/help'],
  ['ओटीपी क्या होता है', 'learn', '/learn/otp'],
  ['डिजिटल अरेस्ट क्या है', 'learn', '/learn/digital_arrest'],
  ['बिजली वाला धोखा समझाओ', 'learn', '/learn/electricity'],
  ['explain kyc scam', 'learn', '/learn/kyc'],
  ['आजकल कौन से धोखे चल रहे हैं', 'alerts', '/alerts'],
  ['मुझे पहचानना सिखाओ', 'practice', '/practice'],
  ['practice', 'practice', '/practice'],
  ['मेरी पिछली जाँच दिखाओ', 'history', '/history'],
  ['1930 पर शिकायत करनी है', 'helpline', '/help'],
  ['होम', 'home', '/'],
  ['तुम क्या कर सकते हो', 'capability', null],
  ['सारे धोखे दिखाओ', 'library', '/learn'],
  ['एक कॉल जाँचना है', 'check_start', '/check'],
  ['नमस्ते', 'unknown', null],
];

for (const [text, intent, route] of cases) {
  test(`"${text}" -> ${intent}`, () => {
    const r = R.route(text);
    assert.equal(r.intent, intent, JSON.stringify(r));
    assert.equal(r.route, route);
  });
}

test('practice answers', () => {
  assert.equal(R.scamOrSafe('यह धोखा है'), 'scam');
  assert.equal(R.scamOrSafe('fraud'), 'scam');
  assert.equal(R.scamOrSafe('सही है'), 'safe');
  assert.equal(R.scamOrSafe('असली लगता है'), 'safe');
  assert.equal(R.scamOrSafe('पता नहीं'), null);
});

test('SMS guard commands', () => {
  assert.equal(R.route('SMS जाँचो').intent, 'sms');
  assert.equal(R.route('check my messages').intent, 'sms');
  assert.equal(R.route('ओटीपी वाला मैसेज देखो').intent, 'sms');
  // A story about an SMS is still a check.
  assert.equal(R.route('मैसेज आया कि आपका केवाईसी अपडेट नहीं है, लिंक पर क्लिक करो').intent, 'check');
});

test('Live Call Shield and About commands', () => {
  assert.equal(R.route('call shield').intent, 'shield');
  assert.equal(R.route('अभी कॉल चल रही है, इसे सुनो').intent, 'shield');
  assert.equal(R.route('listen to this call').intent, 'shield');
  assert.equal(R.route('what is Divya Raksha').intent, 'about');
});
