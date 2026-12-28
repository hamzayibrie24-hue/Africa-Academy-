import test from 'node:test';
import assert from 'node:assert/strict';
import { loadConfig } from '../src/config.js';
import { createApp } from '../src/app.js';

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const mediaDir = fs.mkdtempSync(path.join(os.tmpdir(), 'aa-media-'));
const cfg = loadConfig({ MEDIA_DIR: mediaDir, MAX_UPLOAD_MB: '1', PORT: '0', DB_PATH: ':memory:', MAIL_PROVIDER: 'memory', BASE_URL: 'http://127.0.0.1' });
const app = createApp(cfg);
await new Promise((r) => app.server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${app.server.address().port}`;
test.after(() => { app.server.close(); fs.rmSync(mediaDir, { recursive: true, force: true }); });

let jar = {};
async function call(method, path, body, { cookies = jar, headers = {} } = {}) {
  const h = { ...headers };
  if (body !== undefined) h['Content-Type'] = 'application/json';
  const ck = Object.entries(cookies).map(([k, v]) => `${k}=${v}`).join('; ');
  if (ck) h.Cookie = ck;
  const r = await fetch(base + path, { method, headers: h, body: body === undefined ? undefined : JSON.stringify(body), redirect: 'manual' });
  for (const sc of r.headers.getSetCookie()) { const [kv] = sc.split(';'); const i = kv.indexOf('='); const v = kv.slice(i + 1); if (v) cookies[kv.slice(0, i)] = v; else delete cookies[kv.slice(0, i)]; }
  const text = await r.text(); let data; try { data = JSON.parse(text); } catch { data = text; }
  return { status: r.status, data, headers: r.headers };
}
const signupBody = (o = {}) => ({
  firstName: 'Amina', middleName: '', lastName: 'Yusuf', email: 'Amina@Example.com', password: 'secret123',
  gender: 'f', studyLanguage: 'am', nationality: 'ET', country: 'ET', city: 'Addis Ababa', nativeLanguage: 'am',
  birthDate: '1995-04-12', maritalStatus: 'single', eduLevel: 'bachelor', specialty: 'Computer science', jobTitle: 'Teacher',
  graduationYear: 2018, phone: '+251911234567', smsConsent: true, terms: true, lang: 'am', ...o });
const tokenFrom = (mail) => new URL(mail.link).searchParams.get('token') || new URL(mail.link).searchParams.get('reset');

test('sign-up validation uses the front-end message keys', async () => {
  assert.equal((await call('POST', '/api/auth/signup', signupBody({ firstName: 'A' }))).data.error, 'eFirst');
  assert.equal((await call('POST', '/api/auth/signup', signupBody({ email: 'nope' }))).data.error, 'eEmail');
  assert.equal((await call('POST', '/api/auth/signup', signupBody({ password: 'short' }))).data.error, 'ePass');
  assert.equal((await call('POST', '/api/auth/signup', signupBody({ country: 'Ethiopia' }))).data.error, 'eCountry');
  assert.equal((await call('POST', '/api/auth/signup', signupBody({ lastName: '' }))).data.error, 'eLast');
  assert.equal((await call('POST', '/api/auth/signup', signupBody({ nationality: '' }))).data.error, 'eNationality');
  assert.equal((await call('POST', '/api/auth/signup', signupBody({ city: 'x' }))).data.error, 'eCity');
  assert.equal((await call('POST', '/api/auth/signup', signupBody({ birthDate: '2999-01-01' }))).data.error, 'eBirth');
  assert.equal((await call('POST', '/api/auth/signup', signupBody({ birthDate: '1995-02-30' }))).data.error, 'eBirth');
  assert.equal((await call('POST', '/api/auth/signup', signupBody({ maritalStatus: 'x' }))).data.error, 'eMarital');
  assert.equal((await call('POST', '/api/auth/signup', signupBody({ eduLevel: '' }))).data.error, 'eEdu');
  assert.equal((await call('POST', '/api/auth/signup', signupBody({ phone: '0911234567' }))).data.error, 'ePhone');
  assert.equal((await call('POST', '/api/auth/signup', signupBody({ terms: false }))).data.error, 'eTerms');
  assert.equal(app.mailer.outbox.length, 0);
});

test('sign-up, verify, login, session, logout', async () => {
  const r = await call('POST', '/api/auth/signup', signupBody());
  assert.equal(r.status, 202);
  assert.equal(app.mailer.outbox.length, 1);
  const mail = app.mailer.outbox[0];
  assert.equal(mail.to, 'amina@example.com');
  assert.match(mail.subject, /አፍሪካ አካዳሚ/);                       // Amharic template

  let l = await call('POST', '/api/auth/login', { email: 'amina@example.com', password: 'secret123' });
  assert.equal(l.status, 403); assert.equal(l.data.error, 'loginUnverified');

  const v = await call('GET', new URL(mail.link).pathname + new URL(mail.link).search);
  assert.equal(v.status, 302); assert.equal(v.headers.get('location'), '/?verified=1');
  assert.equal((await call('GET', '/api/auth/verify?token=bad')).headers.get('location'), '/?verified=0');

  l = await call('POST', '/api/auth/login', { email: 'AMINA@example.com', password: 'wrong-pass' });
  assert.equal(l.status, 401); assert.equal(l.data.error, 'loginInvalid');
  l = await call('POST', '/api/auth/login', { email: 'amina@example.com', password: 'secret123' });
  assert.equal(l.status, 200);
  assert.equal(l.data.user.name, 'Amina Yusuf');
  assert.equal(l.data.user.password_hash, undefined);
  assert.ok(jar.aa_sid);

  const me = await call('GET', '/api/me');
  assert.equal(me.data.user.email, 'amina@example.com');
  assert.equal(me.data.user.name, 'Amina Yusuf');
  assert.equal(me.data.user.phone, '+251911234567');
  assert.equal(me.data.user.birthDate, '1995-04-12');
  assert.equal(me.data.user.city, 'Addis Ababa');
  assert.equal((await call('GET', '/api/me', undefined, { cookies: {} })).status, 401);

  await call('POST', '/api/auth/logout', {});
  assert.equal((await call('GET', '/api/me')).status, 401);
});

test('registering an existing e-mail looks identical and mails the owner', async () => {
  const before = app.mailer.outbox.length;
  const r = await call('POST', '/api/auth/signup', signupBody({ lang: 'en' }));
  assert.equal(r.status, 202); assert.deepEqual(r.data, { ok: true });
  assert.equal(app.mailer.outbox.length, before + 1);
  assert.match(app.mailer.outbox.at(-1).subject, /already have an account/);
});

test('password reset: link works once, old password and sessions die', async () => {
  await call('POST', '/api/auth/login', { email: 'amina@example.com', password: 'secret123' });
  assert.equal((await call('GET', '/api/me')).status, 200);

  const unknown = await call('POST', '/api/auth/forgot', { email: 'ghost@example.com' });
  assert.equal(unknown.status, 202);
  const n = app.mailer.outbox.length;
  assert.equal((await call('POST', '/api/auth/forgot', { email: 'amina@example.com', lang: 'ar' })).status, 202);
  assert.equal(app.mailer.outbox.length, n + 1);
  const token = new URL(app.mailer.outbox.at(-1).link).searchParams.get('reset');

  assert.equal((await call('POST', '/api/auth/reset', { token, password: 'short' })).data.error, 'ePass');
  assert.equal((await call('POST', '/api/auth/reset', { token: 'bogus', password: 'newpass123' })).data.error, 'newPassBad');
  assert.equal((await call('POST', '/api/auth/reset', { token, password: 'newpass123' })).status, 200);
  assert.equal((await call('POST', '/api/auth/reset', { token, password: 'again12345' })).status, 400);   // single use
  assert.equal((await call('GET', '/api/me')).status, 401);                                              // old session gone
  assert.equal((await call('POST', '/api/auth/login', { email: 'amina@example.com', password: 'secret123' })).status, 401);
  assert.equal((await call('POST', '/api/auth/login', { email: 'amina@example.com', password: 'newpass123' })).status, 200);
});

test('profile, password change, courses and grades with admin tools', async () => {
  assert.equal((await call('GET', '/api/courses', undefined, { cookies: {} })).status, 401);
  assert.equal((await call('PUT', '/api/admin/lectures', { subject: 'fiqh', number: 1 })).status, 403);

  const p = await call('PATCH', '/api/me', { name: 'Amina Y.', country: 'KE' });
  assert.equal(p.data.user.country, 'KE');
  assert.equal((await call('POST', '/api/me/password', { current: 'bad', password: 'another123' })).status, 403);
  assert.equal((await call('POST', '/api/me/password', { current: 'newpass123', password: 'another123' })).status, 200);

  app.db.prepare("UPDATE users SET role='admin' WHERE email='amina@example.com'").run();
  assert.equal((await call('PUT', '/api/admin/lectures', { subject: 'aqeedah', number: 1, title: 'Intro', videoUrl: 'https://cdn.example.com/a1.mp4', audioUrl: '/media/a1.mp3' })).status, 200);
  assert.equal((await call('PUT', '/api/admin/lectures', { subject: 'aqeedah', number: 2, videoUrl: 'javascript:alert(1)' })).status, 400);
  assert.equal((await call('PUT', '/api/admin/lectures', { subject: 'nope', number: 1 })).status, 400);
  const c = await call('GET', '/api/courses');
  assert.equal(c.data.courses.aqeedah[0].video, 'https://cdn.example.com/a1.mp4');

  assert.equal((await call('POST', '/api/admin/grades', { email: 'amina@example.com', subject: 'fiqh', kind: 'Weekly Assessment 1', score: 88 })).status, 201);
  assert.equal((await call('POST', '/api/admin/grades', { email: 'amina@example.com', subject: 'fiqh', kind: 'x', score: 101 })).status, 400);
  const g = await call('GET', '/api/grades');
  assert.equal(g.data.grades.length, 1); assert.equal(g.data.grades[0].max, 100);
  const users = await call('GET', '/api/admin/users?q=amina');
  assert.equal(users.data.users.length, 1);
});

test('rate limiting stops password guessing', async () => {
  let last;
  for (let i = 0; i < 10; i++) last = await call('POST', '/api/auth/login', { email: 'victim@example.com', password: 'guess' + i }, { cookies: {} });
  assert.equal(last.status, 429); assert.equal(last.data.error, 'tooMany');
});

test('cross-site POSTs, bad bodies and unknown routes are refused', async () => {
  assert.equal((await call('POST', '/api/auth/forgot', { email: 'a@b.co' }, { headers: { Origin: 'https://evil.example' }, cookies: {} })).status, 403);
  const proxied = createApp(loadConfig({
    DB_PATH: ':memory:', BASE_URL: 'http://127.0.0.1', FRONTEND_ORIGINS: 'https://academy.example',
  }));
  await new Promise((r) => proxied.server.listen(0, '127.0.0.1', r));
  const proxyBase = `http://127.0.0.1:${proxied.server.address().port}`;
  const allowed = await fetch(proxyBase + '/api/auth/forgot', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://academy.example' },
    body: JSON.stringify({ email: 'a@b.co' }),
  });
  assert.equal(allowed.status, 202);
  await new Promise((r) => proxied.server.close(r));
  const r = await fetch(base + '/api/auth/forgot', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: 'x' });
  assert.equal(r.status, 415);
  assert.equal((await call('GET', '/api/nothing')).status, 404);
});

test('static files: site is served, server internals are not', async () => {
  const idx = await fetch(base + '/');
  assert.equal(idx.status, 200); assert.match(await idx.text(), /Africa Academy/);
  assert.match(idx.headers.get('content-security-policy'), /default-src 'self'/);
  assert.equal((await fetch(base + '/js/core.js')).status, 200);
  for (const p of ['/server/package.json', '/server/.env', '/_originals/book1.png', '/server/data/academy.db', '/css/../server/package.json', '/%2e%2e/server/package.json', '/js/%2e%2e/%2e%2e/etc/passwd']) {
    assert.equal((await fetch(base + p)).status, 404, p);
  }
});

test('admin upload, signed-in media with Range, books, delete lecture', async () => {
  const raw = (path, body, headers = {}, cookies = jar) => fetch(base + path, { method: 'POST', body,
    headers: { 'Content-Type': 'application/octet-stream', Cookie: Object.entries(cookies).map(([k, v]) => `${k}=${v}`).join('; '), ...headers } });
  // not signed in / not an admin
  assert.equal((await raw('/api/admin/upload?name=a.mp4', 'x', {}, {})).status, 401);

  await call('POST', '/api/auth/login', { email: 'amina@example.com', password: 'another123' });   // admin from the earlier test
  const bytes = Buffer.from('0123456789ABCDEFGHIJ');
  assert.equal((await raw('/api/admin/upload?name=evil.exe', bytes)).status, 415);
  assert.equal((await raw('/api/admin/upload?name=../../x.mp4', Buffer.alloc(0))).status, 400);          // empty
  assert.equal((await raw('/api/admin/upload?name=big.mp4', Buffer.alloc(1024 * 1024 + 10))).status, 413); // over MAX_UPLOAD_MB
  const up = await raw('/api/admin/upload?name=' + encodeURIComponent('My Lecture 1.mp4'), bytes);
  assert.equal(up.status, 201);
  const { url } = await up.json();
  assert.match(url, /^\/media\/[0-9a-f]{8}-My-Lecture-1\.mp4$/);
  assert.equal(fs.readdirSync(mediaDir).length, 1);                                                      // failed uploads left nothing behind

  const cookie = { Cookie: `aa_sid=${jar.aa_sid}` };
  assert.equal((await fetch(base + url)).status, 401);                                                    // students only
  const full = await fetch(base + url, { headers: cookie });
  assert.equal(full.status, 200); assert.equal(await full.text(), '0123456789ABCDEFGHIJ');
  const part = await fetch(base + url, { headers: { ...cookie, Range: 'bytes=5-9' } });
  assert.equal(part.status, 206); assert.equal(part.headers.get('content-range'), 'bytes 5-9/20'); assert.equal(await part.text(), '56789');
  assert.equal((await fetch(base + url, { headers: { ...cookie, Range: 'bytes=-4' } })).status, 206);
  assert.equal((await fetch(base + url, { headers: { ...cookie, Range: 'bytes=99-' } })).status, 416);
  assert.equal((await fetch(base + '/media/..%2F..%2Fpackage.json', { headers: cookie })).status, 404);

  assert.equal((await call('PUT', '/api/admin/lectures', { subject: 'fiqh', number: 0, videoUrl: url })).status, 200);
  assert.equal((await call('PUT', '/api/admin/books', { subject: 'fiqh', pdfUrl: '/media/book.pdf', coverUrl: 'https://cdn.example.com/c.webp' })).status, 200);
  assert.equal((await call('PUT', '/api/admin/books', { subject: 'fiqh', pdfUrl: 'http://insecure.example/b.pdf' })).status, 400);
  const c = await call('GET', '/api/courses');
  assert.equal(c.data.books.fiqh.pdf, '/media/book.pdf');
  assert.equal(c.data.courses.fiqh[0].number, 0);
  assert.equal((await call('DELETE', '/api/admin/lectures/fiqh/0')).status, 200);
  assert.equal(((await call('GET', '/api/courses')).data.courses.fiqh || []).length, 0);
  const g = await call('GET', '/api/admin/grades?email=amina@example.com');
  assert.equal(g.data.grades.length, 1);
  assert.equal((await call('DELETE', `/api/admin/grades/${g.data.grades[0].id}`)).status, 200);
  assert.equal((await fetch(base + '/admin')).status, 200);
});
