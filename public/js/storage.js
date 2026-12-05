/* Local preferences and bounded, validated history for this browser. */
(function () {
  'use strict';
  const PREFIX = 'auvira-';
  const HISTORY_LIMIT = 30;
  const REPORT_LIMIT = 2000;
  const categories = new Set(window.ScamDetect.CATEGORIES.map((c) => c.id));
  const verdicts = new Set(['safe', 'suspicious', 'scam']);

  // Removing each old key after copying makes migration resumable after a storage error.
  for (const name of ['lang', 'name', 'history', 'reports']) {
    try {
      const old = localStorage.getItem('pp-' + name);
      if (old === null) continue;
      if (localStorage.getItem(PREFIX + name) === null) localStorage.setItem(PREFIX + name, old);
      localStorage.removeItem('pp-' + name);
    } catch { /* Storage can be unavailable in private browsing. */ }
  }

  /** Read a string preference, or null when storage is unavailable. */
  function get(name) {
    try { return localStorage.getItem(PREFIX + name); } catch { return null; }
  }
  /** Store a string preference, or remove it when value is null. */
  function set(name, value) {
    try {
      if (value === null) localStorage.removeItem(PREFIX + name);
      else localStorage.setItem(PREFIX + name, value);
    } catch { /* Checking and speaking still work when storage is full. */ }
  }
  function readList(name, limit, validate) {
    try {
      const list = JSON.parse(get(name));
      return Array.isArray(list) ? list.slice(0, limit).filter((r) => r && validate(r)) : null;
    } catch { return null; }
  }
  /** Return valid saved stories in newest-first order. */
  function readHistory() {
    return readList('history', HISTORY_LIMIT, (r) => typeof r.text === 'string' && verdicts.has(r.verdict) &&
      (r.category == null || categories.has(r.category)) && typeof r.at === 'string' && Number.isFinite(Date.parse(r.at))) || [];
  }
  /** Read local anonymous counts, returning null for a fresh installation. */
  function readReports() {
    return readList('reports', REPORT_LIMIT, (r) => verdicts.has(r.verdict) &&
      (categories.has(r.category) || r.category === 'other') && Number.isFinite(r.at));
  }
  window.AuviraStorage = { get, set, readHistory, readReports, HISTORY_LIMIT, REPORT_LIMIT };
})();
