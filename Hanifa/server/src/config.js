import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const SERVER_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** Minimal .env reader (KEY=value per line). Existing environment variables win. */
export function loadEnvFile(file = path.join(SERVER_DIR, '.env')) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/i);
    if (!m || line.trim().startsWith('#')) continue;
    let v = m[2];
    if (/^(".*"|'.*')$/.test(v)) v = v.slice(1, -1);
    if (!(m[1] in process.env)) process.env[m[1]] = v;
  }
}

const bool = (v, d) => (v === undefined || v === '' ? d : /^(1|true|yes)$/i.test(v));

export function loadConfig(env = process.env) {
  const port = Number(env.PORT || 3000);
  const baseUrl = (env.BASE_URL || `http://localhost:${port}`).replace(/\/+$/, '');
  const allowedOrigins = (env.FRONTEND_ORIGINS || '').split(',').map((v) => v.trim()).filter(Boolean).map((v) => {
    let url;
    try { url = new URL(v); } catch { throw new Error(`Invalid FRONTEND_ORIGINS entry: ${v}`); }
    if (!['http:', 'https:'].includes(url.protocol) || url.pathname !== '/' || url.search || url.hash) {
      throw new Error(`FRONTEND_ORIGINS entries must be origins without paths: ${v}`);
    }
    return url.origin;
  });
  return {
    port,
    baseUrl,
    allowedOrigins,
    production: env.NODE_ENV === 'production',
    dbPath: env.DB_PATH === ':memory:' ? ':memory:' : env.DB_PATH ? path.resolve(env.DB_PATH) : path.join(SERVER_DIR, 'data', 'academy.db'),
    publicDir: env.PUBLIC_DIR ? path.resolve(env.PUBLIC_DIR) : path.resolve(SERVER_DIR, '..'),
    mediaDir: env.MEDIA_DIR ? path.resolve(env.MEDIA_DIR) : path.join(SERVER_DIR, 'media'),
    maxUploadBytes: Number(env.MAX_UPLOAD_MB || 500) * 1024 * 1024,
    requireVerified: bool(env.REQUIRE_VERIFIED, true),
    trustProxy: bool(env.TRUST_PROXY, false),
    sessionDays: 30,
    minPassword: 8,
    mail: {
      provider: env.MAIL_PROVIDER || 'console',
      from: env.MAIL_FROM || 'Africa Academy <no-reply@localhost>',
      resendKey: env.RESEND_API_KEY || '',
    },
  };
}
