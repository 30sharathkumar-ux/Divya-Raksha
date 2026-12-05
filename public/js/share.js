/*
 * Divya Raksha - writes the message a person sends to family on WhatsApp/SMS.
 * It is a real, readable message ("Hi, this is Sunita… someone tried to scam me…
 * they claimed to be police… the app says it's a scam… I'm fine / please call me"),
 * not a copy of the raw text. The original text is only added if the person asks,
 * and any OTP in it is masked.
 * compose(ctx, options, t) - t is the translation function from i18n.js.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ShareMsg = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /** Replace an identified one-time code before including original text in a family message. */
  function maskOtp(text, otp) {
    if (!otp) return text;
    return String(text).split(otp).join('•'.repeat(Math.max(0, otp.length - 2)) + otp.slice(-2));
  }

  /**
   * @param {object} ctx
   *   source: 'call' | 'sms' | 'sos'
   *   verdict: 'scam' | 'suspicious' | 'safe' | 'otp' (optional for sos)
   *   category: localised scam-type name (optional)
   *   reasonIds: ids of what the scammer did (detector reason ids / SMS flags)
   *   sms: SMS analysis (for source 'sms')
   *   text: what the person said / the SMS text
   *   tip: one safety tip (used in "warn others")
   * @param {{mode?: 'inform'|'help'|'warn', name?: string, includeOriginal?: boolean}} opts
   * @param {(key: string, vars?: object) => any} t
   */
  function compose(ctx, opts, t) {
    const mode = opts.mode || 'inform';
    const name = (opts.name || '').trim();
    const L = [];
    const blank = () => L.length && L[L.length - 1] !== '' && L.push('');

    L.push(name ? t('msg_hello_name', { name }) : t('msg_hello'));
    blank();
    L.push(t('msg_' + mode + '_open'));

    const sms = ctx.sms || null;
    const phrases = [...new Set((ctx.reasonIds || []).map((id) => t('sum_' + id)).filter((p) => typeof p === 'string' && !p.startsWith('sum_')))].slice(0, 4);

    if (sms && sms.verdict === 'otp') {
      blank();
      if (sms.amount) {
        const amount = Number(sms.amount).toLocaleString('en-IN');
        L.push(t('msg_intro_otp', { amount, merchant: sms.merchant ? t('msg_merchant', { merchant: sms.merchant }) : '' }));
      } else L.push(t('msg_intro_otp_plain'));
      if (mode === 'help') L.push(t('msg_otp_not_me'));
    } else if (phrases.length) {
      blank();
      L.push(ctx.source === 'sms' ? t('msg_intro_sms', { from: sms && sms.sender ? t('msg_from', { sender: sms.sender }) : '' }) : t('msg_intro_call'));
      phrases.forEach((p) => L.push('• ' + p));
    } else if (ctx.source === 'sos' || !ctx.verdict) {
      blank();
      L.push(t('msg_intro_generic'));
    }

    if (ctx.verdict) {
      blank();
      L.push(t('msg_verdict', { verdict: t('msg_v_' + ctx.verdict), category: ctx.category ? t('msg_category', { cat: ctx.category }) : '' }));
    }

    blank();
    L.push(mode === 'warn' ? t('msg_warn_close', { tip: ctx.tip || '' }).replace(/\s{2,}/g, ' ') : t('msg_' + mode + '_close'));

    if (opts.note && opts.note.trim()) {
      blank();
      L.push(t('msg_note', { note: opts.note.trim() }));
    }

    if (opts.includeOriginal && ctx.text) {
      blank();
      L.push(t('msg_original'));
      L.push('"' + maskOtp(ctx.text, sms && sms.otp) + '"');
    }
    blank();
    L.push(t('msg_footer'));
    return L.join('\n');
  }

  return { compose, maskOtp };
});
