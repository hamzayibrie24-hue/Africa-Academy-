import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { HttpError, cookieHeader } from './http.js';
import { SUBJECTS } from './db.js';
import { hashPassword, verifyPassword, dummyVerify, newToken, sha256 } from './security.js';

export const SESSION_COOKIE = 'aa_sid';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DAY = 86400000;
const COUNTRY_RE = /^[A-Z]{2}$/;
const STUDY_LANGS = ['ar', 'am', 'om', 'en'];
const UI_LANGS = ['en', 'ar', 'am'];
const NATIVE_LANGS = ['am', 'ar', 'en', 'om', 'ti', 'so', 'aa', 'sw', 'ha', 'fr', 'other'];
const MARITAL = ['single', 'married', 'divorced', 'widowed'];
const EDU_LEVELS = ['primary', 'secondary', 'diploma', 'bachelor', 'master', 'doctorate', 'other'];
const PHONE_RE = /^\+[1-9]\d{6,14}$/;
const NAME_RE = /^[^\d<>@#$%^*_=+\\|{}[\]]{2,50}$/u;

function validBirthDate(v) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(v + 'T00:00:00Z');
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== v) return false;
  const age = (Date.now() - d.getTime()) / (365.25 * 86400000);
  return age >= 5 && age <= 120;
}
const UPLOAD_EXT = ['.mp4', '.webm', '.mp3', '.m4a', '.pdf', '.webp', '.jpg', '.jpeg', '.png'];

const str = (v, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const normEmail = (v) => str(v, 254).toLowerCase();
const uiLang = (v) => (UI_LANGS.includes(v) ? v : 'en');
const publicUser = (u) => ({
  id: u.id, name: u.name, email: u.email, country: u.country, gender: u.gender,
  studyLanguage: u.study_language, role: u.role, verified: !!u.email_verified_at,
  firstName: u.first_name ?? null, middleName: u.middle_name ?? null, lastName: u.last_name ?? null,
  nationality: u.nationality ?? null, city: u.city ?? null, nativeLanguage: u.native_language ?? null,
  birthDate: u.birth_date ?? null, maritalStatus: u.marital_status ?? null, eduLevel: u.edu_level ?? null,
  specialty: u.specialty ?? null, jobTitle: u.job_title ?? null, graduationYear: u.graduation_year ?? null,
  phone: u.phone ?? null, smsConsent: !!u.sms_consent,
});
const validUrl = (v) => {
  if (!v) return null;
  if (/^\/media\/[\w./-]+$/.test(v) && !v.includes('..')) return v;
  try { const u = new URL(v); if (u.protocol === 'https:') return u.href; } catch { /* fall through */ }
  throw new HttpError(400, 'errGeneric');
};

export function buildRoutes({ db, cfg, mailer, limiter }) {
  const q = {
    userByEmail: db.prepare('SELECT * FROM users WHERE email = ?'),
    userById: db.prepare('SELECT * FROM users WHERE id = ?'),
    insertUser: db.prepare(`INSERT INTO users (name,email,password_hash,country,gender,study_language,created_at,
                              first_name,middle_name,last_name,nationality,city,native_language,birth_date,marital_status,
                              edu_level,specialty,job_title,graduation_year,phone,sms_consent)
                            VALUES (?,?,?,?,?,?,?, ?,?,?,?,?,?,?,?, ?,?,?,?,?,?)`),
    insertSession: db.prepare('INSERT INTO sessions (token_hash,user_id,expires_at,created_at,user_agent) VALUES (?,?,?,?,?)'),
    insertToken: db.prepare('INSERT INTO tokens (token_hash,user_id,kind,expires_at,created_at) VALUES (?,?,?,?,?)'),
    delTokensOfKind: db.prepare('DELETE FROM tokens WHERE user_id = ? AND kind = ?'),
    getToken: db.prepare('SELECT * FROM tokens WHERE token_hash = ? AND kind = ? AND expires_at > ?'),
    delToken: db.prepare('DELETE FROM tokens WHERE token_hash = ?'),
    delSession: db.prepare('DELETE FROM sessions WHERE token_hash = ?'),
    delSessionsOf: db.prepare('DELETE FROM sessions WHERE user_id = ?'),
    delOtherSessions: db.prepare('DELETE FROM sessions WHERE user_id = ? AND token_hash <> ?'),
    verifyUser: db.prepare('UPDATE users SET email_verified_at = COALESCE(email_verified_at, ?) WHERE id = ?'),
    setPassword: db.prepare('UPDATE users SET password_hash = ? WHERE id = ?'),
    touchLogin: db.prepare('UPDATE users SET last_login_at = ? WHERE id = ?'),
    updateProfile: db.prepare('UPDATE users SET name = ?, country = ?, study_language = ? WHERE id = ?'),
    lectures: db.prepare('SELECT subject, number, title, video_url, audio_url FROM lectures ORDER BY subject, number'),
    upsertLecture: db.prepare(`INSERT INTO lectures (subject,number,title,video_url,audio_url) VALUES (?,?,?,?,?)
                               ON CONFLICT(subject,number) DO UPDATE SET title=excluded.title, video_url=excluded.video_url, audio_url=excluded.audio_url`),
    books: db.prepare('SELECT subject, pdf_url, cover_url FROM course_books'),
    upsertBook: db.prepare(`INSERT INTO course_books (subject,pdf_url,cover_url) VALUES (?,?,?)
                            ON CONFLICT(subject) DO UPDATE SET pdf_url=excluded.pdf_url, cover_url=excluded.cover_url`),
    delLecture: db.prepare('DELETE FROM lectures WHERE subject = ? AND number = ?'),
    userGrades: db.prepare(`SELECT g.id, g.subject, g.kind, g.score, g.max_score AS max, g.created_at FROM grades g
                            JOIN users u ON u.id = g.user_id WHERE u.email = ? ORDER BY g.created_at DESC, g.id DESC`),
    grades: db.prepare('SELECT id, subject, kind, score, max_score AS max, created_at FROM grades WHERE user_id = ? ORDER BY created_at DESC, id DESC'),
    insertGrade: db.prepare('INSERT INTO grades (user_id,subject,kind,score,max_score,created_at) VALUES (?,?,?,?,?,?)'),
    delGrade: db.prepare('DELETE FROM grades WHERE id = ?'),
    users: db.prepare(`SELECT id,name,email,country,gender,study_language,role,email_verified_at,created_at,last_login_at,
                              first_name,middle_name,last_name,nationality,city,native_language,birth_date,marital_status,edu_level,specialty,job_title,graduation_year,phone,sms_consent
                       FROM users WHERE (? = '' OR email LIKE ? ESCAPE '\\' OR name LIKE ? ESCAPE '\\') ORDER BY id DESC LIMIT ? OFFSET ?`),
  };

  function checkPassword(pw) {
    if (typeof pw !== 'string' || pw.length < cfg.minPassword || pw.length > 200 || !/^[\x21-\x7E]+$/.test(pw)) {
      throw new HttpError(400, 'ePass');
    }
  }
  function limit(c, key, max, windowMs) {
    if (!limiter.allow(key, max, windowMs)) throw new HttpError(429, 'tooMany');
  }
  function startSession(c, userId) {
    const token = newToken(), now = Date.now();
    q.insertSession.run(sha256(token), userId, now + cfg.sessionDays * DAY, now, str(c.req.headers['user-agent'], 200));
    q.touchLogin.run(now, userId);
    c.setCookie(cookieHeader(SESSION_COOKIE, token, { maxAgeSec: cfg.sessionDays * 86400, secure: cfg.production }));
  }
  function issueToken(userId, kind, ttlMs) {
    q.delTokensOfKind.run(userId, kind);
    const token = newToken(), now = Date.now();
    q.insertToken.run(sha256(token), userId, kind, now + ttlMs, now);
    return token;
  }
  const sendMail = (...a) => mailer.send(...a).catch((e) => console.error('mail error:', e.message));

  const routes = [];
  const route = (method, path, opts, handler) => routes.push({ method, path, opts, handler });

  route('GET', '/api/health', {}, () => ({ ok: true }));

  /* ---------------- sign-up / verification ---------------- */
  route('POST', '/api/auth/signup', {}, async (c) => {
    const b = c.body, lang = uiLang(b.lang);
    const first = str(b.firstName, 50), middle = str(b.middleName, 50), last = str(b.lastName, 50);
    const email = normEmail(b.email);
    if (!NAME_RE.test(first)) throw new HttpError(400, 'eFirst');
    if (middle && !NAME_RE.test(middle)) throw new HttpError(400, 'eFirst');
    if (!NAME_RE.test(last)) throw new HttpError(400, 'eLast');
    if (!EMAIL_RE.test(email)) throw new HttpError(400, 'eEmail');
    checkPassword(b.password);
    if (!['m', 'f'].includes(b.gender)) throw new HttpError(400, 'eGender');
    if (!STUDY_LANGS.includes(b.studyLanguage)) throw new HttpError(400, 'eLang');
    if (!COUNTRY_RE.test(str(b.nationality, 2))) throw new HttpError(400, 'eNationality');
    if (!COUNTRY_RE.test(str(b.country, 2))) throw new HttpError(400, 'eCountry');
    const city = str(b.city, 80);
    if (city.length < 2) throw new HttpError(400, 'eCity');
    if (!NATIVE_LANGS.includes(b.nativeLanguage)) throw new HttpError(400, 'eNative');
    if (!validBirthDate(str(b.birthDate, 10))) throw new HttpError(400, 'eBirth');
    if (!MARITAL.includes(b.maritalStatus)) throw new HttpError(400, 'eMarital');
    if (!EDU_LEVELS.includes(b.eduLevel)) throw new HttpError(400, 'eEdu');
    const gradYear = b.graduationYear === undefined || b.graduationYear === '' || b.graduationYear === null ? null : Number(b.graduationYear);
    if (gradYear !== null && !(Number.isInteger(gradYear) && gradYear >= 1950 && gradYear <= new Date().getFullYear() + 8)) throw new HttpError(400, 'eGrad');
    const phone = str(b.phone, 20).replace(/[\s-]/g, '');
    if (!PHONE_RE.test(phone)) throw new HttpError(400, 'ePhone');
    if (b.terms !== true) throw new HttpError(400, 'eTerms');
    const name = [first, middle, last].filter(Boolean).join(' ');

    limit(c, `signup:${c.ip}`, 10, 3600000);   // counted only for well-formed sign-ups (these send mail / hash a password)
    const existing = q.userByEmail.get(email);
    if (existing) {
      // Same answer as a new sign-up so nobody can probe which e-mails are registered.
      await sendMail(email, 'exists', lang, existing.name, cfg.baseUrl);
    } else {
      const hash = await hashPassword(b.password);
      const r = q.insertUser.run(name, email, hash, b.country, b.gender, b.studyLanguage, Date.now(),
        first, middle || null, last, b.nationality, city, b.nativeLanguage, b.birthDate, b.maritalStatus,
        b.eduLevel, str(b.specialty, 100) || null, str(b.jobTitle, 100) || null, gradYear, phone, b.smsConsent === true ? 1 : 0);
      const token = issueToken(Number(r.lastInsertRowid), 'verify', DAY);
      await sendMail(email, 'verify', lang, name, `${cfg.baseUrl}/api/auth/verify?token=${token}`);
    }
    return { status: 202, body: { ok: true } };
  });

  route('GET', '/api/auth/verify', {}, (c) => {
    const t = str(c.query.get('token'), 100);
    const row = t && q.getToken.get(sha256(t), 'verify', Date.now());
    if (!row) return { redirect: '/?verified=0' };
    q.verifyUser.run(Date.now(), row.user_id);
    q.delToken.run(row.token_hash);
    return { redirect: '/?verified=1' };
  });

  route('POST', '/api/auth/resend-verification', {}, async (c) => {
    const email = normEmail(c.body.email);
    limit(c, `resend:${c.ip}`, 10, 3600000); limit(c, `resend:${email}`, 3, 3600000);
    const u = EMAIL_RE.test(email) && q.userByEmail.get(email);
    if (u && !u.email_verified_at) {
      const token = issueToken(u.id, 'verify', DAY);
      await sendMail(email, 'verify', uiLang(c.body.lang), u.name, `${cfg.baseUrl}/api/auth/verify?token=${token}`);
    }
    return { status: 202, body: { ok: true } };
  });

  /* ---------------- login / logout ---------------- */
  route('POST', '/api/auth/login', {}, async (c) => {
    const email = normEmail(c.body.email), pw = typeof c.body.password === 'string' ? c.body.password.slice(0, 200) : '';
    limit(c, `login:ip:${c.ip}`, 30, 600000); limit(c, `login:${email}`, 8, 600000);
    if (!EMAIL_RE.test(email) || !pw) throw new HttpError(400, 'loginInvalid');
    const u = q.userByEmail.get(email);
    const ok = u ? await verifyPassword(pw, u.password_hash) : (await dummyVerify(pw), false);
    if (!ok) throw new HttpError(401, 'loginInvalid');
    if (cfg.requireVerified && !u.email_verified_at) throw new HttpError(403, 'loginUnverified');
    startSession(c, u.id);
    return { user: publicUser(u) };
  });

  route('POST', '/api/auth/logout', {}, (c) => {
    if (c.sessionHash) q.delSession.run(c.sessionHash);
    c.setCookie(cookieHeader(SESSION_COOKIE, '', { maxAgeSec: 0, secure: cfg.production }));
    return { ok: true };
  });

  /* ---------------- password reset ---------------- */
  route('POST', '/api/auth/forgot', {}, async (c) => {
    const email = normEmail(c.body.email);
    limit(c, `forgot:ip:${c.ip}`, 10, 3600000); limit(c, `forgot:${email}`, 3, 3600000);
    if (!EMAIL_RE.test(email)) throw new HttpError(400, 'resetInvalid');
    const u = q.userByEmail.get(email);
    if (u) {
      const token = issueToken(u.id, 'reset', 3600000);
      await sendMail(email, 'reset', uiLang(c.body.lang), u.name, `${cfg.baseUrl}/?reset=${token}`);
    }
    return { status: 202, body: { ok: true } };   // identical whether or not the account exists
  });

  route('POST', '/api/auth/reset', {}, async (c) => {
    limit(c, `reset:${c.ip}`, 20, 3600000);
    checkPassword(c.body.password);
    const t = str(c.body.token, 100);
    const row = t && q.getToken.get(sha256(t), 'reset', Date.now());
    if (!row) throw new HttpError(400, 'newPassBad');
    q.setPassword.run(await hashPassword(c.body.password), row.user_id);
    q.verifyUser.run(Date.now(), row.user_id);          // they proved they own the mailbox
    q.delToken.run(row.token_hash);
    q.delSessionsOf.run(row.user_id);                   // sign out every device
    return { ok: true };
  });

  /* ---------------- current user ---------------- */
  route('GET', '/api/me', { auth: true }, (c) => ({ user: publicUser(c.user) }));

  route('PATCH', '/api/me', { auth: true }, (c) => {
    const name = str(c.body.name ?? c.user.name, 100);
    const country = str(c.body.country ?? c.user.country, 2);
    if (name.length < 2) throw new HttpError(400, 'eName');
    if (!COUNTRY_RE.test(country)) throw new HttpError(400, 'eCountry');
    q.updateProfile.run(name, country, c.user.study_language, c.user.id);
    return { user: publicUser(q.userById.get(c.user.id)) };
  });

  route('POST', '/api/me/password', { auth: true }, async (c) => {
    limit(c, `pw:${c.user.id}`, 10, 3600000);
    if (!(await verifyPassword(str(c.body.current, 200), c.user.password_hash))) throw new HttpError(403, 'loginInvalid');
    checkPassword(c.body.password);
    q.setPassword.run(await hashPassword(c.body.password), c.user.id);
    q.delOtherSessions.run(c.user.id, c.sessionHash);
    return { ok: true };
  });

  /* ---------------- course content and grades ---------------- */
  route('GET', '/api/courses', { auth: true }, () => {
    const out = {};
    for (const l of q.lectures.all()) {
      (out[l.subject] ||= []).push({ number: l.number, title: l.title, video: l.video_url, audio: l.audio_url });
    }
    const books = {};
    for (const b of q.books.all()) books[b.subject] = { pdf: b.pdf_url, cover: b.cover_url };
    return { courses: out, books };
  });

  route('GET', '/api/grades', { auth: true }, (c) => ({ grades: q.grades.all(c.user.id) }));

  /* ---------------- admin ---------------- */
  route('GET', '/api/admin/users', { admin: true }, (c) => {
    const s = str(c.query.get('q'), 100).replace(/[\\%_]/g, '\\$&');
    const limitN = Math.min(Math.max(parseInt(c.query.get('limit')) || 50, 1), 200);
    const offset = Math.max(parseInt(c.query.get('offset')) || 0, 0);
    const like = `%${s}%`;
    return { users: q.users.all(s, like, like, limitN, offset).map((u) => ({ ...publicUser({ ...u, study_language: u.study_language }), createdAt: u.created_at, lastLoginAt: u.last_login_at })) };
  });

  route('PUT', '/api/admin/lectures', { admin: true }, (c) => {
    const subject = str(c.body.subject, 20), number = Number(c.body.number);
    if (!SUBJECTS.includes(subject) || !Number.isInteger(number) || number < 0 || number > 200) throw new HttpError(400, 'errGeneric');
    q.upsertLecture.run(subject, number, str(c.body.title, 200) || null, validUrl(str(c.body.videoUrl, 500)), validUrl(str(c.body.audioUrl, 500)));
    return { ok: true };
  });

  route('POST', '/api/admin/grades', { admin: true }, (c) => {
    const u = q.userByEmail.get(normEmail(c.body.email));
    const subject = str(c.body.subject, 20), kind = str(c.body.kind, 60);
    const score = Number(c.body.score), max = c.body.max === undefined ? 100 : Number(c.body.max);
    if (!u || !SUBJECTS.includes(subject) || !kind || !Number.isFinite(score) || !Number.isFinite(max) || max <= 0 || score < 0 || score > max) {
      throw new HttpError(400, 'errGeneric');
    }
    const r = q.insertGrade.run(u.id, subject, kind, score, max, Date.now());
    return { status: 201, body: { id: Number(r.lastInsertRowid) } };
  });

  route('DELETE', '/api/admin/grades/:id', { admin: true }, (c) => {
    q.delGrade.run(Number(c.params.id));
    return { ok: true };
  });

  route('DELETE', '/api/admin/lectures/:subject/:number', { admin: true }, (c) => {
    q.delLecture.run(c.params.subject, Number(c.params.number));
    return { ok: true };
  });

  route('PUT', '/api/admin/books', { admin: true }, (c) => {
    const subject = str(c.body.subject, 20);
    if (!SUBJECTS.includes(subject)) throw new HttpError(400, 'errGeneric');
    q.upsertBook.run(subject, validUrl(str(c.body.pdfUrl, 500)), validUrl(str(c.body.coverUrl, 500)));
    return { ok: true };
  });

  route('GET', '/api/admin/grades', { admin: true }, (c) => ({ grades: q.userGrades.all(normEmail(c.query.get('email'))) }));

  /* Upload one file (raw request body). The browser sends the file itself, not JSON. */
  route('POST', '/api/admin/upload', { admin: true, raw: true }, async (c) => {
    const original = str(c.query.get('name'), 120);
    const ext = path.extname(original).toLowerCase();
    if (!UPLOAD_EXT.includes(ext)) throw new HttpError(415, 'errGeneric');
    const declared = Number(c.req.headers['content-length'] || 0);
    if (declared > cfg.maxUploadBytes) throw new HttpError(413, 'errTooBig');
    const base = path.basename(original, ext).replace(/[^\w-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50) || 'file';
    const fileName = `${crypto.randomBytes(4).toString('hex')}-${base}${ext}`;
    fs.mkdirSync(cfg.mediaDir, { recursive: true });
    const dest = path.join(cfg.mediaDir, fileName);
    let size = 0;
    const counter = new Transform({
      transform(chunk, _enc, cb) {
        size += chunk.length;
        cb(size > cfg.maxUploadBytes ? new HttpError(413, 'errTooBig') : null, chunk);
      },
    });
    try {
      await pipeline(c.req, counter, fs.createWriteStream(dest, { flags: 'wx' }));
    } catch (e) {
      fs.rmSync(dest, { force: true });
      throw e instanceof HttpError ? e : new HttpError(400, 'errGeneric');
    }
    if (!size) { fs.rmSync(dest, { force: true }); throw new HttpError(400, 'errGeneric'); }
    return { status: 201, body: { url: `/media/${fileName}`, size } };
  });

  return { routes, queries: q };
}
