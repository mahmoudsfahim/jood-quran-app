import React from 'react';
import { ENGINE_ACCURACY_BENCHMARKS } from '../services/tajweedEngine';
import {
  ShieldCheck,
  Award,
  Layers,
  CheckCircle2,
  FileText,
  Lock,
  ExternalLink,
  Cpu,
  BookOpen
} from 'lucide-react';

export const AboutView: React.FC = () => {
  return (
    <div className="space-y-6 sm:space-y-8 animate-fadeIn max-w-4xl mx-auto pb-28">
      {/* Title */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E8DAB2]/60 text-[#6F4F1E] dark:text-[#DFCA8E] text-xs font-bold border border-[#CBA55B]/50">
          <ShieldCheck className="w-3.5 h-3.5" />
          الشفافية والمنهجية العلمية
        </div>
        <h1 className="text-3xl font-quran font-bold text-[#2A241A] dark:text-[#F4EEDF]">
          حول دقة التصحيح، المصادر، وحدود الذكاء الاصطناعي
        </h1>
        <p className="text-xs text-gray-600 dark:text-gray-300 max-w-2xl mx-auto leading-relaxed">
          نلتزم بأعلى درجات الورع والشفافية في التعامل مع كتاب الله، مبينين أصول البيانات وحدود التقييم الآلي.
        </p>
      </div>

      {/* Core Principle Notice */}
      <div className="p-5 sm:p-6 rounded-[24px] bg-[#FAF8F2] dark:bg-[#25211B] border-2 border-[#DDD1B4] dark:border-[#3B342B] shadow-xs">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-2xl bg-[#85622C] text-[#DFCA8E] flex items-center justify-center flex-shrink-0 mt-1 shadow-xs">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="space-y-2 text-xs sm:text-sm text-[#2A241A] dark:text-[#F4EEDF]">
            <h3 className="font-bold text-base text-[#85622C] dark:text-[#DFCA8E]">
              المبدأ الأسمى: «التصحيح الآلي مساعد تعليمي وليس فتوى ولا حكمًا نهائيًا»
            </h3>
            <p className="leading-relaxed">
              تلقي القرآن الكريم سنة متبعة قائمة على المشافهة والتلقي المباشر من أفواه الشيوخ المسندين بالسند المتصل إلى رسول الله ﷺ.
              المحرك الآلي في تطبيق «جود» صُمم ليكون <strong>مرآة صوتية استرشادية</strong> تُنبّه القارئ لمواضع السهو وتساعده في الاستذكار الشخصي،
              ولا يمكن لأي نظام ذكاء اصطناعي أن يحل محل المعلم المجاز أو يمنح إجازة أو يُصدر حكماً قاطعاً بصحة التلاوة.
            </p>
          </div>
        </div>
      </div>

      {/* Accuracy Benchmarks Table */}
      <div className="p-5 sm:p-6 rounded-[24px] bg-[#FAF8F2] dark:bg-[#25211B] border border-[#DDD1B4] dark:border-[#3B342B] shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-[#85622C] dark:text-[#DFCA8E]" />
            <h3 className="font-bold text-base text-[#2A241A] dark:text-[#F4EEDF]">
              مقاييس دقة المحرك الصوتي في مجموعة الاختبار (Benchmark Metrics)
            </h3>
          </div>
          <span className="text-[11px] text-gray-500 dark:text-gray-400 font-mono">
            حد الثقة الأدنى: 0.85
          </span>
        </div>

        <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
          تمت معايرة المحرك وتدريبه على مجموعات بيانات التلاوة المفتوحة (Quran Phonetic Script)، وتفصل الخوارزميات بدقة بين أخطاء الحروف (الأعلى دقة وموثوقية) وبين أحكام الصفات الدقيقة (كالغنة والترقيق) التي تتطلب انتباهاً صوتياً فائقاً:
        </p>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs border border-[#DDD1B4] dark:border-[#3B342B] rounded-2xl overflow-hidden">
            <thead className="bg-[#FAF6EE] dark:bg-[#1E1B16] text-[#2A241A] dark:text-[#F4EEDF] font-bold">
              <tr>
                <th className="p-3">حكم التجويد / الفئة</th>
                <th className="p-3">العينات المفحوصة</th>
                <th className="p-3">معدل الدقة (Accuracy)</th>
                <th className="p-3">الدقة النوعية (Precision)</th>
                <th className="p-3">مستوى الموثوقية</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDD1B4]/60 dark:divide-[#3B342B] text-gray-700 dark:text-gray-300">
              {ENGINE_ACCURACY_BENCHMARKS.map((b, idx) => (
                <tr key={idx} className="hover:bg-[#F6EED8]/40 dark:hover:bg-[#3B342B]/40 transition-colors">
                  <td className="p-3 font-semibold text-[#2A241A] dark:text-[#F4EEDF]">
                    {b.categoryArabic}
                  </td>
                  <td className="p-3 font-mono">{b.datasetSamples}</td>
                  <td className="p-3 font-mono font-bold text-[#85622C] dark:text-[#DFCA8E]">
                    {b.accuracyRate}%
                  </td>
                  <td className="p-3 font-mono">{b.precision}%</td>
                  <td className="p-3">
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      b.confidenceType === 'عالية جدًا'
                        ? 'bg-[#F6EED8] text-[#6F4F1E] dark:bg-[#3B342B] dark:text-[#DFCA8E]'
                        : b.confidenceType === 'عالية'
                        ? 'bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200'
                        : 'bg-[#E8DAB2]/60 text-[#1E1910] dark:bg-[#483E31] dark:text-[#DFCA8E]'
                    }`}>
                      {b.confidenceType}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-3.5 rounded-[18px] bg-[#FAF6EE] dark:bg-[#1E1B16] border border-[#DDD1B4] dark:border-[#3B342B] text-xs text-gray-700 dark:text-gray-300 leading-relaxed">
          <strong className="text-[#6F4F1E] dark:text-[#DFCA8E]">ضمان عدم الاختلاق:</strong> لا نستخدم نماذج التوليد اللغوي (LLMs) لإصدار أحكام صوتية، بل يعتمد المحرك على التحليل الطيفي والترددات الصوتية وقاعدة أحكام فقهية محققة. وأي موضع تنزل فيه درجة الثقة عن 0.85 يُعرض كـ «تعذر التقييم بدقة» مع حث المستخدم على الاستماع للمثال أو مراجعة معلم.
        </div>
      </div>

      {/* Sources of Data & Text */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Quranic Text Source */}
        <div className="p-5 rounded-[24px] bg-[#FAF8F2] dark:bg-[#25211B] border border-[#DDD1B4] dark:border-[#3B342B] shadow-xs space-y-2">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#85622C] dark:text-[#DFCA8E]" />
            <h4 className="font-bold text-sm text-[#2A241A] dark:text-[#F4EEDF]">
              مصدر النص القرآني والرسم
            </h4>
          </div>
          <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
            النص القرآني معروض بالرسم العثماني المطابق لـ <strong>مصحف المدينة النبوية (مجمع الملك فهد لطباعة المصحف الشريف)</strong>، برواية حفص عن عاصم من طريق الشاطبية، عبر واجهة Quran.com API v4 الموثقة، دون أي تصرف أو تحريف للتشكيل.
          </p>
        </div>

        {/* Audio Recordings Sources */}
        <div className="p-5 rounded-[24px] bg-[#FAF8F2] dark:bg-[#25211B] border border-[#DDD1B4] dark:border-[#3B342B] shadow-xs space-y-2">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-[#85622C] dark:text-[#DFCA8E]" />
            <h4 className="font-bold text-sm text-[#2A241A] dark:text-[#F4EEDF]">
              مصادر التسجيلات الصوتية المرجعية
            </h4>
          </div>
          <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
            التلاوات المرجعية لكبار قراء العالم الإسلامي المعتمدين بإشراف رسمي: الشيخ محمود خليل الحصري، الشيخ محمد صديق المنشاوي، والشيخ علي الحذيفي، مأخوذة من تسجيلات EveryAyah ومجمع الملك فهد لضمان التوافق التام مع الرواية.
          </p>
        </div>
      </div>

      {/* Privacy Guarantee */}
      <div className="p-5 rounded-[24px] bg-[#FAF8F2] dark:bg-[#25211B] border border-[#DDD1B4] dark:border-[#3B342B] shadow-xs space-y-2">
        <div className="flex items-center gap-2">
          <Lock className="w-5 h-5 text-[#85622C] dark:text-[#DFCA8E]" />
          <h4 className="font-bold text-sm text-[#2A241A] dark:text-[#F4EEDF]">
            سياسة الخصوصية وحرمة الصوت
          </h4>
        </div>
        <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
          تسجيلات تلاوتك لا تُرسل ولا تُخزن على أي خادم سحابي ولا تُستخدم في تدريب نماذج عامة. كل التقييم والحفظ يتم محليًا في متصفحك، ولديك خيار مسحها بالكامل في أي وقت بضغطة زر من صفحة التقدم.
        </p>
      </div>
    </div>
  );
};
