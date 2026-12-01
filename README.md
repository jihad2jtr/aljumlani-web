# الجملاني للأكسسوارات الهاتف المحمول

موقع مبني بـ **NestJS** (Express) يقدّم صفحتين بمسارات نظيفة، بدون `index.html` في الرابط.

## المسارات
| المسار | المحتوى |
| --- | --- |
| `/` | الصفحة الرئيسية — «قريباً» بحركة بصرية |
| `/app` | صفحة تحميل تطبيق مسار (وهو رابط الكروت بالضبط) |
| `/app/` | نفس الصفحة (للتوافق مع الاستضافة الساكنة) |
| `/health` | فحص حالة الخادم |

يتم تحويل `/app/index.html` و`/index.html` تلقائياً بـ 301 إلى `/app` و`/` على التوالي.

## التشغيل محلياً
```bash
npm install
npm run start:dev     # http://localhost:3000/app
```

## البناء والإنتاج
```bash
npm run build
npm run start:prod    # أو: PORT=8080 npm run start:prod
```

أو باستخدام Docker:
```bash
docker build -t aljumlani-site .
docker run -p 3000:3000 aljumlani-site
```

## هيكل المشروع
- `src/main.ts` — تهيئة NestJS وربط مجلدات الملفات العامة (`assets/`، `app/assets/`، `apk/`).
- `src/app.controller.ts` — المسارات (`/`, `/app`, الملفات الثابتة، `/health`).
- `index.html` + `soon.css` — الصفحة الرئيسية.
- `app/` — صفحة التطبيق وملفاتها (`index.html`, `styles.css`, `app.js`, `assets/`).
- `apk/` — ملف التطبيق، ويُقدَّم على `/apk/...`.
- `CNAME` — النطاق الحالي `al-jamalani.com`.

> ملاحظة: استضافة GitHub Pages لا تشغّل NestJS. لنشر هذا الإصدار يحتاج الموقع إلى استضافة تدعم Node.js (VPS أو Render/Railway/Fly.io أو Docker). ملفات الواجهة ما زالت تعمل أيضاً ك موقع ساكن على GitHub Pages، لكن المسار هناك سيكون `/app/`.

## بخصوص رابط الكروت `aljumlani.com/app`
النطاق `aljumlani.com` لا يشير حالياً إلى هذا الموقع. بعد نشر خادم NestJS على استضافة تدعم Node، وجّه النطاق (أو اعمل Redirect من `aljumlani.com/app` إلى `https://al-jamalani.com/app`) ليعمل رابط الكروت كما هو.
