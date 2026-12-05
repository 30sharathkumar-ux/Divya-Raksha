/* Verify capped storage and write coalescing across real HTTP requests. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { setTimeout: wait } = require('node:timers/promises');

test('invalid persisted reports fail at startup with a clear error', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'auvira-invalid-db-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.writeFileSync(path.join(dir, 'reports.json'), JSON.stringify({ reports: [null] }));
  const result = spawnSync(process.execPath, ['-e', "require('./server.js')"], {
    cwd: path.join(__dirname, '..'),
    env: { ...process.env, DATA_DIR: dir },
    encoding: 'utf8',
  });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Invalid reports database: report 0 is invalid/);
});

test('reports become visible immediately, batch on disk and survive shutdown at the cap', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'auvira-cap-'));
  process.env.DATA_DIR = dir;
  const file = path.join(dir, 'reports.json');
  const old = { category: 'kyc', verdict: 'safe', createdAt: '2020-01-01T00:00:00Z' };
  fs.writeFileSync(file, JSON.stringify({ reports: Array(50_000).fill(old) }));
  const { server } = require('../server');
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const initial = fs.statSync(file).mtimeMs;
  const base = 'http://127.0.0.1:' + server.address().port;
  const report = async () => {
    const res = await fetch(base + '/api/reports', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: '{"category":"family","verdict":"scam"}',
    });
    assert.equal(res.status, 201);
    return res.json();
  };
  try {
    const first = await report();
    const second = await report();
    assert.equal(first.week, 1);
    assert.equal(second.week, 2);
    assert.equal(second.total, 50_000);
    assert.equal(fs.statSync(file).mtimeMs, initial);
    const deadline = Date.now() + 8000;
    while (fs.statSync(file).mtimeMs === initial && Date.now() < deadline) await wait(100);
    const saved = JSON.parse(fs.readFileSync(file)).reports;
    assert.equal(saved.filter((r) => r.category === 'family').length, 2);
    await report();
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
  const flushed = JSON.parse(fs.readFileSync(file)).reports;
  assert.equal(flushed.length, 50_000);
  assert.equal(flushed.filter((r) => r.category === 'family').length, 3);
});
