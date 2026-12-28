# Africa Academy website

Run the server (`cd server && cp .env.example .env && node index.js`) and open http://localhost:3000.
See `server/README.md` for the back-end (accounts, e-mail, grades, admin).

## Deploying on Vercel + Render

The site needs both the Vercel frontend and the Node API. In Vercel, set the project
Root Directory to `Hanifa` and add `BACKEND_URL` as an environment variable using
the Render service's HTTPS origin (for example, `https://africa-academy-api.onrender.com`,
with no path or trailing slash). `vercel.json` routes `/admin` to its HTML page, and
`api/[...path].js` proxies `/api/*` to Render so browser sessions stay on the Vercel
origin.

Create a Render Web Service from this repository with Root Directory `Hanifa/server`,
Build Command `npm install`, and Start Command `npm start`. Use Node 22.13 or later.
Attach a persistent disk mounted at `/var/data` (Render requires a paid instance for
persistent disks) and set these environment variables:

| Variable | Value |
|---|---|
| `NODE_ENV` | `production` |
| `BASE_URL` | Your public Vercel site URL, e.g. `https://your-site.vercel.app` |
| `FRONTEND_ORIGINS` | The same Vercel origin; add your custom domain origin too, if used |
| `DB_PATH` | `/var/data/academy.db` |
| `MEDIA_DIR` | `/var/data/media` |
| `TRUST_PROXY` | `1` |
| `MAIL_PROVIDER` | `resend` |
| `RESEND_API_KEY` | Your Resend API key |
| `MAIL_FROM` | A sender address on your verified Resend domain |

Set `BACKEND_URL` in Vercel to the deployed Render origin, then redeploy both projects
after setting environment variables. Verify `https://<render-service>/api/health`
returns `{"ok":true}`. Sign up and verify the account through email; then, from the
Render Shell, run `node scripts/make-admin.js you@example.com` in the service root to
grant that account admin access. The Render disk must remain attached to preserve users,
sessions, and uploaded files.

Vercel Functions have request-size limits, so large admin media uploads should be
stored directly on a media/CDN service rather than sent through this proxy.

- `css/style.css` – all styles
- `js/config.js` – edit dates (ACADEMIC) and social links (SOCIAL) here
- `js/i18n/` – translations: `en.js`, `ar.js`, `am.js` (add a language here)
- `js/*.js` – site logic, loaded in the order listed in `index.html` (order matters)
- `assets/img/` – all images; `_originals/` – full-size source images
- `js/api.js`, `js/i18n/api.js` – calls to the back-end and its messages
- `server/` – back-end (Node.js + SQLite, no dependencies)
