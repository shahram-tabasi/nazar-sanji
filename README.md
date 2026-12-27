# Nazar Sanji | نظرسنجی فروشگاه‌های الکتروکویـر

سامانه نظرسنجی فارسی و راست‌چین با Next.js، PostgreSQL، Prisma و Keycloak.

## قابلیت‌ها

- لینک عمومی فقط برای فرم نظرسنجی، بدون نمایش داشبورد
- هر لینک به یک گروه فروشگاهی مستقل متصل است و فقط شعبه‌های همان فروشگاه را نشان می‌دهد
- اگر فروشگاه یک شعبه داشته باشد، انتخاب فروشگاه قفل می‌شود و کاربر امکان تغییر آن را ندارد
- احراز هویت مدیران با Keycloak و نقش `survey-admin`
- ثبت نام، کد پرسنلی، واحد، فروشگاه و پاسخ‌های قابل‌مدیریت
- جلوگیری از ثبت پاسخ تکراری با کد پرسنلی برای هر نظرسنجی
- داشبورد با نمودار ناحیه‌ای، دایره‌ای، ستونی و میله‌ای افقی
- فیلتر تحلیلی بر اساس پرسش
- خروجی واقعی Excel با تمام پاسخ‌ها و پرسش‌ها
- PostgreSQL و Prisma برای ذخیره‌سازی ماندگار
- Dockerfile و Docker Compose برای استقرار روی سرور
- Realm آماده برای واردکردن به Keycloak

## لینک‌ها

- فرم عمومی پیش‌فرض: `/survey/shirkuh`
- داشبورد مدیر: `/admin`
- API فرم: `/api/surveys/{slug}`
- API داشبورد: `/api/admin/dashboard?slug=shirkuh`
- خروجی Excel: `/api/admin/export?slug=shirkuh`

## اجرای Docker

1. فایل `.env.example` را به `.env` کپی کنید.
2. مقدارهای `NEXTAUTH_SECRET`، `KEYCLOAK_CLIENT_SECRET` و رمز مدیر Keycloak را عوض کنید.
3. آدرس عمومی `NEXTAUTH_URL` و `KEYCLOAK_ISSUER` را با دامنه واقعی سرور تنظیم کنید.
4. اجرا کنید.

```bash
docker compose up -d --build
```

سپس:

- Keycloak در پورت 8080
- برنامه در پورت 3000
- فرم کارکنان در `https://your-domain/survey/shirkuh`
- داشبورد در `https://your-domain/admin`

## تنظیم Keycloak

Realm از فایل `keycloak/realm-electro-kavir.json` وارد می‌شود. در Keycloak برای کاربر مدیر نقش `survey-admin` را اختصاص دهید. Redirect URI کلاینت باید با دامنه واقعی برنامه هماهنگ شود:

`https://your-domain/api/auth/callback/keycloak`

## توسعه محلی

```bash
npm install
cp .env.example .env
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

## تصمیم امنیتی

صفحه عمومی فقط endpoint نظرسنجی را مصرف می‌کند. مسیرهای `/admin` و `/api/admin/*` با Keycloak محافظت می‌شوند. مقادیر واقعی رمزها و داده‌های کارکنان نباید در Git commit شوند.
