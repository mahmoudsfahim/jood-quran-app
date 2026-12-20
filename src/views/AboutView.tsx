import React from 'react';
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

      <section className="p-5 space-y-3 text-sm">
        <h3 className="font-bold">حدود مراجعة التسميع</h3>
        <p>نقارن كلمات التسجيل بالنص العثماني من Quran.com. قد يفوّت المحرك أخطاء أو يسمع كلمة مختلفة. لم تُقَس دقة تصحيح المتعلمين بعد، ولا تُقيَّم المخارج أو أحكام التجويد.</p>
        <p>نموذج <a href="https://huggingface.co/mrmuminov/quran-fastconformer-ctc-ar">mrmuminov Quran FastConformer CTC</a> بنسخة ONNX المضغوطة، مشتق من <a href="https://huggingface.co/nvidia/stt_ar_fastconformer_hybrid_large_pcd_v1.0">NVIDIA FastConformer</a> بترخيص <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</p>
      </section>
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
          يُرسل الصوت إلى خادم جود عند طلب التصحيح أو البحث، وأثناء التسجيل إذا فعّلت المتابعة المباشرة. يعالجه الخادم في الذاكرة دون حفظه. يُحفظ سجل المراجعات على جهازك.
        </p>
      </div>
    </div>
  );
};
