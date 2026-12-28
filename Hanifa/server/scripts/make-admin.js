// Usage: node scripts/make-admin.js someone@example.com
import { loadEnvFile, loadConfig } from '../src/config.js';
loadEnvFile();
import { openDb } from '../src/db.js';

const email = (process.argv[2] || '').trim().toLowerCase();
if (!email) { console.error('Usage: node scripts/make-admin.js <email>'); process.exit(1); }
const db = openDb(loadConfig().dbPath);
const r = db.prepare("UPDATE users SET role = 'admin' WHERE email = ?").run(email);
console.log(r.changes ? `${email} is now an admin.` : `No user with e-mail ${email}. Sign up on the site first.`);
db.close();
