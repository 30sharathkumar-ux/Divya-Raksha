'use strict';
/*
 * Divya Raksha server: serves the web app and a tiny JSON API that keeps an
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
const reports = require('./public/js/reports');
const GZIP_MIN_BYTES = 1024;
const RATE_WINDOW_MS = 60_000;
const REPORTS_PER_WINDOW = 30;
const MAX_CLIENTS = 10_000;
const SECURITY_HEADERS = {
  'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; connect-src 'self' https://fonts.googleapis.com https://fonts.gstatic.com; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'microphone=(self)',
  'X-Frame-Options': 'DENY',
};

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'storage');
const SEED_DEMO = (process.env.SEED_DEMO || 'true').toLowerCase() !== 'false';
const PUBLIC_DIR = path.join(__dirname, 'public');
const PUBLIC_REAL = fs.realpathSync(PUBLIC_DIR);
const DB_FILE = path.join(DATA_DIR, 'reports.json');
const { CATEGORIES } = require('./public/js/detect.js');
const CATEGORY_IDS = new Set(CATEGORIES.map((c) => c.id).concat('other'));
const VERDICTS = new Set(['scam', 'suspicious', 'safe']);
const REPORT_KEYS = new Set(['category', 'verdict', 'createdAt', 'demo']);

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
  return reports.demoReports().map(({ category, verdict, at }) => ({
    category, verdict, createdAt: new Date(at).toISOString(), demo: true,
  }));
}

function isStoredReport(report) {
  return Boolean(report && typeof report === 'object' && !Array.isArray(report) &&
    CATEGORY_IDS.has(report.category) && VERDICTS.has(report.verdict) &&
    typeof report.createdAt === 'string' && Number.isFinite(Date.parse(report.createdAt)) &&
    (report.demo === undefined || typeof report.demo === 'boolean') &&
    Object.keys(report).every((key) => REPORT_KEYS.has(key)));
}

function loadDb() {
  try {
    const stored = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    if (!stored || !Array.isArray(stored.reports)) throw new Error('Invalid reports database');
    const invalidIndex = stored.reports.findIndex((report) => !isStoredReport(report));
    if (invalidIndex !== -1) throw new Error(`Invalid reports database: report ${invalidIndex} is invalid`);
    return { reports: stored.reports.slice(-MAX_REPORTS) };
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
  if (!pendingSave) pendingSave = setTimeout(flushScheduled, SAVE_DELAY_MS);
}

function flushScheduled() {
  try {
    flush();
  } catch (error) {
    console.error('Could not save anonymous counts:', error.code);
    pendingSave = setTimeout(flushScheduled, SAVE_DELAY_MS);
  }
}

function trends() {
  const now = Date.now();
  if (!cachedTrends || now >= cachedTrends.expires) cachedTrends = reports.summarize(db.reports, now);
  return cachedTrends.board;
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
      if (size > BODY_LIMIT) return;
      size += c.length;
      if (size > BODY_LIMIT) {
        chunks.length = 0;
        reject(Object.assign(new Error('body too large'), { status: 413 }));
      } else chunks.push(c);
    });
    req.on('end', () => {
      if (size > BODY_LIMIT) return;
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
const gzipCache = new Map();
function gzipFile(file, etag) {
  const previous = gzipCache.get(file);
  if (previous?.etag === etag) return previous.body;
  const body = fs.promises.readFile(file).then(compress);
  gzipCache.set(file, { etag, body });
  body.catch(() => {
    if (gzipCache.get(file)?.body === body) gzipCache.delete(file);
  });
  return body;
}

async function serveStatic(req, res, pathname) {
  if (!['GET', 'HEAD'].includes(req.method)) return send(res, 404, 'not found', 'text/plain');
  const relative = path.extname(pathname) ? pathname : '/index.html';
  let file = path.resolve(PUBLIC_DIR, '.' + relative);
  if (!file.startsWith(PUBLIC_DIR + path.sep)) return send(res, 403, 'forbidden', 'text/plain');
  let stat;
  try {
    file = await fs.promises.realpath(file);
    if (!file.startsWith(PUBLIC_REAL + path.sep)) return send(res, 403, 'forbidden', 'text/plain');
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
  const gzipAccepted = (req.headers['accept-encoding'] || '').split(',').some((item) =>
    /^\s*gzip\s*(?:;\s*q=(?:1(?:\.0{1,3})?|0?\.\d{1,3}))?\s*$/i.test(item) &&
    !/q=0?\.0+\s*$/.test(item));
  if (gzipAccepted && stat.size >= GZIP_MIN_BYTES && !['.png', '.ico'].includes(path.extname(file))) {
    const body = await gzipFile(file, etag);
    res.setHeader('Content-Encoding', 'gzip');
    return res.end(body);
  }
  res.end(await fs.promises.readFile(file));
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
  server.listen(PORT, () => console.log(`Divya Raksha running at http://localhost:${PORT}`));
}

module.exports = { server };
