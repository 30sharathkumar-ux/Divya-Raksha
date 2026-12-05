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

const { gzip } = require('node:zlib');
const { promisify } = require('node:util');
const { timingSafeEqual, createHash } = require('node:crypto');
const compress = promisify(gzip);
const MAX_REPORTS = 50_000;
const BODY_LIMIT = 10_000;
const SAVE_DELAY_MS = 3000;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const RATE_WINDOW_MS = 60_000;
const REPORTS_PER_WINDOW = 30;
const MAX_CLIENTS = 10_000;
const SECURITY_HEADERS = {
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'microphone=(self)',
  'X-Frame-Options': 'DENY',
};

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
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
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

let pendingSave;
let dirty = false;
let cachedTrends;
let validUntil = 0;

function flush() {
  clearTimeout(pendingSave);
  pendingSave = undefined;
  if (!dirty) return;
  saveDb(db);
  dirty = false;
}

function changed() {
  dirty = true;
  cachedTrends = undefined;
  if (!pendingSave) pendingSave = setTimeout(flush, SAVE_DELAY_MS);
}

function trends() {
  const now = Date.now();
  if (cachedTrends && now < validUntil) return cachedTrends;
  const weekAgo = now - WEEK_MS;
  const recent = db.reports.filter((r) => Date.parse(r.createdAt) >= weekAgo);
  const counts = {};
  recent.forEach((r) => (counts[r.category] = (counts[r.category] || 0) + 1));
  const byCategory = CATEGORIES.map((c) => ({ id: c.id, icon: c.icon, name: c.name, nameEn: c.nameEn, count: counts[c.id] || 0, tip: c.steps[0] }))
    .sort((a, b) => b.count - a.count);
  validUntil = recent.reduce((first, r) => Math.min(first, Date.parse(r.createdAt) + WEEK_MS + 1), Infinity);
  cachedTrends = {
    week: recent.length,
    scams: recent.filter((r) => r.verdict === 'scam').length,
    total: db.reports.length,
    byCategory,
  };
  return cachedTrends;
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
      if (size > BODY_LIMIT) {
        chunks.length = 0;
        reject(Object.assign(new Error('body too large'), { status: 413 }));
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
const clients = new Map();
function allowReport(ip, now) {
  // Entries are inserted in expiry order and never extended within a window.
  for (const [key, entry] of clients) {
    if (entry.until > now) break;
    clients.delete(key);
  }
  let entry = clients.get(ip);
  if (!entry) {
    if (clients.size >= MAX_CLIENTS) return false;
    entry = { count: 0, until: now + RATE_WINDOW_MS };
    clients.set(ip, entry);
  }
  return ++entry.count <= REPORTS_PER_WINDOW;
}

function canReset(req) {
  const token = process.env.ADMIN_TOKEN;
  const supplied = req.headers['x-admin-token'];
  if (process.env.SEED_DEMO !== 'true' || !token || !supplied) return false;
  const digest = (value) => createHash('sha256').update(value).digest();
  return timingSafeEqual(digest(token), digest(supplied));
}

async function api(req, res, pathname) {
  const route = `${req.method} ${pathname}`;
  if (route === 'GET /api/health') return send(res, 200, { ok: true });
  if (route === 'GET /api/trends') return send(res, 200, trends());
  if (route === 'POST /api/reports') {
    if (!allowReport(req.socket.remoteAddress, Date.now())) {
      res.setHeader('Retry-After', String(RATE_WINDOW_MS / 1000));
      return send(res, 429, { error: 'too many reports' });
    }
    if (!/^application\/json(?:\s*;\s*charset\s*=\s*(?:"utf-8"|utf-8))?$/i.test(req.headers['content-type'] || '')) {
      return send(res, 415, { error: 'application/json required' });
    }
    const b = await readBody(req);
    if (!b || typeof b !== 'object') return send(res, 400, { error: 'object required' });
    const category = CATEGORY_IDS.has(b.category) ? b.category : null;
    if (!category || !VERDICTS.has(b.verdict)) return send(res, 400, { error: 'category and verdict required' });
    db.reports.push({ category, verdict: b.verdict, createdAt: new Date().toISOString() });
    if (db.reports.length > MAX_REPORTS) db.reports = db.reports.slice(-MAX_REPORTS);
    changed();
    return send(res, 201, trends());
  }
  if (route === 'POST /api/reset-demo' && canReset(req)) {
    db = { reports: demoReports() };
    changed();
    return send(res, 200, { ok: true });
  }
  return send(res, 404, { error: 'not found' });
}

// ---------- static files ----------
async function serveStatic(req, res, pathname) {
  if (!['GET', 'HEAD'].includes(req.method)) return send(res, 404, 'not found', 'text/plain');
  const relative = path.extname(pathname) ? pathname : '/index.html';
  const file = path.resolve(PUBLIC_DIR, '.' + relative);
  if (!file.startsWith(PUBLIC_DIR + path.sep)) return send(res, 403, 'forbidden', 'text/plain');
  let stat;
  try {
    stat = await fs.promises.stat(file);
  } catch (error) {
    if (!['ENOENT', 'ENOTDIR'].includes(error.code)) throw error;
  }
  if (!stat?.isFile()) return send(res, 404, 'not found', 'text/plain');
  const etag = 'W/"' + stat.size + '-' + stat.mtimeMs + '"';
  const hashed = /[.-][a-f0-9]{8,}\.(?:js|css|svg|png)$/i.test(file);
  res.setHeader('ETag', etag);
  res.setHeader('Vary', 'Accept-Encoding');
  res.setHeader('Cache-Control', hashed ? 'public, max-age=31536000, immutable' : 'no-cache');
  if ((req.headers['if-none-match'] || '').split(/,\s*/).some((tag) => tag === etag || tag === '*')) {
    res.writeHead(304);
    return res.end();
  }
  res.setHeader('Content-Type', MIME[path.extname(file)] || 'application/octet-stream');
  if (req.method === 'HEAD') return res.end();
  const data = await fs.promises.readFile(file);
  const gzipAccepted = (req.headers['accept-encoding'] || '').split(',').some((item) =>
    /^\s*gzip\s*(?:;\s*q=(?:1(?:\.0{1,3})?|0?\.\d{1,3}))?\s*$/i.test(item) &&
    !/q=0?\.0+\s*$/.test(item));
  if (gzipAccepted && data.length >= 1024 && !['.png', '.ico'].includes(path.extname(file))) {
    res.setHeader('Content-Encoding', 'gzip');
    return res.end(await compress(data));
  }
  res.end(data);
}

const server = http.createServer(async (req, res) => {
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) res.setHeader(name, value);
  try {
    // Validate the original path before URL normalization can discard dot segments.
    const pathname = decodeURIComponent(req.url.split('?')[0]);
    if (!pathname.startsWith('/') || pathname.includes('\0')) return send(res, 400, 'bad path', 'text/plain');
    if (pathname.includes('\\') || pathname.includes(':') || pathname.split('/').includes('..')) {
      return send(res, 403, 'forbidden', 'text/plain');
    }
    if (pathname.startsWith('/api/')) await api(req, res, pathname);
    else await serveStatic(req, res, pathname);
  } catch (error) {
    const status = error.status || (error instanceof URIError || error.message === 'invalid JSON' ? 400 : 500);
    send(res, status, { error: status === 500 ? 'internal error' : error.message });
  }
});

server.on('close', flush);
if (require.main === module) {
  for (const signal of ['SIGTERM', 'SIGINT']) process.once(signal, () => server.close());
  server.listen(PORT, () => console.log(`Auvira running at http://localhost:${PORT}`));
}

module.exports = { server };
