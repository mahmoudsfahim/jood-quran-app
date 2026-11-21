# منصة «جود» | Jood Quran & Tajweed Platform 📖✨

منصة إسلامية تفاعلية متطورة لتعليم وتحفيظ وتجويد القرآن الكريم، مدعومة بمحرك صوتي متقدم وتقنيات ذكاء اصطناعي صوتية.

---

## 🌟 الميزات الرئيسية (Key Features)

1. **المصحف الشريف والتجويد الملون:**
   - عرض صفحة بصفحة مطابقة لطبعة مجمع الملك فهد بالمدينة المنورة.
   - تلوين دقيق لـ 25 حكماً تجويدياً معتمداً.
   - التظليل الحي للكلمات أثناء التلاوة الصوتية المتزامنة.

2. **التفسير الميسر ومعاني الكلمات:**
   - تفسير الآيات من التفسير الميسر المعتمد.
   - قاموس مدمج لمعاني غريب القرآن الكريم.

3. **أدوات الحافظ الذكية:**
   - **وضع اختبار الحفظ البصري:** طمس الآيات تدريجياً لاختبار الاستذكار مع كشف تفاعلي بنقرة زر.
   - **بطاقات الآيات المصممة:** توليد بطاقات صور بدقة 1080×1080 جاهزة للمشاركة والنشر.

4. **المحرك الصوتي المتقدم (Gapless Audio):**
   - محرك تشغيل متصل بدون فواصل زمنية (Dual-Audio Element Engine).
   - قص الفراغات الصوتية بدقة للحفاظ على صدى التلاوة.
   - دعم كبار القراء (الحصري، المنشاوي، عبد الباسط، العفاسي، وغيرهم).

5. **الهوية البصرية والأطقم الملكية:**
   - 4 أطقم ألوان ملكية: الزمردي الملكي، الذهب الأندلسي، الكحلي المذهب، والعصري الهادئ.
   - 4 أوضاع إضاءة: الورقي الدافئ، الأبيض الناصع، الليلي الهادئ، وسواد OLED التام.

6. **العمل بدون إنترنت (PWA Offline):**
   - دعم التثبيت المباشر على أجهزة الأندرويد والآيفون والكمبيوتر كتطبيق مستقل.

---

## 🚀 التقنيات المستخدمة (Tech Stack)

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons, Canvas API, PWA Service Worker.
- **Backend (AI Engine):** Python, FastAPI, Uvicorn, Acoustic Alignment AI.
- **Data:** AlQuran Cloud API, Quran Enc, King Fahd Complex Data.

---

## 📦 التثبيت والتشغيل المحلي (Local Setup)

### 1. تشغيل الواجهة الأمامية (Frontend):
```bash
npm install
npm run dev
```
التطبيق سيعمل على الرابط: `http://localhost:5173/`

### 2. تشغيل محرك الذكاء الاصطناعي (Backend):
```bash
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --port 8000 --reload
```
الواجهة الخلفية ستعمل على الرابط: `http://127.0.0.1:8000`

---

## 📱 التشغيل على أندرويد وآيفون (Mobile Deployment)

1. **كتطبيق ويب تقدمي (PWA):**
   - افتح الموقع من المتصفح في هاتفك (Safari أو Chrome).
   - اضغط "إضافة إلى الشاشة الرئيسية" (Add to Home Screen).
   - سيعمل التطبيق كأنه تطبيق هاتف أصلي بدون شريط متصفح وبدعم كامل للعمل بدون إنترنت.

2. **كتطبيق أصلي Native عبر Capacitor (Google Play & App Store):**
   ```bash
   npm install @capacitor/core @capacitor/cli
   npx cap init "Jood Quran" "com.jood.quran"
   npm install @capacitor/android @capacitor/ios
   npx cap add android
   npx cap add ios
   npm run build
   npx cap copy
   npx cap open android # يفتح المشروع في Android Studio لتوليد ملف APK
   ```
