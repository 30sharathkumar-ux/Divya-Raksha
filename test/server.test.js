/* HTTP contract and persistence checks against an isolated data directory. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const os = require('node:os');
const fs = require('node:fs');
const path = require('node:path');

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'auvira-'));
process.env.SEED_DEMO = 'true';
delete process.env.ADMIN_TOKEN;
const { server } = require('../server.js');

let base;
test.before(() => new Promise((r) => server.listen(0, () => { base = `http://localhost:${server.address().port}`; r(); })));
test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
  const { reports } = JSON.parse(fs.readFileSync(path.join(process.env.DATA_DIR, 'reports.json')));
  assert.ok(reports.some((r) => !r.demo));
  for (const r of reports.filter((r) => !r.demo)) {
    assert.deepEqual(Object.keys(r).sort(), ['category', 'createdAt', 'verdict']);
  }
  fs.rmSync(process.env.DATA_DIR, { recursive: true, force: true });
});

const j = async (p, opts = {}) => {
  const res = await fetch(base + p, { headers: { 'Content-Type': 'application/json' }, ...opts, body: opts.body && JSON.stringify(opts.body) });
  return { status: res.status, body: await res.json() };
};

test('serves the app shell', async () => {
  const res = await fetch(base + '/');
  assert.equal(res.status, 200);
  assert.match(await res.text(), /Divya Raksha/);
});

test('trends include demo data sorted by count', async () => {
  const t = (await j('/api/trends')).body;
  assert.ok(t.week > 0);
  assert.equal(t.byCategory[0].id, 'digital_arrest');
});

test('a report is counted and nothing personal is stored', async () => {
  const before = (await j('/api/trends')).body.byCategory.find((c) => c.id === 'remote').count;
  const r = await j('/api/reports', { method: 'POST', body: { category: 'remote', verdict: 'scam', text: 'my phone 9999999999' } });
  assert.equal(r.status, 201);
  assert.equal(r.body.byCategory.find((c) => c.id === 'remote').count, before + 1);
  const stored = fs.readFileSync(path.join(process.env.DATA_DIR, 'reports.json'), 'utf8');
  assert.ok(!stored.includes('9999999999'));
});

test('rejects bad reports', async () => {
  assert.equal((await j('/api/reports', { method: 'POST', body: { category: 'nope', verdict: 'scam' } })).status, 400);
  assert.equal((await j('/api/reports', { method: 'POST', body: { category: 'kyc', verdict: 'maybe' } })).status, 400);
});

test('health, trend totals and unknown API routes', async () => {
  assert.deepEqual(await j('/api/health'), { status: 200, body: { ok: true } });
  assert.equal((await j('/api/missing')).status, 404);
  const { week, total, scams, byCategory } = (await j('/api/trends')).body;
  assert.ok(total >= week && week >= scams);
  assert.ok(byCategory.every((c, i) => Number.isInteger(c.count) && typeof c.tip === 'string' &&
    (i === 0 || byCategory[i - 1].count >= c.count)));
});

test('rejects malformed, oversized and unsupported report bodies', async () => {
  for (const [type, body, expected] of [
    ['application/json', '{', 400], ['application/json', 'null', 400],
    ['text/plain', '{}', 415], ['application/jsonp', '{}', 415],
    ['application/json', ' '.repeat(10_001), 413],
  ]) {
    const res = await fetch(base + '/api/reports', { method: 'POST', headers: { 'Content-Type': type }, body });
    assert.equal(res.status, expected);
  }
});

test('reset requires explicit seeding and the matching administrator token', async () => {
  const reset = (token) => fetch(base + '/api/reset-demo', { method: 'POST', headers: { 'X-Admin-Token': token } });
  assert.equal((await reset('')).status, 404);
  process.env.ADMIN_TOKEN = 'fixture-only';
  try {
    delete process.env.SEED_DEMO;
    assert.equal((await reset('fixture-only')).status, 404);
    process.env.SEED_DEMO = 'true';
    assert.equal((await reset('wrong')).status, 404);
    assert.equal((await reset('fixture-only')).status, 200);
  } finally {
    delete process.env.ADMIN_TOKEN;
    process.env.SEED_DEMO = 'true';
  }
});

test('safe path boundaries and security headers on success and failure', async () => {
  for (const [pathname, status] of [
    ['/', 200], ['/api/health', 200], ['/missing.css', 404], ['/unused/%2e%2e%2findex.html', 403],
    ['/invalid%00.css', 400], ['/incomplete%', 400],
  ]) {
    const res = await fetch(base + pathname);
    assert.equal(res.status, status, pathname);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.headers.get('referrer-policy'), 'no-referrer');
    assert.equal(res.headers.get('permissions-policy'), 'microphone=(self)');
    assert.equal(res.headers.get('x-frame-options'), 'DENY');
    assert.match(res.headers.get('content-security-policy'), /script-src 'self';/);
  }
});

test('static assets support gzip and conditional requests', async () => {
  const plain = await fetch(base + '/css/styles.css', { headers: { 'Accept-Encoding': 'gzip;q=0' } });
  const gz = await fetch(base + '/css/styles.css', { headers: { 'Accept-Encoding': 'gzip' } });
  assert.equal(gz.headers.get('content-encoding'), 'gzip');
  assert.equal(plain.headers.get('content-encoding'), null);
  assert.equal(await gz.text(), await plain.text());
  const cached = await fetch(base + '/css/styles.css', { headers: { 'If-None-Match': gz.headers.get('etag') } });
  assert.equal(cached.status, 304);
  assert.equal((await fetch(base + '/', { method: 'HEAD' })).headers.get('cache-control'), 'no-cache');
});

test('fingerprinted assets are immutable and a read failure stays private', async (t) => {
  const fixture = fs.mkdtempSync(path.join(__dirname, '../public/asset-test-'));
  t.after(() => fs.rmSync(fixture, { recursive: true, force: true }));
  const filename = path.join(fixture, 'sample.1234abcd.js');
  fs.writeFileSync(filename, '// cache fixture');
  const url = base + '/' + path.basename(fixture) + '/sample.1234abcd.js';
  const ok = await fetch(url);
  assert.equal(ok.headers.get('cache-control'), 'public, max-age=31536000, immutable');
  t.mock.method(fs.promises, 'readFile', async () => { throw new Error('private disk detail'); });
  const failed = await fetch(url);
  assert.equal(failed.status, 500);
  assert.deepEqual(await failed.json(), { error: 'internal error' });
  assert.equal(failed.headers.get('cache-control'), 'no-store');
});

test('report bursts are limited and public reads remain available', async () => {
  let res;
  for (let i = 0; i <= 30; i++) {
    res = await fetch(base + '/api/reports', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category: 'kyc', verdict: 'scam' }),
    });
    if (res.status === 429) break;
    assert.equal(res.status, 201);
  }
  assert.equal(res.status, 429);
  assert.ok(Number(res.headers.get('retry-after')) > 0);
  assert.equal((await j('/api/trends')).status, 200);
});

test('weekly counts expire at the millisecond after the seven-day boundary', () => {
  const { demoReports, summarize } = require('../public/js/reports');
  const start = Date.UTC(2025, 0, 1);
  const end = start + 7 * 86400000;
  const [row] = demoReports(start);
  const rows = [row, { category: 'other', verdict: 'safe', createdAt: new Date(start).toISOString() }];
  const { board, expires } = summarize(rows, end);
  assert.equal(board.week, 2);
  assert.equal(board.scams, 1);
  assert.equal(expires, end + 1);
  const expired = summarize(rows, expires);
  assert.equal(expired.board.total, 2);
  assert.equal(expired.board.week, 0);
  assert.equal(expired.expires, Infinity);
});
