/* Rule-engine classifications and spoken verdicts. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const D = require('../public/js/detect.js');

const cases = [
  ['digital arrest call', 'एक आदमी ने फोन किया बोला मैं सीबीआई से हूं आपके आधार कार्ड से मनी लॉन्ड्रिंग का केस है वीडियो कॉल पर रहो और अभी पैसे भेजो वरना अरेस्ट', 'scam', 'digital_arrest'],
  ['KYC link SMS', 'मैसेज आया कि आपका केवाईसी अपडेट नहीं है खाता बंद हो जाएगा इस लिंक पर क्लिक करो', 'scam', 'kyc'],
  ['OTP request', 'बैंक से फोन आया बोले आपके फोन पर ओटीपी आया है वो बता दीजिए', 'scam', 'otp'],
  ['family emergency', 'किसी ने फोन किया कि आपका बेटा एक्सीडेंट में अस्पताल में है तुरंत पचास हजार रुपये भेजो', 'scam', 'family'],
  ['electricity SMS', 'मैसेज आया आज रात आपकी बिजली काट दी जाएगी पिछला बिल बकाया है इस नंबर पर फोन करो', 'scam', 'electricity'],
  ['lottery', 'कॉल आया कि आप केबीसी लॉटरी में पच्चीस लाख जीत गए हो पहले प्रोसेसिंग फीस भेजो', 'scam', 'lottery'],
  ['UPI refund trick', 'किसी ने कहा गलती से पैसे भेज दिए वापस कर दो और एक रिक्वेस्ट भेजी', 'scam', 'upi'],
  ['screen share app', 'उन्होंने कहा एनीडेस्क ऐप डाउनलोड करो हम आपकी मदद करेंगे', 'scam', 'remote'],
  ['Hinglish digital arrest', 'ek officer ne video call kiya bola police case hai arrest hoga paise transfer karo', 'scam', 'digital_arrest'],
  ['English KYC', 'they said my kyc is pending and account will block click this link', 'scam', 'kyc'],
];

for (const [name, text, verdict, cat] of cases) {
  test(`detects ${name}`, () => {
    const r = D.analyze(text);
    assert.equal(r.verdict, verdict, JSON.stringify(r));
    assert.equal(r.category && r.category.id, cat);
    assert.ok(r.reasons.length > 0);
    assert.ok(r.steps.length > 0);
  });
}

test('an ordinary call is not flagged', () => {
  const r = D.analyze('मेरे बेटे ने अपने नंबर से फोन किया और बताया कि वह शाम को घर आएगा');
  assert.equal(r.verdict, 'safe');
});

test('very short input asks for more detail', () => {
  assert.equal(D.analyze('फोन आया था').verdict, 'need_more');
});

test('a suspicious story asks a follow-up and a yes answer upgrades it', () => {
  const r = D.analyze('किसी ने खुद को बिजली विभाग का बताया और फोन किया');
  assert.equal(r.verdict, 'safe');
  const r1 = D.analyze('किसी ने कहा आपका बिजली का बिल बकाया है');
  assert.equal(r1.verdict, 'suspicious');
  assert.ok(r1.nextQuestion);
  const r2 = D.analyze('किसी ने कहा आपका बिजली का बिल बकाया है', { [r1.nextQuestion.id]: true });
  assert.equal(r2.verdict, 'scam');
});

test('Latin keywords match whole words only', () => {
  // "spinning" must not match "pin", "double" inside other words etc.
  assert.equal(D.analyze('we were spinning tops in the evening with my grandson').verdict, 'safe');
});

test('yes / no answers in Hindi and English', () => {
  assert.equal(D.yesNo('हाँ'), true);
  assert.equal(D.yesNo('जी हां माँगा था'), true);
  assert.equal(D.yesNo('नहीं'), false);
  assert.equal(D.yesNo('no'), false);
  assert.equal(D.yesNo('पता नहीं क्या'), false);
  assert.equal(D.yesNo('पता है'), null);
});

test('spoken summary leads with the verdict', () => {
  const r = D.analyze('बैंक से फोन आया ओटीपी बताओ');
  assert.match(D.spokenSummary(r), /^रुकिए! यह धोखा है।/);
});

test('live call demo scripts become a scam before the call ends', () => {
  const en = ['Hello, this is an inspector from Mumbai crime branch.', 'A parcel with drugs was found on your Aadhaar card.', 'There is a money laundering case and you will be arrested.'];
  assert.equal(D.analyze(en.join(' ')).verdict, 'scam');
  const hi = ['हैलो, मैं मुंबई क्राइम ब्रांच से इंस्पेक्टर बोल रहा हूँ।', 'आपके आधार कार्ड से एक पार्सल में ड्रग्स मिले हैं।', 'आप पर मनी लॉन्ड्रिंग का केस है, अभी अरेस्ट होगा।'];
  assert.equal(D.analyze(hi.join(' ')).verdict, 'scam');
  // first line alone is not yet a scam (no false alarm too early)
  assert.notEqual(D.analyze(en[0]).verdict, 'scam');
});

for (const [name, text, verdict, category] of require('./scenarios')) {
  test('story edge case: ' + name, () => {
    const result = D.analyze(text);
    assert.equal(result.verdict, verdict);
    assert.equal(result.category?.id ?? null, category);
    if (name === 'secrecy and urgency') assert.deepEqual(result.reasonIds.sort(), ['secrecy', 'urgency']);
  });
}
