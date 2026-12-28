import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

export const config = { api: { bodyParser: false } };

export default async function handler(req, res) {
  const backend = process.env.BACKEND_URL;
  if (!backend) {
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    return res.end(JSON.stringify({ error: 'API backend is not configured' }));
  }

  let target;
  try {
    const base = new URL(backend);
    if (base.protocol !== 'https:' || base.pathname !== '/' || base.search || base.hash) throw new Error();
    target = new URL(req.url, base);
  } catch {
    console.error('BACKEND_URL must be an HTTPS origin without a path.');
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    return res.end(JSON.stringify({ error: 'API backend configuration is invalid' }));
  }

  const headers = new Headers();
  for (const name of ['content-type', 'cookie', 'origin', 'user-agent', 'x-forwarded-for']) {
    const value = req.headers[name];
    if (value) headers.set(name, Array.isArray(value) ? value.join(', ') : value);
  }

  try {
    const hasBody = !['GET', 'HEAD'].includes(req.method);
    const upstream = await fetch(target, {
      method: req.method,
      headers,
      body: hasBody ? req : undefined,
      ...(hasBody ? { duplex: 'half' } : {}),
      redirect: 'manual',
    });

    res.statusCode = upstream.status;
    for (const name of ['cache-control', 'content-type', 'location']) {
      const value = upstream.headers.get(name);
      if (value) res.setHeader(name, value);
    }
    const cookies = upstream.headers.getSetCookie();
    if (cookies.length) res.setHeader('Set-Cookie', cookies);

    if (!upstream.body) return res.end();
    await pipeline(Readable.fromWeb(upstream.body), res);
  } catch (error) {
    console.error('API proxy request failed:', error);
    if (!res.headersSent) {
      res.statusCode = 502;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ error: 'API backend is unavailable' }));
    } else {
      res.destroy(error);
    }
  }
}
