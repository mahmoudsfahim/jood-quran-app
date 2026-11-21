import React, { useState } from 'react';
import { UserProgressData } from '../types';
import { storageService } from '../services/storageService';
import { SURAHS_LIST } from '../data/surahsData';
import {
  TrendingUp,
  Clock,
  BookOpen,
  Award,
  Bookmark,
  Trash2,
  Download,
  CheckCircle2,
  Sparkles,
  Shield,
  Target
} from 'lucide-react';

interface ProgressViewProps {
  progress: UserProgressData;
  onRefreshProgress: () => void;
  onNavigateToAyah: (surahNumber: number, ayahNumber: number) => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  progress,
  onRefreshProgress,
  onNavigateToAyah
}) => {
  const [dailyMinutes, setDailyMinutes] = useState(progress.goals.dailyPracticeMinutes);
  const [weeklyDays, setWeeklyDays] = useState(progress.goals.weeklyTargetDays);
  const [isSavedGoal, setIsSavedGoal] = useState(false);
  const [showWipeConfirm, setShowWipeConfirm] = useState(false);

  const handleSaveGoals = () => {
    const updated = {
      ...progress,
      goals: {
        ...progress.goals,
        dailyPracticeMinutes: Number(dailyMinutes),
        weeklyTargetDays: Number(weeklyDays)
      }
    };
    storageService.saveProgress(updated);
    onRefreshProgress();
    setIsSavedGoal(true);
    setTimeout(() => setIsSavedGoal(false), 2000);
  };

  const handleExportJson = () => {
    const jsonStr = storageService.exportDataJson();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jood_progress_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleWipeData = () => {
    storageService.wipeAllData();
    onRefreshProgress();
    setShowWipeConfirm(false);
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-fadeIn max-w-4xl mx-auto pb-28">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#2A241A] dark:text-[#F4EEDF] font-quran">
            لوحة متابعة التعلّم والورد القرآني
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            تابع دقائق التدريب، الآيات المراجعة، ومواضع التجويد التي أتقنتها بكل خصوصية
          </p>
        </div>

        <button
          onClick={handleExportJson}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold border border-[#DDD1B4] dark:border-[#3B342B] bg-[#FAF8F2] dark:bg-[#25211B] text-[#2A241A] dark:text-[#F4EEDF] hover:bg-[#F6EED8] transition-colors"
        >
          <Download className="w-3.5 h-3.5 text-[#85622C] dark:text-[#DFCA8E]" />
          تصدير سجل تقدمي (JSON)
        </button>
      </div>

      {/* Main Stats Grid with #FAF8F2 Cards and #DDD1B4 Borders */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 sm:p-5 rounded-[22px] bg-[#FAF8F2] dark:bg-[#25211B] border border-[#DDD1B4] dark:border-[#3B342B] shadow-xs text-center">
          <Clock className="w-6 h-6 text-[#85622C] dark:text-[#DFCA8E] mx-auto mb-2" />
          <span className="block font-mono text-2xl font-bold text-[#2A241A] dark:text-[#F4EEDF]">
            {progress.totalMinutesPracticed}
          </span>
          <span className="text-xs text-gray-500 dark:text-gray-400">دقائق التدريب</span>
        </div>

        <div className="p-4 sm:p-5 rounded-[22px] bg-[#FAF8F2] dark:bg-[#25211B] border border-[#DDD1B4] dark:border-[#3B342B] shadow-xs text-center">
          <BookOpen className="w-6 h-6 text-[#85622C] dark:text-[#DFCA8E] mx-auto mb-2" />
          <span className="block font-mono text-2xl font-bold text-[#2A241A] dark:text-[#F4EEDF]">
            {progress.completedAyahsCount}
          </span>
          <span className="text-xs text-gray-500 dark:text-gray-400">آيات سُمّعت</span>
        </div>

        <div className="p-4 sm:p-5 rounded-[22px] bg-[#FAF8F2] dark:bg-[#25211B] border border-[#DDD1B4] dark:border-[#3B342B] shadow-xs text-center">
          <CheckCircle2 className="w-6 h-6 text-[#85622C] dark:text-[#DFCA8E] mx-auto mb-2" />
          <span className="block font-mono text-2xl font-bold text-[#85622C] dark:text-[#DFCA8E]">
            {progress.masteredSpotsCount}
          </span>
          <span className="text-xs text-gray-500 dark:text-gray-400">مواضع أُتقنت</span>
        </div>

        <div className="p-4 sm:p-5 rounded-[22px] bg-[#FAF8F2] dark:bg-[#25211B] border border-[#DDD1B4] dark:border-[#3B342B] shadow-xs text-center">
          <TrendingUp className="w-6 h-6 text-[#C59B4B] mx-auto mb-2" />
          <span className="block font-mono text-2xl font-bold text-[#2A241A] dark:text-[#F4EEDF]">
            {progress.spotsUnderReviewCount}
          </span>
          <span className="text-xs text-gray-500 dark:text-gray-400">مواضع قيد المراجعة</span>
        </div>
      </div>

      {/* Target Goals Setting inside Warm Container */}
      <div className="p-5 sm:p-6 rounded-[24px] bg-[#FAF8F2] dark:bg-[#25211B] border border-[#DDD1B4] dark:border-[#3B342B] shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <Target className="w-5 h-5 text-[#85622C] dark:text-[#DFCA8E]" />
          <h3 className="font-bold text-base text-[#2A241A] dark:text-[#F4EEDF]">
            الأهداف اليومية والأسبوعية
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#2A241A] dark:text-[#F4EEDF] mb-1.5">
              الهدف اليومي (بالدقائق):
            </label>
            <input
              type="number"
              min="5"
              max="120"
              value={dailyMinutes}
              onChange={(e) => setDailyMinutes(Number(e.target.value))}
              className="w-full py-2 px-3.5 text-xs rounded-full border border-[#DDD1B4] dark:border-[#3B342B] bg-white dark:bg-[#1E1B16] text-[#2A241A] dark:text-[#F4EEDF] focus:outline-none focus:ring-1 focus:ring-[#85622C]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#2A241A] dark:text-[#F4EEDF] mb-1.5">
              أيام التدريب في الأسبوع:
            </label>
            <input
              type="number"
              min="1"
              max="7"
              value={weeklyDays}
              onChange={(e) => setWeeklyDays(Number(e.target.value))}
              className="w-full py-2 px-3.5 text-xs rounded-full border border-[#DDD1B4] dark:border-[#3B342B] bg-white dark:bg-[#1E1B16] text-[#2A241A] dark:text-[#F4EEDF] focus:outline-none focus:ring-1 focus:ring-[#85622C]"
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <button
            onClick={handleSaveGoals}
            className="px-5 py-2.5 rounded-full text-xs font-bold bg-[#85622C] text-white hover:bg-[#6F4F1E] active:scale-95 transition-all shadow-xs"
          >
            {isSavedGoal ? 'تم حفظ الهدف بنجاح!' : 'حفظ التعديلات'}
          </button>
          <span className="text-[11px] text-gray-500 dark:text-gray-400">
            «أحب الأعمال إلى الله أدومها وإن قل»
          </span>
        </div>
      </div>

      {/* Quiet Motivational Milestones (أوسمة هادئة دون منافسة أو صخب) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base text-[#2A241A] dark:text-[#F4EEDF] flex items-center gap-2">
            <Award className="w-5 h-5 text-[#85622C] dark:text-[#DFCA8E]" />
            أوسمة الإتقان والمثابرة (تحفيز هادئ بقدسية القرآن)
          </h3>
          <span className="text-xs text-gray-400">
            دون منافسة أو لوحات صدارة
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {progress.badges.map((b) => (
            <div
              key={b.id}
              className={`p-4 rounded-[20px] border transition-all ${
                b.isEarned
                  ? 'bg-[#F6EED8]/70 dark:bg-[#342D24]/40 border-[#85622C]/50 shadow-xs'
                  : 'bg-[#FAF8F2] dark:bg-[#1E1B16] border-[#DDD1B4] dark:border-[#3B342B] opacity-60'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`w-9 h-9 rounded-2xl flex items-center justify-center flex-shrink-0 ${
                  b.isEarned
                    ? 'bg-[#85622C] text-white shadow-xs'
                    : 'bg-gray-200 dark:bg-gray-800 text-gray-400'
                }`}>
                  <Sparkles className="w-4 h-4 text-[#DFCA8E]" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-[#2A241A] dark:text-[#F4EEDF] flex items-center gap-1.5">
                    {b.title}
                    {b.isEarned && (
                      <span className="text-[10px] text-[#6F4F1E] dark:text-[#DFCA8E] font-medium">
                        (مكتمل)
                      </span>
                    )}
                  </h4>
                  <p className="text-[11px] text-gray-600 dark:text-gray-300 mt-1 leading-normal">
                    {b.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bookmarks Section */}
      <div className="space-y-3">
        <h3 className="font-bold text-base text-[#2A241A] dark:text-[#F4EEDF] flex items-center gap-2">
          <Bookmark className="w-5 h-5 text-[#85622C] dark:text-[#DFCA8E]" />
          المفضلة والآيات المحفوظة ({progress.savedBookmarks.length})
        </h3>

        {progress.savedBookmarks.length === 0 ? (
          <div className="p-6 rounded-[22px] bg-[#FAF8F2] dark:bg-[#25211B] border border-[#DDD1B4] dark:border-[#3B342B] text-center text-xs text-gray-500">
            لم تقم بإضافة آيات إلى المفضلة بعد. يمكنك النقر على أيقونة الإشارة المرجعية بجانب أي آية في المصحف.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {progress.savedBookmarks.map((bm, idx) => {
              const surah = SURAHS_LIST.find(s => s.number === bm.surahNumber) || SURAHS_LIST[0];
              return (
                <div
                  key={idx}
                  onClick={() => onNavigateToAyah(bm.surahNumber, bm.ayahNumber)}
                  className="p-4 rounded-[20px] bg-[#FAF8F2] dark:bg-[#25211B] border border-[#DDD1B4] dark:border-[#3B342B] hover:border-[#85622C] cursor-pointer shadow-xs transition-all flex items-center justify-between"
                >
                  <div className="flex items-center gap-2.5">
                    <Bookmark className="w-4 h-4 text-[#85622C] dark:text-[#DFCA8E] flex-shrink-0" />
                    <div>
                      <span className="font-bold text-xs text-[#2A241A] dark:text-[#F4EEDF]">
                        سورة {surah.name} - الآية {bm.ayahNumber}
                      </span>
                      <span className="block text-[10px] text-gray-400">
                        الجزء {surah.juzNumber} • ص {surah.pageNumber}
                      </span>
                    </div>
                  </div>

                  <span className="text-xs font-bold text-[#85622C] dark:text-[#DFCA8E] hover:underline">
                    فتح الآية ←
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Privacy and Data Management */}
      <div className="p-5 rounded-[22px] bg-[#FAF8F2] dark:bg-[#25211B] border border-[#DDD1B4] dark:border-[#3B342B] space-y-3 shadow-xs">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-[#85622C] dark:text-[#DFCA8E]" />
          <h3 className="font-bold text-sm text-[#2A241A] dark:text-[#F4EEDF]">
            الخصوصية والتحكم في البيانات
          </h3>
        </div>
        <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
          جميع تسجيلاتك الصوتية ونتائج التقييم مخزنة محليًا داخل متصفحك فقط، ولا يتم إرسال أي تسجيلات لخوادم خارجية. يمكنك مسح كافة بياناتك وسجل تلاواتك بنقرة واحدة في أي وقت.
        </p>

        {showWipeConfirm ? (
          <div className="p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200 text-xs flex flex-wrap items-center justify-between gap-2">
            <span className="text-red-700 dark:text-red-300 font-medium">
              هل أنت متأكد من رغبتك في حذف كافة السجلات والتقدم والمفضلة؟
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={handleWipeData}
                className="px-4 py-1.5 rounded-full bg-red-600 text-white font-bold hover:bg-red-700"
              >
                تأكيد الحذف النهائي
              </button>
              <button
                onClick={() => setShowWipeConfirm(false)}
                className="px-3.5 py-1.5 rounded-full bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300"
              >
                إلغاء
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowWipeConfirm(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/40 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            حذف كافة بياناتي وتسجيلاتي محليًا
          </button>
        )}
      </div>
    </div>
  );
};
