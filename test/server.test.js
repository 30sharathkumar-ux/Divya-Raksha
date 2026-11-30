'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const os = require('node:os');
const fs = require('node:fs');
const path = require('node:path');

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'auvira-'));
const { server } = require('../server.js');

let base;
test.before(() => new Promise((r) => server.listen(0, () => { base = `http://localhost:${server.address().port}`; r(); })));
test.after(() => server.close());

const j = async (p, opts = {}) => {
  const res = await fetch(base + p, { headers: { 'Content-Type': 'application/json' }, ...opts, body: opts.body && JSON.stringify(opts.body) });
  return { status: res.status, body: await res.json() };
};

test('serves the app shell', async () => {
  const res = await fetch(base + '/');
  assert.equal(res.status, 200);
  assert.match(await res.text(), /Auvira/);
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
