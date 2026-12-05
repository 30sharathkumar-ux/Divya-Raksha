/* Shared seven-day board for the Node API and the offline demo. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./detect'));
  else root.AuviraReports = factory(root.ScamDetect);
})(typeof self !== 'undefined' ? self : this, function (detect) {
  'use strict';
  const HOUR_MS = 60 * 60 * 1000;
  const WEEK_MS = 7 * 24 * HOUR_MS;
  const DEMO_COUNTS = { digital_arrest: 14, kyc: 11, otp: 9, electricity: 8, upi: 6, family: 5, lottery: 4, job: 4, investment: 3, remote: 2 };

  /** Generate a reproducible spread of example reports across the last week. */
  function demoReports(now = Date.now()) {
    const reports = [];
    for (const [index, [category, count]] of Object.entries(DEMO_COUNTS).entries()) {
      for (let i = 0; i < count; i++) {
        const hoursAgo = (index * 7 + i * 13) % 160;
        reports.push({ category, verdict: i % 5 === 4 ? 'suspicious' : 'scam', at: now - hoursAgo * HOUR_MS });
      }
    }
    return reports;
  }

  /**
   * Count reports once and find the next time an entry ages out of the window.
   * @param {object[]} reports Browser rows have numeric at, server rows have ISO createdAt.
   * @param {number} now Current time in milliseconds.
   * @returns {{board: object, expires: number}} Sorted totals and the first invalid cache time.
   */
  function summarize(reports, now = Date.now()) {
    const counts = new Map();
    let week = 0;
    let scams = 0;
    let expires = Infinity;
    for (const report of reports) {
      const at = report.at ?? Date.parse(report.createdAt);
      if (at < now - WEEK_MS) continue;
      week++;
      if (report.verdict === 'scam') scams++;
      counts.set(report.category, (counts.get(report.category) || 0) + 1);
      expires = Math.min(expires, at + WEEK_MS + 1);
    }
    const byCategory = detect.CATEGORIES.map(({ id, icon, name, nameEn, steps }) => ({
      id, icon, name, nameEn, count: counts.get(id) || 0, tip: steps[0],
    })).sort((a, b) => b.count - a.count);
    return { board: { week, scams, total: reports.length, byCategory }, expires };
  }
  return { demoReports, summarize };
});
