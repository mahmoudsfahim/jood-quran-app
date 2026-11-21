import React, { useState } from 'react';
import { SURAHS_LIST } from '../data/surahsData';
import { IslamicStarBadge } from '../components/IslamicStarBadge';
import { Search, BookOpen, Mic, Filter, ArrowRight } from 'lucide-react';

interface SurahListViewProps {
  onSelectSurahForReading: (surahNumber: number) => void;
  onSelectSurahForPractice: (surahNumber: number, ayahNumber: number) => void;
}

export const SurahListView: React.FC<SurahListViewProps> = ({
  onSelectSurahForReading,
  onSelectSurahForPractice
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'مكية' | 'مدنية'>('all');

  const filteredSurahs = SURAHS_LIST.filter((surah) => {
    const matchesSearch =
      surah.name.includes(searchQuery.trim()) ||
      surah.englishName.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
      surah.transliteration.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
      surah.number.toString() === searchQuery.trim();

    const matchesFilter =
      filterType === 'all' || surah.revelationType === filterType;

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-5 animate-fadeIn max-w-5xl mx-auto pb-24">
      {/* Search Bar & Warm-tan Header (#E8DAB2) */}
      <div className="p-4 sm:p-6 rounded-[24px] bg-[#E8DAB2] dark:bg-[#25211B] border border-[#DDD1B4] dark:border-[#3B342B] shadow-xs space-y-4">
        <div>
          <h2 className="text-2xl font-bold font-quran text-[#2A241A] dark:text-[#F4EEDF]">
            فهرس سور القرآن الكريم (114 سورة)
          </h2>
          <p className="text-xs text-[#6F4F1E] dark:text-[#DFCA8E] mt-0.5">
            اختر سورة للمصحف المرتل أو ابدأ جلسة تسميع وتقييم تجويد عن ظهر قلب
          </p>
        </div>

        {/* Search Input and Filter Pills */}
        <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="ابحث باسم السورة أو رقمها (مثال: الفاتحة، 112، الكهف)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pr-10 pl-4 py-2.5 rounded-full bg-white dark:bg-[#1E1B16] border border-[#DDD1B4] dark:border-[#3B342B] text-xs text-[#2A241A] dark:text-[#F4EEDF] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#85622C]"
            />
          </div>

          <div className="flex items-center self-center p-1 rounded-full bg-white/70 dark:bg-[#1E1B16] border border-[#DDD1B4] dark:border-[#3B342B] text-xs">
            <button
              onClick={() => setFilterType('all')}
              className={`px-3.5 py-1 rounded-full font-bold transition-all ${
                filterType === 'all'
                  ? 'bg-[#85622C] text-white shadow-xs'
                  : 'text-[#2A241A] dark:text-[#F4EEDF]'
              }`}
            >
              الكل (114)
            </button>
            <button
              onClick={() => setFilterType('مكية')}
              className={`px-3 py-1 rounded-full font-bold transition-all ${
                filterType === 'مكية'
                  ? 'bg-[#85622C] text-white shadow-xs'
                  : 'text-[#2A241A] dark:text-[#F4EEDF]'
              }`}
            >
              مكية
            </button>
            <button
              onClick={() => setFilterType('مدنية')}
              className={`px-3 py-1 rounded-full font-bold transition-all ${
                filterType === 'مدنية'
                  ? 'bg-[#85622C] text-white shadow-xs'
                  : 'text-[#2A241A] dark:text-[#F4EEDF]'
              }`}
            >
              مدنية
            </button>
          </div>
        </div>
      </div>

      {/* Surahs List Cards with Geometric 8-pointed Star Badges */}
      {filteredSurahs.length === 0 ? (
        <div className="p-12 text-center rounded-[24px] bg-[#FAF8F2] dark:bg-[#25211B] border border-dashed border-[#DDD1B4] dark:border-[#3B342B]">
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            لم نجد سورة تطابق بحثك «{searchQuery}». جرّب كتابة الاسم بشكل مختلف.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredSurahs.map((surah) => (
            <div
              key={surah.number}
              className="p-4 rounded-[22px] bg-[#FAF8F2] dark:bg-[#25211B] border border-[#DDD1B4] dark:border-[#3B342B] hover:border-[#85622C] hover:bg-[#F6EED8]/40 dark:hover:bg-[#2C261F] transition-all flex flex-col justify-between shadow-soft"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  {/* Geometric 8-pointed star badge for numbering */}
                  <IslamicStarBadge number={surah.number} size="md" />

                  <div>
                    <h3 className="font-quran text-2xl font-bold text-[#2A241A] dark:text-[#F4EEDF] leading-none">
                      سُورَةُ {surah.name}
                    </h3>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400 font-sans mt-0.5">
                      {surah.transliteration} • {surah.englishName}
                    </p>
                  </div>
                </div>

                <span
                  className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold ${
                    surah.revelationType === 'مكية'
                      ? 'bg-[#E8DAB2] text-[#2A241A]'
                      : 'bg-[#F6EED8] text-[#6F4F1E]'
                  }`}
                >
                  {surah.revelationType}
                </span>
              </div>

              <div className="mt-3 pt-3 border-t border-[#DDD1B4]/60 dark:border-[#3B342B] text-[11px] text-gray-500 dark:text-gray-400 flex items-center justify-between">
                <span>{surah.numberOfAyahs} آيات • الجزء {surah.juzNumber}</span>
                <span>ص {surah.pageNumber}</span>
              </div>

              {/* Action buttons */}
              <div className="mt-3 pt-2 grid grid-cols-2 gap-2">
                <button
                  onClick={() => onSelectSurahForReading(surah.number)}
                  className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-full text-xs font-semibold text-[#2A241A] dark:text-[#F4EEDF] bg-[#F6F0DF] dark:bg-[#1E1B16] border border-[#DDD1B4] dark:border-[#3B342B] hover:bg-white transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#85622C]" />
                  المصحف
                </button>
                <button
                  onClick={() => onSelectSurahForPractice(surah.number, 1)}
                  className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-full text-xs font-semibold bg-[#85622C] text-white hover:bg-[#6F4F1E] active:scale-95 transition-all shadow-xs"
                >
                  <Mic className="w-3.5 h-3.5 text-[#DFCA8E]" />
                  تسميع غيبي
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
