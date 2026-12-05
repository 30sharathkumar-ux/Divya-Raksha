/* SMS risk signals and payment-code extraction. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../public/js/sms.js');

test('payment OTP SMS: finds OTP, amount and merchant', () => {
  const r = S.analyzeSms('482913 is your OTP for a transaction of Rs. 24,999.00 at FLIPKART on your SBI card ending 4321. Do not share this OTP with anyone.', 'VM-SBIOTP');
  assert.equal(r.verdict, 'otp');
  assert.equal(r.otp, '482913');
  assert.equal(r.otpMasked, '••••13');
  assert.equal(r.amount, '24999.00');
  assert.equal(r.purpose, 'payment');
  assert.match(r.merchant, /FLIPKART/);
  assert.equal(r.senderType, 'business');
});

test('login OTP SMS', () => {
  const r = S.analyzeSms('Your OTP to login to net banking is 7710. Valid for 5 minutes. Never share it.', 'AX-HDFCBK');
  assert.equal(r.verdict, 'otp');
  assert.equal(r.purpose, 'login');
  assert.equal(r.otp, '7710');
});

test('Hindi OTP SMS', () => {
  const r = S.analyzeSms('आपका ओटीपी 559201 है। ₹5000 के भुगतान के लिए। किसी के साथ साझा न करें।', 'VM-PAYTMB');
  assert.equal(r.verdict, 'otp');
  assert.equal(r.otp, '559201');
  assert.equal(r.amount, '5000');
});

test('KYC phishing SMS with short link is a scam', () => {
  const r = S.analyzeSms('Dear customer your SBI KYC is pending, account will be blocked today. Update now: bit.ly/sbi-kyc-upd', '+91 98765 43210');
  assert.equal(r.verdict, 'scam');
  assert.ok(r.flags.includes('sms_short_link'));
  assert.ok(r.flags.includes('sms_personal_bank'));
  assert.equal(r.senderType, 'personal');
});

test('electricity SMS with APK is a scam', () => {
  const r = S.analyzeSms('Dear consumer your electricity power will be disconnected tonight at 9.30 pm. Download app power-update.apk or call 9812345678', '+91 9812345678');
  assert.equal(r.verdict, 'scam');
  assert.ok(r.flags.includes('sms_apk'));
});

test('OTP SMS that tells you to share it is a scam', () => {
  const r = S.analyzeSms('Your refund OTP is 834221. Please share this code with our executive to receive cashback.', '+919999911111');
  assert.equal(r.verdict, 'scam');
  assert.ok(r.flags.includes('sms_asks_share'));
});

test('odd domain banking link is a scam', () => {
  const r = S.analyzeSms('HDFC: Your reward points expire today. Redeem now at hdfc-rewards.xyz', 'VK-REWARD');
  assert.equal(r.verdict, 'scam');
  assert.ok(r.flags.includes('sms_odd_link'));
});

test('ordinary SMS is safe', () => {
  const r = S.analyzeSms('Hi beta, reached home safely. Will call you at night.', '+91 98111 22233');
  assert.equal(r.verdict, 'safe');
  assert.equal(r.otp, null);
});

test('delivery SMS with an official-looking link is only suspicious', () => {
  const r = S.analyzeSms('Your order has been shipped. Track your account order at amazon.in/track', 'AD-AMAZON');
  assert.notEqual(r.verdict, 'scam');
});

test('sender type detection', () => {
  assert.equal(S.senderType('VM-SBIINB'), 'business');
  assert.equal(S.senderType('+91 98765 43210'), 'personal');
  assert.equal(S.senderType(''), 'unknown');
});

for (const [name, text, verdict] of require('./scenarios')) {
  test('SMS edge case: ' + name, () => assert.equal(S.analyzeSms(text, '').verdict, verdict));
}

test('a genuine delivery OTP is masked and classified as a code', () => {
  const result = S.analyzeSms('Your delivery OTP is 451206 for your order. Never share it by phone.', 'AX-PARCEL');
  assert.equal(result.verdict, 'otp');
  assert.equal(result.otpMasked, '••••06');
});
