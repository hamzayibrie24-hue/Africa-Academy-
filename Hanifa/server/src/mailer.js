/** Mail templates (en / ar / am; Afaan Oromo falls back to English). */
const TEXT = {
  en: {
    verifySubject: 'Confirm your Africa Academy account',
    verify: (n, l) => `Assalamu alaikum ${n},\n\nThank you for registering with Africa Academy. Please confirm your e-mail address by opening this link:\n\n${l}\n\nThe link is valid for 24 hours. If you did not register, you can ignore this message.`,
    existsSubject: 'Africa Academy – you already have an account',
    exists: (n, l) => `Assalamu alaikum ${n},\n\nSomeone tried to register with this e-mail address, but an account already exists. You can sign in at ${l}. If you forgot your password, use "I forgot my password" on the login page.\n\nIf this was not you, you can ignore this message.`,
    resetSubject: 'Reset your Africa Academy password',
    reset: (n, l) => `Assalamu alaikum ${n},\n\nWe received a request to reset your password. Open this link to choose a new one:\n\n${l}\n\nThe link is valid for 1 hour. If you did not ask for this, ignore this message; your password will not change.`,
  },
  ar: {
    verifySubject: 'أكّد حسابك في أكاديمية أفريقيا',
    verify: (n, l) => `السلام عليكم ${n}،\n\nشكراً لتسجيلك في أكاديمية أفريقيا. يرجى تأكيد بريدك الإلكتروني بفتح هذا الرابط:\n\n${l}\n\nالرابط صالح لمدة 24 ساعة. إذا لم تقم بالتسجيل فتجاهل هذه الرسالة.`,
    existsSubject: 'أكاديمية أفريقيا – لديك حساب بالفعل',
    exists: (n, l) => `السلام عليكم ${n}،\n\nحاول شخص ما التسجيل بهذا البريد الإلكتروني لكن الحساب موجود مسبقاً. يمكنك تسجيل الدخول من ${l}. وإذا نسيت كلمة المرور فاستخدم «نسيت كلمة المرور» في صفحة الدخول.\n\nإذا لم تكن أنت فتجاهل هذه الرسالة.`,
    resetSubject: 'إعادة تعيين كلمة المرور – أكاديمية أفريقيا',
    reset: (n, l) => `السلام عليكم ${n}،\n\nوصلنا طلب لإعادة تعيين كلمة المرور. افتح هذا الرابط لاختيار كلمة مرور جديدة:\n\n${l}\n\nالرابط صالح لمدة ساعة واحدة. إذا لم تطلب ذلك فتجاهل الرسالة وستبقى كلمة مرورك كما هي.`,
  },
  am: {
    verifySubject: 'የአፍሪካ አካዳሚ መለያዎን ያረጋግጡ',
    verify: (n, l) => `አስ-ሰላሙ ዐለይኩም ${n}፣\n\nለአፍሪካ አካዳሚ ስለተመዘገቡ እናመሰግናለን። ኢሜይልዎን ለማረጋገጥ ይህን አገናኝ ይክፈቱ፦\n\n${l}\n\nአገናኙ ለ24 ሰዓት ይሰራል። እርስዎ ካልተመዘገቡ ይህን መልእክት ችላ ይበሉ።`,
    existsSubject: 'የአፍሪካ አካዳሚ – መለያ አለዎት',
    exists: (n, l) => `አስ-ሰላሙ ዐለይኩም ${n}፣\n\nአንድ ሰው በዚህ ኢሜይል ለመመዝገብ ሞክሯል፤ ነገር ግን መለያው ቀድሞ አለ። በ${l} መግባት ይችላሉ። የይለፍ ቃልዎን ከረሱ በመግቢያ ገጹ ላይ "የይለፍ ቃሌን ረሳሁ" የሚለውን ይጠቀሙ።\n\nእርስዎ ካልሆኑ ይህን መልእክት ችላ ይበሉ።`,
    resetSubject: 'የአፍሪካ አካዳሚ የይለፍ ቃልዎን ይቀይሩ',
    reset: (n, l) => `አስ-ሰላሙ ዐለይኩም ${n}፣\n\nየይለፍ ቃልዎን ለመቀየር ጥያቄ ደርሶናል። አዲስ የይለፍ ቃል ለመምረጥ ይህን አገናኝ ይክፈቱ፦\n\n${l}\n\nአገናኙ ለ1 ሰዓት ብቻ ይሰራል። እርስዎ ካልጠየቁ ይህን መልእክት ችላ ይበሉ፤ የይለፍ ቃልዎ አይቀየርም።`,
  },
};

export function createMailer(cfg) {
  const outbox = [];   // used by provider "memory" (tests)
  async function send(to, kind, lang, name, link) {
    const t = TEXT[lang] || TEXT.en;
    const msg = { to, subject: t[kind + 'Subject'], text: t[kind](name, link), link };
    const p = cfg.mail.provider;
    if (p === 'memory') { outbox.push(msg); return; }
    if (p === 'resend') {
      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${cfg.mail.resendKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: cfg.mail.from, to: [to], subject: msg.subject, text: msg.text }),
      });
      if (!r.ok) throw new Error(`Resend failed: ${r.status} ${await r.text()}`);
      return;
    }
    console.log(`\n--- MAIL to ${to} ---\nSubject: ${msg.subject}\n\n${msg.text}\n---------------------\n`);
  }
  return { outbox, send };
}
