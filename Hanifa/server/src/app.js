import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { HttpError, readJson, parseCookies, Limiter, clientIp } from './http.js';
import { openDb } from './db.js';
import { createMailer } from './mailer.js';
import { buildRoutes, SESSION_COOKIE } from './routes.js';
import { sha256 } from './security.js';

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg',
};
// Only these parts of the project folder are ever served (never server/, data/, .env, _originals/).
const PUBLIC_PREFIXES = ['/css/', '/js/', '/assets/'];
const PAGES = { '/': '/index.html', '/admin': '/admin.html' };

const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",           // the pages use inline onclick="" handlers
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src https://fonts.gstatic.com",
  "img-src 'self' data: https:",
  "media-src 'self' https:",
  "frame-src https://www.youtube.com https://www.youtube-nocookie.com",
  "connect-src 'self'",
  "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'",
].join('; ');

function matchRoute(routes, method, pathname) {
  for (const r of routes) {
    if (r.method !== method) continue;
    if (!r.path.includes(':')) { if (r.path === pathname) return { r, params: {} }; continue; }
    const a = r.path.split('/'), b = pathname.split('/');
    if (a.length !== b.length) continue;
    const params = {};
    if (a.every((seg, i) => (seg.startsWith(':') ? (params[seg.slice(1)] = decodeURIComponent(b[i]), true) : seg === b[i]))) return { r, params };
  }
  return null;
}

export function createApp(cfg, deps = {}) {
  const db = deps.db || openDb(cfg.dbPath);
  const mailer = deps.mailer || createMailer(cfg);
  const limiter = new Limiter();
  const { routes, queries } = buildRoutes({ db, cfg, mailer, limiter });
  const origin = new URL(cfg.baseUrl).origin;

  const sessionUser = db.prepare(`SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
                                  WHERE s.token_hash = ? AND s.expires_at > ?`);
  const cleanup = db.prepare('DELETE FROM sessions WHERE expires_at <= ?');
  const cleanupTok = db.prepare('DELETE FROM tokens WHERE expires_at <= ?');
  const timer = setInterval(() => { cleanup.run(Date.now()); cleanupTok.run(Date.now()); limiter.sweep(); }, 600000);
  timer.unref();

  function sendJson(res, status, body, cookies) {
    const data = JSON.stringify(body);
    res.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8', 'Content-Length': Buffer.byteLength(data),
      'Cache-Control': 'no-store', ...(cookies.length ? { 'Set-Cookie': cookies } : {}),
    });
    res.end(data);
  }

  async function handleApi(req, res, url) {
    const found = matchRoute(routes, req.method, url.pathname);
    const cookies = [];
    try {
      if (!found) throw new HttpError(404, 'notFound');
      const { r, params } = found;
      if (req.method !== 'GET') {
        // Cross-site form posts are refused; configured origins are for the Vercel proxy only.
        const o = req.headers.origin;
        if (o) {
          let origin;
          try { origin = new URL(o); } catch { throw new HttpError(403, 'errGeneric'); }
          if (origin.host !== req.headers.host && !cfg.allowedOrigins.includes(origin.origin)) {
            throw new HttpError(403, 'errGeneric');
          }
        }
      }
      const c = {
        req, res, params, query: url.searchParams, ip: clientIp(req, cfg.trustProxy),
        body: {}, user: null, sessionHash: null, setCookie: (h) => cookies.push(h),
      };
      const sid = parseCookies(req.headers.cookie)[SESSION_COOKIE];
      if (sid) { c.sessionHash = sha256(sid); c.user = sessionUser.get(c.sessionHash, Date.now()) || null; }
      if ((r.opts.auth || r.opts.admin) && !c.user) throw new HttpError(401, 'unauthorized');
      if (r.opts.admin && c.user.role !== 'admin') throw new HttpError(403, 'forbidden');
      if (req.method !== 'GET' && req.method !== 'DELETE' && !r.opts.raw) c.body = await readJson(req);
      const out = await r.handler(c);
      if (out?.redirect) { res.writeHead(302, { Location: out.redirect, 'Cache-Control': 'no-store', ...(cookies.length ? { 'Set-Cookie': cookies } : {}) }); return res.end(); }
      if (out && out.status && out.body) return sendJson(res, out.status, out.body, cookies);
      return sendJson(res, 200, out ?? { ok: true }, cookies);
    } catch (e) {
      if (e instanceof HttpError) return sendJson(res, e.status, { error: e.code }, cookies);
      console.error('API error:', e);
      return sendJson(res, 500, { error: 'errGeneric' }, cookies);
    }
  }

  function serveStatic(req, res, url) {
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, { Allow: 'GET, HEAD' }); return res.end(); }
    let p;
    try { p = decodeURIComponent(url.pathname); } catch { res.writeHead(400); return res.end(); }
    if (PAGES[p]) p = PAGES[p];
    const allowed = p === '/index.html' || p === '/admin.html' || PUBLIC_PREFIXES.some((x) => p.startsWith(x));
    const file = path.resolve(cfg.publicDir, '.' + p);
    if (!allowed || p.includes('\0') || !file.startsWith(cfg.publicDir + path.sep)) { res.writeHead(404); return res.end('Not found'); }
    fs.stat(file, (err, st) => {
      if (err || !st.isFile()) { res.writeHead(404); return res.end('Not found'); }
      const ext = path.extname(file).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME[ext] || 'application/octet-stream', 'Content-Length': st.size,
        'Cache-Control': p.endsWith('.html') ? 'no-cache' : 'public, max-age=86400',
      });
      if (req.method === 'HEAD') return res.end();
      fs.createReadStream(file).pipe(res);
    });
  }

  /** Uploaded lectures and books: served with Range support so video/audio can seek on phones. */
  function serveMedia(req, res, url) {
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, { Allow: 'GET, HEAD' }); return res.end(); }
    let name;
    try { name = decodeURIComponent(url.pathname.slice('/media/'.length)); } catch { res.writeHead(400); return res.end(); }
    if (!/^[\w.-]+$/.test(name) || name.startsWith('.')) { res.writeHead(404); return res.end('Not found'); }
    const file = path.join(cfg.mediaDir, name);
    fs.stat(file, (err, st) => {
      if (err || !st.isFile()) { res.writeHead(404); return res.end('Not found'); }
      const type = MIME[path.extname(name).toLowerCase()] || 'application/octet-stream';
      const base = { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=86400' };
      const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
      let start = 0, end = st.size - 1, status = 200;
      if (m && (m[1] || m[2])) {
        if (m[1]) { start = Number(m[1]); if (m[2]) end = Math.min(Number(m[2]), end); }
        else { start = Math.max(st.size - Number(m[2]), 0); }
        if (start > end || start >= st.size) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); return res.end(); }
        status = 206; base['Content-Range'] = `bytes ${start}-${end}/${st.size}`;
      }
      res.writeHead(status, { ...base, 'Content-Length': end - start + 1 });
      if (req.method === 'HEAD') return res.end();
      fs.createReadStream(file, { start, end }).pipe(res);
    });
  }

  const server = http.createServer((req, res) => {
    res.setHeader('Content-Security-Policy', CSP);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Frame-Options', 'DENY');
    if (cfg.production) res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname.startsWith('/api/')) handleApi(req, res, url);
    else if (url.pathname.startsWith('/media/')) {
      // Course files are for signed-in students only.
      const sid = parseCookies(req.headers.cookie)[SESSION_COOKIE];
      if (!sid || !sessionUser.get(sha256(sid), Date.now())) { res.writeHead(401); return res.end('Please sign in'); }
      serveMedia(req, res, url);
    }
    else serveStatic(req, res, url);
  });
  server.on('close', () => { clearInterval(timer); if (!deps.db) db.close(); });
  return { server, db, mailer, queries };
}
