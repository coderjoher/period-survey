# تشغيل الاستبيان وربطه بـ Google Sheets

الملفات:
- `index.html` — صفحة الاستبيان (ترسل كل رد للشيت)
- `Code.gs` — كود Google Apps Script يستقبل الردود ويحفظها

## 1) جهّز الشيت (5 دقايق)
1. افتح https://sheets.new وسمِّ الملف مثلاً «ردود استبيان الدورة».
2. من القائمة: **Extensions ← Apps Script**.
3. امسح الكود الموجود، والصق محتوى `Code.gs` كاملاً، واضغط حفظ.
4. اضغط **Deploy ← New deployment**، ومن أيقونة الترس اختر **Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
5. اضغط Deploy ← Authorize access ← اختر حسابك.
   إذا ظهرت رسالة «Google hasn't verified this app»: اضغط **Advanced** ثم **Go to … (unsafe)** — هذا طبيعي لأنه كودك أنت.
6. انسخ رابط **Web app URL** (ينتهي بـ `/exec`). افتحه بالمتصفح، لازم تطلع رسالة: ✅ رابط الاستبيان يشتغل.

## 2) اربط الصفحة بالشيت
افتح `index.html` بأي محرر نصوص، وابحث عن:
```
const SHEET_URL='PASTE_YOUR_APPS_SCRIPT_URL_HERE';
```
واستبدل النص بالرابط اللي نسخته.

## 3) ارفعها على رابط مجاني (اختر طريقة وحدة)

**أ) GitHub Pages — رابط ثابت بشكل:** `اسمك.github.io/period-survey`
1. github.com ← New repository ← الاسم `period-survey` ← Public ← Create.
2. Add file ← Upload files ← ارفع `index.html` ← Commit.
3. Settings ← Pages ← Source: **Deploy from a branch** ← Branch: `main` / `(root)` ← Save.
4. بعد دقيقة أو دقيقتين يطلع الرابط بنفس الصفحة.

**ب) Netlify — الأسرع (سحب وإفلات):**
1. ادخل app.netlify.com/drop وسوّي حساب مجاني.
2. اسحب مجلد فيه `index.html` للصفحة.
3. يطلع رابط بشكل `xxxx.netlify.app`، وتگدر تغيّر الاسم من Site settings ← Change site name.

## 4) جرّب قبل النشر
افتح الرابط من الموبايل، جاوب على الاستبيان كامل، واضغط إرسال، وتأكد إن الرد ظهر بتبويب «الردود» بالشيت.

## ملاحظات
- **إذا عدّلت `Code.gs` لاحقاً:** Deploy ← Manage deployments ← Edit ← Version: New version. بهذي الطريقة يبقى نفس الرابط.
- إذا انقطع النت وقت الإرسال، الرد يبقى محفوظ بجهاز المشاركة وينرسل تلقائياً أول ما ترجع للصفحة وفيها نت.
- كل رد ياخذ رقم فريد، فما يتكرر بالشيت حتى لو انرسل مرتين.
- الشيت فيه بيانات صحية حساسة: لا تشاركه مع أحد وخلّه خاص بحسابك.
