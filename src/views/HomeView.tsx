import React from 'react';
import { UserProgressData } from '../types';
import { SURAHS_LIST } from '../data/surahsData';
import { IslamicStarBadge } from '../components/IslamicStarBadge';
import { JoodLogo } from '../components/JoodLogo';
import {
  Mic,
  BookOpen,
  CheckCircle2,
  Clock,
  Award,
  Sparkles,
  ArrowLeft,
  ShieldCheck,
  GraduationCap,
  Volume2
} from 'lucide-react';

interface HomeViewProps {
  progress: UserProgressData;
  onNavigate: (tab: string, meta?: any) => void;
  onSelectSurahForPractice: (surahNumber: number, ayahNumber: number) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  progress,
  onNavigate,
  onSelectSurahForPractice
}) => {
  const lastSurah = SURAHS_LIST.find(s => s.number === progress.lastPracticedSurah) || SURAHS_LIST[0];

  const quickPracticeSurahs = [
    { surah: 1, ayah: 1, title: 'سورة الفاتحة', subtitle: 'أم الكتاب والسبع المثاني - ضبط مخارج الحروف والمد اللازم' },
    { surah: 112, ayah: 1, title: 'سورة الإخلاص', subtitle: 'تعدل ثلث القرآن - ضبط قلقلة الدال عند الوقف وإظهار الميم' },
    { surah: 113, ayah: 1, title: 'سورة الفلق', subtitle: 'المعوذتان - تدريب على مخرج الذال، قلقلة القاف، وغنة الإخفاء' },
    { surah: 108, ayah: 1, title: 'سورة الكوثر', subtitle: 'قصر السور - تدريب على مد الكوثر وتفخيم الراء وقفا' },
  ];

  return (
    <div className="space-y-6 sm:space-y-8 animate-fadeIn pb-12">
      {/* Hero Dignified Welcome Card with Jood Logo */}
      <section className="relative overflow-hidden rounded-[24px] bg-[var(--theme-header-bg,#0D3B2E)] text-white p-6 sm:p-9 shadow-md border border-[var(--theme-header-border,#08281F)] transition-colors duration-200">
        <div className="relative z-10 max-w-3xl">
          <div className="flex items-center gap-3 mb-4">
            <JoodLogo size="lg" variant="full" textColor="light" />
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-quran font-bold leading-tight mb-3 text-[#FAF6EE]">
            بِسۡمِ ٱللَّهِ ٱلرَّحۡمَـٰنِ ٱلرَّحِیمِ
          </h1>
          <p className="text-sm sm:text-base text-white/90 font-light leading-relaxed mb-6">
            احفظ القرآن الكريم وسَمِّع عن ظهر قلب؛ يستمع إليك التطبيق ويصحح لك متانة الحفظ وصحة أحكام التجويد ومخارج الحروف مع أمثلة صوتية موثوقة لكبار القرّاء.
          </p>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigate('practice')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#C59B4B] text-[#1E1910] font-bold text-sm hover:bg-[#D4AF37] active:scale-95 transition-all shadow-sm"
            >
              <Mic className="w-4 h-4 text-[#1E1910]" />
              ابدأ جلسة تسميع عن ظهر قلب
            </button>
            <button
              onClick={() => onNavigate('mushaf')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/15 hover:bg-white/25 text-white font-medium text-sm border border-white/25 transition-all"
            >
              <BookOpen className="w-4 h-4" />
              المصحف والاستماع المرتل
            </button>
          </div>
        </div>

        {/* Elegant geometric watermark background decoration */}
        <div className="absolute left-[-30px] bottom-[-30px] opacity-10 text-[#DFCA8E] pointer-events-none select-none">
          <svg width="300" height="300" viewBox="0 0 200 200" fill="none">
            <polygon points="100,10 130,70 190,100 130,130 100,190 70,130 10,100 70,70" stroke="currentColor" strokeWidth="2" />
            <circle cx="100" cy="100" r="70" stroke="currentColor" strokeWidth="1" />
            <circle cx="100" cy="100" r="45" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" />
          </svg>
        </div>
      </section>

      {/* Ethical & Methodological Educational Advisory */}
      <section className="p-4 rounded-[20px] bg-[#FAF8F2] dark:bg-[#25211B] border border-[#DDD1B4] dark:border-[#3B342B] text-xs sm:text-sm text-[#2A241A] dark:text-[#F4EEDF] flex items-start gap-3 shadow-xs">
        <ShieldCheck className="w-5 h-5 flex-shrink-0 text-[#85622C] dark:text-[#DFCA8E] mt-0.5" />
        <div className="leading-relaxed">
          <strong className="block text-[#85622C] dark:text-[#DFCA8E] font-bold mb-0.5">
            تنبيه منهجي وقِيَمي:
          </strong>
          التصحيح الآلي في «جود» مساعد تعليمي تقريبي لتنبيهك إلى مواضع المراجعة، وليس فتوى ولا حكمًا نهائيًا ولا يغني عن التلقي والمشافهة وعرض التلاوة على معلّم مجاز بالسند المتصل.
        </div>
      </section>

      {/* Resume Last Session & Today's Goal Progress */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
        {/* Last Read Card (#FAF8F2 with #DDD1B4 border) */}
        <div className="md:col-span-2 p-5 sm:p-6 rounded-[24px] bg-[#FAF8F2] dark:bg-[#25211B] border border-[#DDD1B4] dark:border-[#3B342B] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-[#85622C] dark:text-[#DFCA8E] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                آخر موضع سَمّعته
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#F6EED8] dark:bg-[#342D24] text-[#6F4F1E] dark:text-[#DFCA8E] font-medium">
                سورة {lastSurah.revelationType}
              </span>
            </div>
            <h3 className="text-xl font-bold text-[#2A241A] dark:text-[#F4EEDF] mb-1">
              سورة {lastSurah.name} - الآية {progress.lastPracticedAyah}
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              الصفحة {lastSurah.pageNumber} • الجزء {lastSurah.juzNumber} • عدد آياتها {lastSurah.numberOfAyahs}
            </p>
          </div>

          <div className="pt-4 mt-4 border-t border-[#DDD1B4]/60 dark:border-[#3B342B] flex items-center justify-between">
            <button
              onClick={() => onSelectSurahForPractice(progress.lastPracticedSurah, progress.lastPracticedAyah)}
              className="inline-flex items-center gap-2 text-xs font-bold text-[#85622C] dark:text-[#DFCA8E] hover:underline"
            >
              متابعة التسميع على هذه الآية
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onNavigate('surahs')}
              className="text-xs text-gray-500 hover:text-gray-800 dark:hover:text-gray-300"
            >
              عرض كافة السور
            </button>
          </div>
        </div>

        {/* Daily Stats Summary */}
        <div className="p-5 sm:p-6 rounded-[24px] bg-[#FAF8F2] dark:bg-[#25211B] border border-[#DDD1B4] dark:border-[#3B342B] shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold text-[#85622C] dark:text-[#DFCA8E] flex items-center gap-1.5 mb-3">
              <Award className="w-3.5 h-3.5" />
              متابعة الإنجاز والورد
            </span>
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between text-xs text-gray-600 dark:text-gray-300 mb-1">
                  <span>وقت التدريب اليومي:</span>
                  <span className="font-mono font-bold text-[#85622C] dark:text-[#DFCA8E]">{progress.totalMinutesPracticed} / {progress.goals.dailyPracticeMinutes} دقيقة</span>
                </div>
                <div className="w-full h-2 bg-[#EFE7D2] dark:bg-[#1E1B16] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#85622C] rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, (progress.totalMinutesPracticed / progress.goals.dailyPracticeMinutes) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 text-center">
                <div className="p-2.5 rounded-2xl bg-white/70 dark:bg-[#1E1B16] border border-[#DDD1B4]/60 dark:border-[#3B342B]">
                  <span className="block text-lg font-bold text-[#2A241A] dark:text-[#F4EEDF] font-mono">
                    {progress.completedAyahsCount}
                  </span>
                  <span className="text-[10px] text-gray-500 dark:text-gray-400">آيات تمت مراجعتها</span>
                </div>
                <div className="p-2.5 rounded-2xl bg-[#F6EED8]/70 dark:bg-[#1E1B16] border border-[#DDD1B4]/60 dark:border-[#3B342B]">
                  <span className="block text-lg font-bold text-[#85622C] dark:text-[#DFCA8E] font-mono">
                    {progress.masteredSpotsCount}
                  </span>
                  <span className="text-[10px] text-[#6F4F1E] dark:text-gray-400">مواضع تجويد أُتقنت</span>
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate('progress')}
            className="text-xs text-[#85622C] dark:text-[#DFCA8E] font-semibold hover:underline text-center pt-3 border-t border-[#DDD1B4]/60 dark:border-[#3B342B]"
          >
            عرض لوحة التقدم والمحفوظات ←
          </button>
        </div>
      </section>

      {/* Quick Start Practice Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-[#2A241A] dark:text-[#F4EEDF]">
              مسارات تسميع مقترحة
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              سور قصيرة غنية بأحكام التجويد ومخارج الحروف الأساسية للبدء المباشر
            </p>
          </div>
          <button
            onClick={() => onNavigate('surahs')}
            className="text-xs text-[#85622C] dark:text-[#DFCA8E] hover:underline font-bold"
          >
            تصفح الـ 114 سورة كاملة ←
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {quickPracticeSurahs.map((item) => (
            <div
              key={item.surah}
              className="p-4 sm:p-5 rounded-[24px] bg-[#FAF8F2] dark:bg-[#25211B] border border-[#DDD1B4] dark:border-[#3B342B] hover:border-[#85622C] hover:bg-[#FAF6EE] dark:hover:bg-[#2C261F] shadow-xs transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <IslamicStarBadge number={item.surah} size="sm" />
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#E8DAB2]/50 text-[#6F4F1E] dark:text-[#DFCA8E] font-medium">
                    سورة قصيرة
                  </span>
                </div>
                <h3 className="text-lg font-bold text-[#2A241A] dark:text-[#F4EEDF] mt-2.5 font-quran">
                  {item.title}
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-300 mt-1 leading-relaxed">
                  {item.subtitle}
                </p>
              </div>

              <div className="pt-3.5 mt-3 border-t border-[#DDD1B4]/60 dark:border-[#3B342B] flex items-center justify-between">
                <button
                  onClick={() => onSelectSurahForPractice(item.surah, item.ayah)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#85622C] dark:text-[#DFCA8E] hover:underline"
                >
                  <Mic className="w-3.5 h-3.5" />
                  بدء التسميع
                </button>
                <button
                  onClick={() => onNavigate('mushaf', { surahNumber: item.surah })}
                  className="inline-flex items-center gap-1 text-xs text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"
                >
                  <Volume2 className="w-3.5 h-3.5 text-[#85622C] dark:text-[#DFCA8E]" />
                  <span>استماع</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Tajweed Wisdom / Educational Tip Banner */}
      <section className="p-5 sm:p-6 rounded-[24px] bg-[#FAF8F2] dark:bg-[#25211B] border border-[#DDD1B4] dark:border-[#3B342B] shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#85622C] text-[#DFCA8E] flex items-center justify-center flex-shrink-0 shadow-xs">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-sm sm:text-base text-[#2A241A] dark:text-[#F4EEDF]">
              مكتبة التجويد المصورة والمسموعة
            </h4>
            <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed mt-0.5">
              تصفح شروح أحكام النون الساكنة والميم والمدود والقلقلة مع أمثلة صوتية مسجلة بصوت الشيخ الحصري.
            </p>
          </div>
        </div>

        <button
          onClick={() => onNavigate('tajweed')}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-bold bg-[#85622C] text-white hover:bg-[#6F4F1E] transition-colors flex-shrink-0 shadow-xs"
        >
          فتح دليل أحكام التجويد
          <ArrowLeft className="w-3.5 h-3.5" />
        </button>
      </section>
    </div>
  );
};
