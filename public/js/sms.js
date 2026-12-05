/*
 * Divya Raksha - SMS guard.
 * Reads the text of one SMS (and optionally its sender) and decides:
 *   'otp'        - a real-looking OTP SMS: never share it; if it is for a payment
 *                  you did not start, someone is trying to take your money
 *   'scam'       - phishing: dangerous link / app file / fake bank sender / known scam pattern
 *   'suspicious' - some warning signs
 *   'safe'       - nothing found
 * Runs in the browser and in Node (tested). Uses the call-scam detector too.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./detect.js'));
  else root.SmsGuard = factory(root.ScamDetect);
})(typeof self !== 'undefined' ? self : this, function (D) {
  'use strict';

  const OTP_WORDS = /(otp|one[\s-]?time|verification code|security code|auth(?:entication)? code|passcode|ओटीपी|ओ टी पी|वन टाइम|कोड|পাসকোড|ওটিপি|ஓடிபி|ఓటీపీ)/i;
  const PAY_WORDS = /(rs\.?|inr|₹|amount|amt|txn|transaction|debit|debited|payment|pay|purchase|spent|transfer|withdraw|e-?mandate|upi|लेनदेन|भुगतान|रुपये|रुपए)/i;
  const LOGIN_WORDS = /(login|log in|sign in|signin|device|new device|register|registration|net ?banking|reset|लॉगिन)/i;
  const DONT_SHARE = /(do not share|don'?t share|never share|not share|kisi ko na|किसी के साथ साझा न|किसी को न बताएं|किसी को ना बताएं)/i;
  const SHORTENERS = ['bit.ly', 'tinyurl', 't.ly', 'cutt.ly', 'rb.gy', 'is.gd', 'shorturl', 'goo.gl', 'tiny.cc', 'ow.ly', 's.id', 'v.gd', 'qr.ae', 'rebrand.ly'];
  const ODD_TLDS = ['xyz', 'top', 'icu', 'click', 'link', 'site', 'online', 'live', 'buzz', 'rest', 'cfd', 'sbs', 'info', 'shop', 'vip', 'cc', 'tk'];
  const URGENT = /(today|tonight|immediately|urgent|within \d+ ?(hours|hrs|minutes|mins)|last date|expire[sd]?|suspend|blocked?|deactivat|आज|आज रात|तुरंत|बंद हो|ब्लॉक)/i;
  const BANKY = /(bank|sbi|hdfc|icici|axis|kotak|pnb|bob|canara|paytm|phonepe|gpay|kyc|pan|aadhaar|account|a\/c|card|बैंक|खाता|केवाईसी)/i;

  /** Extract distinct link-like strings from message text without following them. */
  function findLinks(text) {
    const re = /\b((?:https?:\/\/|www\.)[^\s<>"']+|[a-z0-9][a-z0-9-]*(?:\.[a-z0-9-]+)*\.(?:com|in|net|org|ly|gl|gd|id|cc|xyz|top|icu|click|link|site|online|live|buzz|rest|cfd|sbs|info|shop|vip|tk|apk|me|co|io|app)(?:\/[^\s<>"']*)?)/gi;
    const out = [];
    let m;
    while ((m = re.exec(text))) {
      const raw = m[1].replace(/[).,;!?]+$/, '');
      if (/^\d+(\.\d+)+$/.test(raw)) continue; // amounts like 1.50
      out.push(raw);
    }
    return [...new Set(out)];
  }

  function hostOf(link) {
    return link.replace(/^https?:\/\//i, '').replace(/^www\./i, '').split(/[/?#]/)[0].toLowerCase();
  }

  /** Classify the displayed sender as business, personal or unknown. */
  function senderType(sender) {
    const s = String(sender || '').trim();
    if (!s) return 'unknown';
    const digits = s.replace(/[^\d]/g, '');
    if (/^\+?\d[\d\s-]{8,}$/.test(s) && digits.length >= 10) return 'personal';
    if (/^[A-Z]{2}-[A-Z0-9]{3,9}(-[A-Z])?$/i.test(s) || /^[A-Z]{6}$/i.test(s)) return 'business';
    return 'unknown';
  }

  /** Read the code, amount and merchant fields that appear in an SMS. */
  function extract(text) {
    const t = String(text || '');
    let otp = null;
    if (OTP_WORDS.test(t)) {
      // Prefer a 4–8 digit number close to the OTP word; skip amounts.
      const nums = [...t.matchAll(/(?<![\d₹.,])(\d{4,8})(?![\d,.]\d)/g)].map((m) => ({ v: m[1], i: m.index }));
      const w = t.search(OTP_WORDS);
      nums.sort((a, b) => Math.abs(a.i - w) - Math.abs(b.i - w));
      if (nums.length) otp = nums[0].v;
    }
    const am = t.match(/(?:rs\.?|inr|₹)\s?([\d,]+(?:\.\d{1,2})?)/i) || t.match(/([\d,]+(?:\.\d{1,2})?)\s?(?:rs\.?|rupees|रुपये|रुपए)/i);
    const amount = am ? am[1].replace(/,/g, '') : null;
    // Merchant: capitalised words after "at" / "to" (e.g. "at FLIPKART", "to Amazon Pay").
    const mm = t.match(/\b(?:at|to)\s+([A-Z][A-Za-z0-9&.'\-]*(?:\s+[A-Z][A-Za-z0-9&.'\-]*){0,3})/);
    const merchant = mm ? mm[1].trim() : null;
    return { otp, amount, merchant };
  }

  /**
   * @param {string} text  SMS body
   * @param {string} [sender] e.g. "VM-SBIINB" or "+91 98xxxxxx10"
   */
  function analyzeSms(text, sender) {
    const t = String(text || '');
    const flags = [];
    const { otp, amount, merchant } = extract(t);
    const links = findLinks(t);
    const hosts = links.map(hostOf);
    const st = senderType(sender);

    const isOtp = !!otp;
    const forPayment = isOtp && (amount !== null || PAY_WORDS.test(t));
    const forLogin = isOtp && !forPayment && LOGIN_WORDS.test(t);

    if (links.some((l) => /\.apk(\b|$)/i.test(l)) || /\.apk\b/i.test(t)) flags.push('sms_apk');
    if (hosts.some((h) => SHORTENERS.some((s) => h === s || h.endsWith('.' + s)))) flags.push('sms_short_link');
    if (hosts.some((h) => ODD_TLDS.includes(h.split('.').pop()))) flags.push('sms_odd_link');
    if (hosts.some((h) => /\d{1,3}(\.\d{1,3}){3}/.test(h))) flags.push('sms_ip_link');
    if (st === 'personal' && BANKY.test(t)) flags.push('sms_personal_bank');
    if (links.length && URGENT.test(t)) flags.push('sms_urgent_link');
    if (isOtp && /(share|tell|send|forward|बताएं|बताइए|भेजें|शेयर)/i.test(t) && !DONT_SHARE.test(t)) flags.push('sms_asks_share');

    // Known scam patterns (KYC, electricity, lottery, job...) from the call detector.
    const scam = D.analyze(t);
    const strong = ['sms_apk', 'sms_personal_bank', 'sms_asks_share', 'sms_ip_link'];
    let verdict;
    if (flags.some((f) => strong.includes(f)) || (scam.verdict === 'scam' && !isOtp) || (links.length && (flags.includes('sms_short_link') || flags.includes('sms_odd_link')) && (BANKY.test(t) || URGENT.test(t)))) {
      verdict = 'scam';
    } else if (isOtp) {
      verdict = 'otp';
    } else if (flags.length || scam.verdict === 'suspicious' || (links.length && BANKY.test(t))) {
      verdict = 'suspicious';
      if (links.length && !flags.length) flags.push('sms_link_check');
    } else verdict = 'safe';

    return {
      verdict,
      otp,
      otpMasked: otp ? '•'.repeat(Math.max(0, otp.length - 2)) + otp.slice(-2) : null,
      amount,
      merchant,
      purpose: forPayment ? 'payment' : forLogin ? 'login' : isOtp ? 'otp' : null,
      links,
      sender: sender || null,
      senderType: st,
      flags,
      scam: { category: scam.category, reasonIds: scam.reasonIds, verdict: scam.verdict },
    };
  }

  return { analyzeSms, extract, findLinks, senderType };
});
