# Africa Academy website

Run the server (`cd server && cp .env.example .env && node index.js`) and open http://localhost:3000.
See `server/README.md` for the back-end (accounts, e-mail, grades, admin).

- `css/style.css` – all styles
- `js/config.js` – edit dates (ACADEMIC) and social links (SOCIAL) here
- `js/i18n/` – translations: `en.js`, `ar.js`, `am.js` (add a language here)
- `js/*.js` – site logic, loaded in the order listed in `index.html` (order matters)
- `assets/img/` – all images; `_originals/` – full-size source images
- `js/api.js`, `js/i18n/api.js` – calls to the back-end and its messages
- `server/` – back-end (Node.js + SQLite, no dependencies)
