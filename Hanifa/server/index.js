import { loadEnvFile, loadConfig } from './src/config.js';
loadEnvFile();
import { createApp } from './src/app.js';

const cfg = loadConfig();
if (cfg.production && cfg.mail.provider === 'console') {
  console.warn('WARNING: MAIL_PROVIDER=console in production – e-mails are only printed, never sent.');
}
if (cfg.production && !cfg.baseUrl.startsWith('https://')) {
  console.warn('WARNING: BASE_URL is not https – secure cookies and e-mail links need HTTPS in production.');
}
const { server } = createApp(cfg);
server.listen(cfg.port, () => console.log(`Africa Academy server: ${cfg.baseUrl}  (serving ${cfg.publicDir})`));
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => server.close(() => process.exit(0)));
