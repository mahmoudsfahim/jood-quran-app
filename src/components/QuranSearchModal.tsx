import React, { useState, useEffect, useRef } from 'react';
import { Search, X, BookOpen, ChevronLeft, Volume2, Sparkles, Hash } from 'lucide-react';
import { quranApi, QuranSearchResult, normalizeArabicSearch } from '../services/quranApi';
import { SURAHS_LIST } from '../data/surahsData';
import { audioPlayerService } from '../services/audioService';

interface QuranSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectResult: (result: QuranSearchResult) => void;
  onJumpToPage: (pageNumber: number) => void;
}

const QUICK_SUGGESTIONS = [
  { label: 'آية الكرسي', query: 'الله لا اله الا هو الحي القيوم' },
  { label: 'سورة الفاتحة', query: 'الحمد لله رب العالمين' },
  { label: 'سورة يس', query: 'يس والقران الحكيم' },
  { label: 'سورة الكهف', query: 'الحمد لله الذي انزل على عبده الكتاب' },
  { label: 'سورة الملك', query: 'تبارك الذي بيده الملك' },
  { label: 'آمن الرسول', query: 'امن الرسول بما انزل اليه' },
  { label: 'سورة الإخلاص', query: 'قل هو الله احد' },
];

export const QuranSearchModal: React.FC<QuranSearchModalProps> = ({
  isOpen,
  onClose,
  onSelectResult,
  onJumpToPage,
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<QuranSearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [playingKey, setPlayingKey] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto focus input on modal open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      setQuery('');
      setResults([]);
    }
  }, [isOpen]);

  // Debounced search
  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed || trimmed.length < 2) {
      setResults([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await quranApi.searchQuran(trimmed);
        setResults(res);
      } catch (e) {
        console.warn('Search error', e);
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  if (!isOpen) return null;

  // Check if query is a page number (e.g. "45" or "صفحة 45")
  const pageMatch = query.match(/(?:صفحة|ص)?\s*(\d+)/);
  const parsedPage = pageMatch ? parseInt(pageMatch[1], 10) : null;
  const isValidPageNumber = parsedPage !== null && parsedPage >= 1 && parsedPage <= 604;

  // Check if query matches any Surah name
  const normQ = normalizeArabicSearch(query);
  const matchedSurahs = query.trim().length >= 2 ? SURAHS_LIST.filter(s => {
    const normName = normalizeArabicSearch(s.name);
    return normName.includes(normQ) || s.number.toString() === query.trim();
  }).slice(0, 3) : [];

  const handlePlayAyah = (e: React.MouseEvent, surahNumber: number, ayahNumber: number) => {
    e.stopPropagation();
    const key = `${surahNumber}:${ayahNumber}`;
    if (playingKey === key) {
      audioPlayerService.togglePlay();
      setPlayingKey(null);
    } else {
      audioPlayerService.playSingleAyah(surahNumber, ayahNumber);
      setPlayingKey(key);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center p-3 sm:p-5 pt-8 sm:pt-14 overflow-y-auto animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#FAF8F2] dark:bg-[#1E1912] border-2 border-[#C59B4B] rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header & Search Input */}
        <div className="p-3.5 sm:p-4.5 bg-[var(--theme-header-bg,#0D3B2E)] text-white border-b border-[var(--theme-header-border,#08281F)]">
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center text-[var(--theme-accent-light,#DFCA8E)]">
                <Search className="w-4 h-4" />
              </div>
              <h2 className="text-base sm:text-lg font-bold font-sans">
                البحث في القرآن الكريم
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-white/15 text-white/80 hover:text-white transition-colors cursor-pointer"
              title="إغلاق"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Search Input Bar */}
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-gray-400 absolute right-3.5 pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث بكلمة، آية، اسم سورة، أو رقم صفحة..."
              className="w-full pr-10 pl-10 py-2.5 rounded-2xl bg-white dark:bg-[#25211B] text-gray-900 dark:text-gray-100 placeholder-gray-400 text-sm font-medium border border-[#DDD1B4] dark:border-[#3B342B] focus:outline-none focus:ring-2 focus:ring-[#C59B4B]"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute left-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                title="مسح"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Modal Body / Results List */}
        <div className="p-3.5 sm:p-5 overflow-y-auto flex-1 space-y-3.5">
          {/* Direct Page Jump Suggestion */}
          {isValidPageNumber && (
            <div
              onClick={() => {
                onJumpToPage(parsedPage);
                onClose();
              }}
              className="p-3 rounded-2xl bg-[#E8DAB2]/60 dark:bg-[#322A1E] border border-[#C59B4B] flex items-center justify-between cursor-pointer hover:bg-[#E8DAB2] transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#85622C] text-white flex items-center justify-center font-bold text-xs">
                  <Hash className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-bold text-[#2A241A] dark:text-[#F4EEDF]">
                    الانتقال المباشر إلى الصفحة {parsedPage}
                  </div>
                  <div className="text-[11px] text-gray-500 dark:text-gray-400">
                    من مصحف التجويد الملون (1 - 604)
                  </div>
                </div>
              </div>
              <ChevronLeft className="w-4 h-4 text-[#85622C] dark:text-[#DFCA8E]" />
            </div>
          )}

          {/* Direct Surah Matches */}
          {matchedSurahs.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold text-gray-500 dark:text-gray-400 px-1">
                سور مطابقة:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {matchedSurahs.map((s) => (
                  <div
                    key={s.number}
                    onClick={() => {
                      onJumpToPage(s.pageNumber);
                      onClose();
                    }}
                    className="p-2.5 rounded-xl bg-white dark:bg-[#25211B] border border-[#DDD1B4] dark:border-[#3B342B] hover:border-[#C59B4B] flex items-center justify-between cursor-pointer transition-all shadow-2xs hover:shadow-xs"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-[#FAF6EE] dark:bg-[#1E1B16] border border-[#DDD1B4] dark:border-[#3B342B] flex items-center justify-center text-xs font-bold text-[#85622C] dark:text-[#DFCA8E]">
                        {s.number}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-[#2A241A] dark:text-[#F4EEDF]">
                          سورة {s.name}
                        </div>
                        <div className="text-[10px] text-gray-500 dark:text-gray-400 font-mono">
                          ص {s.pageNumber} • {s.numberOfAyahs} آيات
                        </div>
                      </div>
                    </div>
                    <BookOpen className="w-3.5 h-3.5 text-[#85622C] dark:text-[#DFCA8E]" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick Suggestions when Query is Empty */}
          {!query && (
            <div className="space-y-3 py-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-gray-600 dark:text-gray-300">
                <Sparkles className="w-3.5 h-3.5 text-[#C59B4B]" />
                <span>عمليات بحث شائعة ومقترحة:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {QUICK_SUGGESTIONS.map((s, idx) => (
                  <button
                    key={idx}
                    onClick={() => setQuery(s.query)}
                    className="px-3 py-1.5 rounded-full bg-white dark:bg-[#25211B] hover:bg-[#E8DAB2]/60 dark:hover:bg-[#342D24] border border-[#DDD1B4] dark:border-[#3B342B] text-xs font-medium text-[#2A241A] dark:text-[#F4EEDF] transition-all cursor-pointer shadow-2xs hover:scale-102"
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Loading Indicator */}
          {isLoading && (
            <div className="py-12 text-center space-y-2">
              <div className="w-7 h-7 border-2 border-[#85622C] border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs text-gray-500 font-mono">
                جاري البحث في آيات وسور القرآن الكريم...
              </p>
            </div>
          )}

          {/* No Results Message */}
          {!isLoading && query.trim().length >= 2 && results.length === 0 && matchedSurahs.length === 0 && !isValidPageNumber && (
            <div className="py-12 text-center space-y-2 bg-white/50 dark:bg-white/5 rounded-2xl border border-dashed border-[#DDD1B4] dark:border-[#3B342B]">
              <Search className="w-8 h-8 text-gray-400 mx-auto stroke-1" />
              <p className="text-xs font-bold text-gray-700 dark:text-gray-300">
                لم يتم العثور على آيات تطابق "{query}"
              </p>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                جرّب البحث بكلمة أخرى، أو التأكد من الرسم الإملائي، أو إدخال رقم الآية أو السورة.
              </p>
            </div>
          )}

          {/* Ayah Results List */}
          {!isLoading && results.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-gray-500 dark:text-gray-400 px-1">
                <span>نتائج الآيات الكريمة ({results.length}):</span>
                <span>اضغط للانتقال لموضع الآية</span>
              </div>

              <div className="space-y-2">
                {results.map((r, idx) => (
                  <div
                    key={`${r.surahNumber}-${r.ayahNumber}-${idx}`}
                    onClick={() => onSelectResult(r)}
                    className="p-3 sm:p-3.5 rounded-2xl bg-white dark:bg-[#25211B] border border-[#DDD1B4] dark:border-[#3B342B] hover:border-[#C59B4B] transition-all cursor-pointer shadow-2xs hover:shadow-xs group"
                  >
                    {/* Surah & Ayah Badge Header */}
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-2 py-0.5 rounded-md bg-[#FAF6EE] dark:bg-[#1E1B16] border border-[#DDD1B4] dark:border-[#3B342B] text-[10px] font-bold text-[#85622C] dark:text-[#DFCA8E]">
                          سورة {r.surahName}
                        </span>
                        <span className="px-1.5 py-0.5 rounded-md bg-gray-100 dark:bg-white/5 text-[10px] font-mono text-gray-600 dark:text-gray-400">
                          الآية {r.ayahNumber}
                        </span>
                        {r.pageNumber && (
                          <span className="px-1.5 py-0.5 rounded-md bg-[#E8DAB2]/40 dark:bg-[#342D24] text-[10px] font-mono text-[#6F4F1E] dark:text-[#DFCA8E]">
                            ص {r.pageNumber}
                          </span>
                        )}
                      </div>

                      <button
                        onClick={(e) => handlePlayAyah(e, r.surahNumber, r.ayahNumber)}
                        className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-white/10 text-[#85622C] dark:text-[#DFCA8E] transition-colors"
                        title="استماع للآية"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Ayah Text in Uthmanic Font */}
                    <div className="font-quran-kfgqpc text-sm sm:text-base leading-relaxed text-[#2A241A] dark:text-[#F4EEDF] group-hover:text-[#85622C] dark:group-hover:text-[#DFCA8E] transition-colors line-clamp-3">
                      ﴿ {r.textUthmani} ﴾
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-3 bg-[#FAF6EE] dark:bg-[#1A1612] border-t border-[#DDD1B4] dark:border-[#3B342B] flex items-center justify-between text-[11px] text-gray-500 dark:text-gray-400">
          <span>البحث القرآني الفوري • منصة جود</span>
          <button
            onClick={onClose}
            className="px-3 py-1 rounded-xl bg-white dark:bg-[#25211B] border border-[#DDD1B4] dark:border-[#3B342B] hover:bg-gray-100 dark:hover:bg-[#2A251E] font-medium"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
