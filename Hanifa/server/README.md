# የአፍሪካ አካዳሚ የጀርባ ስርዓት (Back-end)

Node.js (>= 22.13) + SQLite። **ምንም ውጫዊ ጥቅል (npm install) አያስፈልግም።**
ሰርቨሩ ድረ-ገጹንም (`index.html`, `css/`, `js/`, `assets/`) ያቀርባል፤ ስለዚህ አንድ ትእዛዝ ሁሉንም ያስጀምራል።

## ማስጀመር

```bash
cd server
cp .env.example .env      # ከዚያ .env ውስጥ BASE_URL እና ሌሎችን አስተካክል
node index.js             # ወይም: npm start
```

ከዚያ http://localhost:3000 ክፈት። ፈተናዎችን ለማስኬድ: `npm test`

> `index.html`ን በቀጥታ ከፋይል (file://) ከከፈትክ ገጹ ይታያል ነገር ግን መግቢያ፣ ምዝገባ ወዘተ አይሰሩም፤ ሁልጊዜ በሰርቨሩ በኩል ክፈት።

## ምን ያደርጋል

| ተግባር | መንገድ |
|---|---|
| ምዝገባ (በኢሜይል ማረጋገጫ) | `POST /api/auth/signup`, `GET /api/auth/verify?token=` |
| መግቢያ / መውጫ | `POST /api/auth/login`, `POST /api/auth/logout` |
| የይለፍ ቃል ማስመለስ | `POST /api/auth/forgot`, `POST /api/auth/reset` |
| የተጠቃሚ መገለጫ | `GET/PATCH /api/me`, `POST /api/me/password` |
| ትምህርቶች (ቪዲዮ/ኦዲዮ አገናኞች) | `GET /api/courses` |
| ውጤቶች | `GET /api/grades` |
| አስተዳዳሪ | `GET /api/admin/users`, `PUT /api/admin/lectures`, `POST /api/admin/grades`, `DELETE /api/admin/grades/:id` |

## የምዝገባ ቅጽ (5 ደረጃ)

1. የፕሮግራም ቋንቋ (ከተመዘገቡ በኋላ አይቀየርም) 2. ጾታ 3. የግል መረጃ 4. የትምህርት ደረጃና ስልክ 5. ኢሜይልና የይለፍ ቃል።
ሁሉም መረጃ በሰርቨር ላይ እንደገና ይረጋገጣል፤ በ`users` ሠንጠረዥ ውስጥ ይቀመጣል። ከዚህ በፊት የነበረ ዳታቤዝ ካለህ አዲሶቹ አምዶች በራስ-ሰር ይጨመራሉ (የቆዩ ተማሪዎች አይጠፉም፤ አዲሱ መረጃቸው ባዶ ይሆናል)።
የልደት ቀንና ስልክ ቁጥር የግል መረጃ ናቸው፤ የግላዊነት ፖሊሲህ (Privacy Policy) እነዚህን መሰብሰብ እንደሚጠቅስ አረጋግጥ።

## አስተዳደር ገጽ (ፋይሎችን መጨመር)

1. አስተዳዳሪ ሁን (ከላይ "አስተዳዳሪ መፍጠር")፣ ከዚያ በድረ-ገጹ ግባ።
2. `http://localhost:3000/admin` ክፈት (አስተዳዳሪ ሲገባ በዳሽቦርዱ ጥግ "⚙ Admin" አገናኝም ይታያል)።
3. አራት ትሮች አሉ፦
   - **ትምህርቶች:** ትምህርት እና ቁጥር ምረጥ፣ ቪዲዮ/ኦዲዮ ከስልክህ ምረጥ (ወይም የ https አገናኝ ለጥፍ)፣ "አስቀምጥ"። ቁጥር 0 የትምህርቱ መግቢያ ቪዲዮ ነው።
   - **መጽሐፍት:** የትምህርቱን PDF መጽሐፍና (አማራጭ) የሽፋን ምስል ጫን።
   - **ውጤቶች:** በተማሪው ኢሜይል ውጤት መዝግብ፣ ተመዝግበው ያሉትን ተመልከት ወይም ሰርዝ።
   - **ተማሪዎች:** በስም ወይም በኢሜይል ፈልግ።

የተጫኑ ፋይሎች በ`server/media/` ውስጥ ይቀመጣሉ። **ይህን አቃፊ ከ`data/` ጋር ይቅዱ (backup)።**
ፋይሎቹን የሚያይ ወይም የሚያጫውት የገባ ተጠቃሚ ብቻ ነው (አገናኙን ያለ መግቢያ መክፈት አይቻልም)፤ ቪዲዮዎች በስልክ ላይ ወደ ፊት/ኋላ መዝለል ይደግፋሉ።

- ተፈቅደዋል፦ mp4, webm, mp3, m4a, pdf, jpg, png, webp።
- ከፍተኛ የፋይል መጠን ነባሪ ዋጋው በ`.env` ውስጥ `MAX_UPLOAD_MB` ነው፤ ማከማቻ ቦታው `MEDIA_DIR`።
- ብዙ ወይም ትልልቅ ቪዲዮዎች ካሉህ የስልክ ማከማቻ በፍጥነት ይሞላል፤ እንዲህ ከሆነ ቪዲዮዎቹን በCDN (Cloudflare R2፣ Bunny ወዘተ) ላይ አስቀምጠህ አገናኙን ብቻ ለጥፍ።
- ከባድ (በጣም ትልቅ) ፋይል በሞባይል ዳታ መጫን አትሞክር፤ በWi-Fi ጫን፣ እና ጫኑ እስኪጨርስ ገጹን አትዝጋ።

## ኢሜይል

- `MAIL_PROVIDER=console` (ነባሪ): ኢሜይሎች በተርሚናል ላይ ብቻ ይታተማሉ። ለሙከራ ጥሩ ነው፤ **በእውነተኛ ሰርቨር ላይ ኢሜይል አይልክም።**
- `MAIL_PROVIDER=resend`: በ https://resend.com በኩል ይልካል። `RESEND_API_KEY` እና `MAIL_FROM` (የተረጋገጠ ዶሜይን) ያስፈልጋል።
- መልእክቶቹ በአማርኛ፣ አረብኛ እና እንግሊዝኛ ናቸው (`src/mailer.js`)።

## አስተዳዳሪ መፍጠር

1. በድረ-ገጹ ላይ እንደተራ ተጠቃሚ ተመዝገብና ኢሜይልህን አረጋግጥ።
2. `node scripts/make-admin.js you@example.com`

## የትምህርት ቪዲዮዎችን መጨመር

ቪዲዮዎቹን በራስህ ማስተናገጃ (ወይም YouTube/ሌላ CDN) አስቀምጥ፤ ሰርቨሩ አገናኙን ብቻ ያከማቻል (`https://...` ወይም `/media/...`)።
አስተዳዳሪ ሆነህ በመግባት (ኩኪው በአሳሹ ውስጥ ይኖራል) ከአሳሹ ኮንሶል:

```js
fetch('/api/admin/lectures',{method:'PUT',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({subject:'aqeedah',number:1,title:'መግቢያ',videoUrl:'https://.../a1.mp4',audioUrl:'https://.../a1.mp3'})})
```

`subject`: aqeedah, fiqh, tafsir, hadith, seerah, arabic, tarbiyah። `number: 0` የትምህርቱ መግቢያ ቪዲዮ ነው።

ውጤት መመዝገብ:

```js
fetch('/api/admin/grades',{method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({email:'student@example.com',subject:'fiqh',kind:'Weekly Assessment 1',score:88,max:100})})
```

## በእውነተኛ ሰርቨር ላይ ሲያስጀምሩ

- `NODE_ENV=production` እና `BASE_URL=https://የእርስዎ-ዶሜይን` ያዘጋጁ፤ ሰርቨሩን ከ HTTPS (nginx / Caddy / Cloudflare) ጀርባ ያድርጉ። ከproxy ጀርባ ከሆነ `TRUST_PROXY=1`።
- `server/data/` (የውሂብ ጎታው) በየጊዜው ይቅዱ (backup)። `.env` እና `data/` በ`.gitignore` ውስጥ ናቸው።
- ሰርቨሩ የሚያቀርበው `index.html`, `css/`, `js/`, `assets/` ብቻ ነው፤ `server/`, `_originals/` እና `.env` በፍጹም አይቀርቡም (ተፈትኗል)።
- ስርዓቱ በአንድ ሰርቨር ሂደት ላይ ለመሥራት የተሰራ ነው (የመግቢያ ሙከራ ገደብ በሜሞሪ ውስጥ ነው)። ብዙ ሰርቨሮች ካስፈለጉ ወደ Redis ማዛወር ያስፈልጋል።

## ደህንነት (ምን ተደርጓል)

- የይለፍ ቃሎች በ scrypt ተሰውረው ይከማቻሉ (ግልጽ ጽሑፍ በፍጹም አይቀመጥም)።
- ክፍለ-ጊዜ (session) በ`HttpOnly` + `SameSite=Lax` ኩኪ ነው፤ በዳታቤዝ ውስጥ የቶከኑ hash ብቻ ይቀመጣል።
- መግቢያ፣ ምዝገባ እና የይለፍ ቃል ማስመለስ በሙከራ ብዛት ይገደባሉ።
- "ይህ ኢሜይል ተመዝግቧል?" የሚለውን ማንም ማወቅ እንዳይችል ምላሾቹ አንድ ዓይነት ናቸው።
- የይለፍ ቃል ሲቀየር ሁሉም መሣሪያዎች ይወጣሉ፤ የማስመለሻ አገናኝ ለ1 ሰዓት እና አንድ ጊዜ ብቻ ይሰራል።
- ከሌላ ድረ-ገጽ የሚመጡ POST ጥያቄዎች ይከለከላሉ፤ የCSP እና ሌሎች የደህንነት ራስጌዎች ተጨምረዋል።
- ገጹ `onclick=""` ስለሚጠቀም CSP `'unsafe-inline'` ይፈቅዳል፤ ወደፊት ይህ ወደ addEventListener ቢቀየር CSP ማጥበቅ ይቻላል።
