# مقارنة محرك جود مع Mohammed FastConformer

تخص هذه المقارنة اكتشاف الخطأ في الكلمة وموضعها على تسجيلات معدلة، وليست اختبارًا للتجويد أو لنسبة الخطأ في تفريغ كلام القراء. بقيت خدمة جود على محركها الحالي. ملفات التجربة مستقلة عن النشر.

## إعادة الاختبار

يتطلب الاختبار Node 24 وPython 3.12 على Linux ومعالج CPU. يستخدم النموذج المرشح [أوزان المرحلة الثالثة](https://huggingface.co/mohammed/fastconformer-quran-ar/tree/60973918b40c5fcdc0e93310c13a4a4661525142/phase3_full) من Mohammed بترخيص CC BY 4.0. ملف الاختبار المرفق يصف العينات دون توزيع الصوت. ضع المسارات النسبية بجوار ملف التسميات. راجع RECITATION.md لإعداد عينات بديلة بنفس التنسيق.

```sh
npm ci
sh backend/setup-model.sh
python3 -m venv /tmp/jood-compare
. /tmp/jood-compare/bin/activate
pip install torch==2.8.0 --index-url https://download.pytorch.org/whl/cpu
pip install PyYAML numpy
curl --fail --location --retry 3 -o models/mohammed.nemo https://huggingface.co/mohammed/fastconformer-quran-ar/resolve/60973918b40c5fcdc0e93310c13a4a4661525142/phase3_full/phase3_full_wer0.0014.nemo
export MANIFEST=/path/to/allSlow.json
mkdir -p /tmp/jood-results
for mode in rnnt ctc baseline
do
  model=models/mohammed.nemo
  if [ "$mode" = baseline ]; then model=models; fi
  node --import tsx tests/compare-models.ts "$mode" "$model" "$MANIFEST" > "/tmp/jood-results/$mode.jsonl" || exit 1
done
python3 tests/compare-results.py "$MANIFEST" /tmp/jood-results /tmp/jood-results/results.csv
```

## المنهج والحدود

- ٦٤ عينة من قارئين بالغين وثماني آيات. لكل قارئ وآية أربع حالات، واحدة دون خطأ مضاف وثلاث حالات بإضافة كلمة أو حذفها أو استبدالها عند الموضع الثالث. أُضيف الصمت في البداية والنهاية وبعد الكلمة الأولى وأُبطئت المقاطع إلى ٨٠٪. هذه مجموعة تطوير استُخدمت سابقًا لتحسين محاذاة جود. لا تمثل المتعلمين أو الأطفال ولا تختبر التعميم على مواضع عشوائية.
- لكل طريقة نفس وضع القراءة المتأنية ونفس خوارزمية المحاذاة وعتبة الثقة. يُحسب التنبيه صحيحًا فقط إذا طابق النوع والموضع. الامتناع يظل في مقام قياس اكتشاف الأخطاء. تُجمع التنبيهات الزائدة على كل العينات بما فيها المقاطع ذات الخطأ المضاف.
- مشغّل Python تجريبي خاص بهذه الأوزان، يقرأها بعد التحقق من SHA-256. ينفّذ التعرّف الكامل دون بث ويستخدم اختيار الرمز الأرجح. لم يُتحقق من تطابقه مع مكتبة NeMo الرسمية. المرشح ينتج أجزاء كلمات دون توقيت مستقل لكل حرف. محرك جود الحالي FastConformer INT8 ينتج حروفًا. درجات الثقة ليست معايرة بين النماذج. لذلك تقيس المقارنة ملاءمة كل طريقة لمسار جود الحالي.
- اختبار إملائي إضافي يطابق بعض صور الياء في الكتابة الحديثة مع الرسم العثماني بعد الكسرة، مثل «في» و«فى». لا يغير نص العرض أو محرك الإنتاج.
- نفذنا كل طريقة على حدة بخيط استدلال واحد، بعد عينة إحماء. الزمن يشمل تجهيز الصوت والاستدلال والمحاذاة الأساسية والنقل بين Node وPython إن وجد. لا يشمل الشبكة أو تحميل الأوزان. الذاكرة تقدير أعلى بمجموع ذروة RSS لكل عملية، وقد لا تتزامن الذروات. يختلف الأداء بين PyTorch وONNX Runtime Web.

## نتائج الجولة الثانية

تطابقت التنبيهات وقرارات الامتناع بين الجولتين. تعرض الأسطر التالية الزمن والذاكرة ثم نتائج المقارنة الأساسية والتعديل الإملائي.

```text
baseline median ms 644.4 total seconds 43.72 peak MiB (upper bound) 1156
raw {'missing': 11, 'extra': 16, 'changed': 12} detected 39 false alerts 5 clean flagged 0 rejected 0
adjusted {'missing': 11, 'extra': 16, 'changed': 12} detected 39 false alerts 5 clean flagged 0 rejected 0
rnnt median ms 282.8 total seconds 19.64 peak MiB (upper bound) 1056
raw {'missing': 4, 'extra': 7, 'changed': 9} detected 20 false alerts 39 clean flagged 9 rejected 7
adjusted {'missing': 5, 'extra': 8, 'changed': 9} detected 22 false alerts 23 clean flagged 5 rejected 7
ctc median ms 271.3 total seconds 18.25 peak MiB (upper bound) 1012
raw {'missing': 5, 'extra': 7, 'changed': 9} detected 21 false alerts 38 clean flagged 6 rejected 11
adjusted {'missing': 7, 'extra': 8, 'changed': 9} detected 24 false alerts 26 clean flagged 4 rejected 9
```
