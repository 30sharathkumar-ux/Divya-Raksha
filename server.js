'use strict';
/*
 * Auvira server: serves the web app and a tiny JSON API that keeps an
 * anonymous count of which scam types people are reporting (no text, no
 * phone numbers, no personal data is stored).
 * No dependencies, no API keys required.
 */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'storage');
const SEED_DEMO = (process.env.SEED_DEMO || 'true').toLowerCase() !== 'false';
const PUBLIC_DIR = path.join(__dirname, 'public');
const DB_FILE = path.join(DATA_DIR, 'reports.json');
const { CATEGORIES } = require('./public/js/detect.js');
const CATEGORY_IDS = new Set(CATEGORIES.map((c) => c.id).concat('other'));
const VERDICTS = new Set(['scam', 'suspicious', 'safe']);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json',
};

// ---------- storage ----------
function demoReports() {
  const now = Date.now();
  const hour = 60 * 60 * 1000;
  const mix = { digital_arrest: 14, kyc: 11, otp: 9, electricity: 8, upi: 6, family: 5, lottery: 4, job: 4, investment: 3, remote: 2 };
  const out = [];
  let i = 0;
  for (const [category, n] of Object.entries(mix)) {
    for (let k = 0; k < n; k++) {
      out.push({ category, verdict: k % 5 === 4 ? 'suspicious' : 'scam', createdAt: new Date(now - ((i * 7 + k * 13) % 160) * hour).toISOString(), demo: true });
    }
    i++;
  }
  return out;
}

function loadDb() {
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  } catch {
    const db = { reports: SEED_DEMO ? demoReports() : [] };
    saveDb(db);
    return db;
  }
}

function saveDb(db) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = DB_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db));
  fs.renameSync(tmp, DB_FILE);
}

let db = loadDb();

function trends() {
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const recent = db.reports.filter((r) => Date.parse(r.createdAt) >= weekAgo);
  const counts = {};
  recent.forEach((r) => (counts[r.category] = (counts[r.category] || 0) + 1));
  const byCategory = CATEGORIES.map((c) => ({ id: c.id, icon: c.icon, name: c.name, nameEn: c.nameEn, count: counts[c.id] || 0, tip: c.steps[0] }))
    .sort((a, b) => b.count - a.count);
  return {
    week: recent.length,
    scams: recent.filter((r) => r.verdict === 'scam').length,
    total: db.reports.length,
    byCategory,
  };
}

// ---------- helpers ----------
function send(res, status, body, type = 'application/json; charset=utf-8') {
  const data = typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body);
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(data);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > 10_000) {
        reject(new Error('body too large'));
        req.destroy();
      } else chunks.push(c);
    });
    req.on('end', () => {
      try {
        resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {});
      } catch {
        reject(new Error('invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

// ---------- API ----------
async function api(req, res, url) {
  const route = `${req.method} ${url.pathname}`;
  if (route === 'GET /api/health') return send(res, 200, { ok: true });
  if (route === 'GET /api/trends') return send(res, 200, trends());
  if (route === 'POST /api/reports') {
    const b = await readBody(req);
    const category = CATEGORY_IDS.has(b.category) ? b.category : null;
    if (!category || !VERDICTS.has(b.verdict)) return send(res, 400, { error: 'category and verdict required' });
    db.reports.push({ category, verdict: b.verdict, createdAt: new Date().toISOString() });
    if (db.reports.length > 50_000) db.reports = db.reports.slice(-50_000);
    saveDb(db);
    return send(res, 201, trends());
  }
  if (route === 'POST /api/reset-demo') {
    db = { reports: demoReports() };
    saveDb(db);
    return send(res, 200, { ok: true });
  }
  return send(res, 404, { error: 'not found' });
}

// ---------- static files ----------
function serveStatic(req, res, url) {
  let rel = decodeURIComponent(url.pathname);
  if (rel === '/' || !path.extname(rel)) rel = '/index.html';
  const file = path.normalize(path.join(PUBLIC_DIR, rel));
  if (!file.startsWith(PUBLIC_DIR)) return send(res, 403, 'forbidden', 'text/plain');
  fs.readFile(file, (err, data) => {
    if (err) return send(res, 404, 'not found', 'text/plain');
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  try {
    if (url.pathname.startsWith('/api/')) await api(req, res, url);
    else serveStatic(req, res, url);
  } catch (e) {
    send(res, 400, { error: e.message });
  }
});

if (require.main === module) {
  server.listen(PORT, () => console.log(`Auvira running at http://localhost:${PORT}`));
}

module.exports = { server };
