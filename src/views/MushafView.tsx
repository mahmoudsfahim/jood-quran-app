import React, { useState, useEffect, useRef } from 'react';
import { FontSizeLevel, QuranFontFamily } from '../types';
import { quranApi, TajweedPageData, TajweedPageAyah } from '../services/quranApi';
import { audioPlayerService, AudioPlaybackState } from '../services/audioService';
import { storageService } from '../services/storageService';
import { SURAHS_LIST, JUZ_LIST } from '../data/surahsData';
import { TRUSTED_RECITERS } from '../data/recitersData';
import { TajweedVerseRenderer } from '../services/tajweedParser';
import { TajweedLegendModal } from '../components/TajweedLegendModal';
import { AyahCopyModal, AyahCopyTarget } from '../components/AyahCopyModal';
import { TafseerModal, TafseerTarget } from '../components/TafseerModal';
import { QuranSearchModal } from '../components/QuranSearchModal';
import { QuranSearchResult } from '../services/quranApi';
import { IslamicStarBadge } from '../components/IslamicStarBadge';
import {
  Play,
  PlayCircle,
  Pause,
  Repeat,
  Bookmark,
  BookmarkCheck,
  Mic,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Search,
  BookOpen,
  Sparkles,
  Palette,
  Volume2,
  Gauge,
  X,
  Compass,
  ArrowRight,
  ArrowLeft,
  Type,
  Keyboard,
  Check,
  UserCheck,
  Copy,
  Share2,
  Eye,
  EyeOff
} from 'lucide-react';

interface MushafViewProps {
  initialSurahNumber?: number;
  fontSize: FontSizeLevel;
  onPracticeAyah: (surahNumber: number, ayahNumber: number) => void;
}

interface SelectedAyahTarget {
  surahNumber: number;
  ayahNumber: number;
  surahName: string;
  textUthmani: string;
  textTajweed: string;
}

export const MushafView: React.FC<MushafViewProps> = ({
  initialSurahNumber = 1,
  fontSize,
  onPracticeAyah
}) => {
  const initialPage = quranApi.getSurahFirstPage(initialSurahNumber);
  const [currentPageNumber, setCurrentPageNumber] = useState<number>(initialPage);
  const [pageData, setPageData] = useState<TajweedPageData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isTajweedColorEnabled, setIsTajweedColorEnabled] = useState<boolean>(true);
  const [isLegendOpen, setIsLegendOpen] = useState<boolean>(false);
  const [selectedAyah, setSelectedAyah] = useState<SelectedAyahTarget | null>(null);
  const [copyTarget, setCopyTarget] = useState<AyahCopyTarget | null>(null);
  const [tafseerTarget, setTafseerTarget] = useState<TafseerTarget | null>(null);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState<boolean>(false);
  const [maskingMode, setMaskingMode] = useState<'none' | 'first_word' | 'all'>('none');
  const [revealedWordsMap, setRevealedWordsMap] = useState<Record<string, Set<number>>>({});
  const [playerState, setPlayerState] = useState<AudioPlaybackState>(audioPlayerService.getState());
  const [bookmarkedMap, setBookmarkedMap] = useState<Record<string, boolean>>({});

  // Quran Font Family State
  const initialSettings = storageService.getSettings();
  const [quranFont, setQuranFont] = useState<QuranFontFamily>(initialSettings.quranFont || 'kfgqpc');

  // Dropdown states for Surah, Juz, and Reciter selection
  const [isSurahDropdownOpen, setIsSurahDropdownOpen] = useState<boolean>(false);
  const [isJuzDropdownOpen, setIsJuzDropdownOpen] = useState<boolean>(false);
  const [isReciterDropdownOpen, setIsReciterDropdownOpen] = useState<boolean>(false);
  const [surahFilterQuery, setSurahFilterQuery] = useState<string>('');
  const [reciterSearchQuery, setReciterSearchQuery] = useState<string>('');
  const [reciterFilterStyle, setReciterFilterStyle] = useState<string>('all');

  const surahDropdownRef = useRef<HTMLDivElement>(null);
  const juzDropdownRef = useRef<HTMLDivElement>(null);
  const reciterDropdownRef = useRef<HTMLDivElement>(null);

  // Click outside and escape key listener for dropdowns
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (surahDropdownRef.current && !surahDropdownRef.current.contains(e.target as Node)) {
        setIsSurahDropdownOpen(false);
      }
      if (juzDropdownRef.current && !juzDropdownRef.current.contains(e.target as Node)) {
        setIsJuzDropdownOpen(false);
      }
      if (reciterDropdownRef.current && !reciterDropdownRef.current.contains(e.target as Node)) {
        setIsReciterDropdownOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsSurahDropdownOpen(false);
        setIsJuzDropdownOpen(false);
        setIsReciterDropdownOpen(false);
        setIsSearchModalOpen(false);
      }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        setIsSearchModalOpen(prev => !prev);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleFontChange = (font: QuranFontFamily) => {
    setQuranFont(font);
    storageService.saveSettings({ ...storageService.getSettings(), quranFont: font });
  };

  const handleToggleRevealWord = (ayahKey: string, wordIndex: number) => {
    setRevealedWordsMap(prev => {
      const existing = new Set(prev[ayahKey] || []);
      if (existing.has(wordIndex)) {
        existing.delete(wordIndex);
      } else {
        existing.add(wordIndex);
      }
      return { ...prev, [ayahKey]: existing };
    });
  };

  // Subscribe to audio player events
  useEffect(() => {
    return audioPlayerService.subscribe((s) => {
      setPlayerState(s);
    });
  }, []);

  // Keyboard Arrow Navigation for flipping pages
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input or select
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA' ||
        document.activeElement?.tagName === 'SELECT'
      ) {
        return;
      }

      // In Arabic RTL:
      // ArrowLeft points forward (to the next page in text sequence)
      // ArrowRight points backward (to previous page)
      if (e.key === 'ArrowLeft' || e.key === 'PageDown') {
        e.preventDefault();
        setCurrentPageNumber(prev => (prev < 604 ? prev + 1 : prev));
      } else if (e.key === 'ArrowRight' || e.key === 'PageUp') {
        e.preventDefault();
        setCurrentPageNumber(prev => (prev > 1 ? prev - 1 : prev));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Load page data whenever currentPageNumber changes
  useEffect(() => {
    loadPage(currentPageNumber);
    setSelectedAyah(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentPageNumber]);

  // Auto-flip Mushaf page when audio recitation crosses into another page
  useEffect(() => {
    if (!playerState.isPlaying || !pageData || pageData.ayahs.length === 0) return;

    const isOnCurrentPage = pageData.ayahs.some(
      a => a.surahNumber === playerState.surahNumber && a.numberInSurah === playerState.ayahNumber
    );

    if (!isOnCurrentPage) {
      // Recitation has crossed page boundaries!
      const lastAyah = pageData.ayahs[pageData.ayahs.length - 1];
      const isPastCurrentPage =
        playerState.surahNumber > lastAyah.surahNumber ||
        (playerState.surahNumber === lastAyah.surahNumber && playerState.ayahNumber > lastAyah.numberInSurah);

      if (isPastCurrentPage && currentPageNumber < 604) {
        // Natural forward page progression
        setCurrentPageNumber(prev => Math.min(604, prev + 1));
      } else {
        // Look up target page for the active verse
        quranApi.getPageForAyah(playerState.surahNumber, playerState.ayahNumber).then(targetPage => {
          if (targetPage && targetPage !== currentPageNumber) {
            setCurrentPageNumber(targetPage);
          }
        });
      }
    } else {
      // If on current page, gently ensure the playing ayah is visible in viewport
      const el = document.getElementById(`ayah-${playerState.surahNumber}-${playerState.ayahNumber}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  }, [playerState.isPlaying, playerState.surahNumber, playerState.ayahNumber, pageData, currentPageNumber]);

  const loadPage = async (page: number) => {
    setIsLoading(true);
    try {
      const data = await quranApi.getPageData(page);
      setPageData(data);

      // Refresh bookmarks status for ayahs on this page
      const bMap: Record<string, boolean> = {};
      data.ayahs.forEach(a => {
        const key = `${a.surahNumber}-${a.numberInSurah}`;
        bMap[key] = storageService.isBookmarked(a.surahNumber, a.numberInSurah);
      });
      setBookmarkedMap(bMap);
    } catch (e) {
      console.error('Failed to load page data', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrevPage = () => {
    if (currentPageNumber > 1) {
      setCurrentPageNumber(prev => prev - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPageNumber < 604) {
      setCurrentPageNumber(prev => prev + 1);
    }
  };

  const handleSelectSurahJump = (surahNumber: number) => {
    const page = quranApi.getSurahFirstPage(surahNumber);
    setCurrentPageNumber(page);
  };

  const handlePlayAyah = (surahNumber: number, ayahNumber: number) => {
    const isPlayingThis =
      playerState.isPlaying &&
      !playerState.playSurahMode &&
      playerState.surahNumber === surahNumber &&
      playerState.ayahNumber === ayahNumber;

    if (isPlayingThis) {
      audioPlayerService.pause();
    } else {
      const targetAyah = pageData?.ayahs.find(a => a.surahNumber === surahNumber && a.numberInSurah === ayahNumber);
      const totalWords = targetAyah ? targetAyah.textUthmani.trim().split(/\s+/).length : 0;
      audioPlayerService.playSingleAyah(surahNumber, ayahNumber, totalWords);
    }
  };

  const handlePlayFullSurah = (surahNumber: number, startAyah: number = 1) => {
    const isPlayingSurah =
      playerState.isPlaying &&
      playerState.playSurahMode &&
      playerState.surahNumber === surahNumber;

    if (isPlayingSurah) {
      audioPlayerService.pause();
    } else {
      const meta = SURAHS_LIST.find(s => s.number === surahNumber);
      const total = meta?.numberOfAyahs || 7;
      audioPlayerService.playFullSurah(surahNumber, startAyah, total);
    }
  };

  const handleSelectReciter = (reciterId: string) => {
    audioPlayerService.setReciter(reciterId);
    storageService.saveSettings({ ...storageService.getSettings(), selectedReciterId: reciterId });
  };

  const handleRepeatAyah = (surahNumber: number, ayahNumber: number) => {
    audioPlayerService.setRepeatMode('three_times');
    audioPlayerService.loadAyah(surahNumber, ayahNumber, undefined, true);
  };

  const handleToggleBookmark = (surahNumber: number, ayahNumber: number) => {
    const res = storageService.toggleBookmark(surahNumber, ayahNumber);
    const key = `${surahNumber}-${ayahNumber}`;
    setBookmarkedMap(prev => ({ ...prev, [key]: res }));
  };

  // Font size classes for continuous Quran text - Responsive mobile-first scaling
  const fontClass = {
    normal: 'text-xl sm:text-2xl md:text-3xl leading-[2.7rem] sm:leading-[3.4rem] md:leading-[4.2rem]',
    large: 'text-2xl sm:text-3xl md:text-4xl leading-[3.1rem] sm:leading-[3.9rem] md:leading-[4.7rem]',
    xlarge: 'text-3xl sm:text-4xl md:text-5xl leading-[3.7rem] sm:leading-[4.5rem] md:leading-[5.3rem]'
  }[fontSize];

  const handleSelectSearchResult = async (res: QuranSearchResult) => {
    setIsSearchModalOpen(false);
    let targetPage = res.pageNumber;
    if (!targetPage || targetPage < 1) {
      targetPage = await quranApi.getPageForAyah(res.surahNumber, res.ayahNumber);
    }
    setCurrentPageNumber(targetPage);
    setSelectedAyah({
      surahNumber: res.surahNumber,
      ayahNumber: res.ayahNumber,
      surahName: res.surahName,
      textUthmani: res.textUthmani,
      textTajweed: res.textUthmani
    });
    setTimeout(() => {
      const el = document.getElementById(`ayah-${res.surahNumber}-${res.ayahNumber}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 350);
  };

  // Quran font family classes
  const quranFontFamilyClass = {
    kfgqpc: 'font-quran-kfgqpc',
    amiri: 'font-quran-amiri',
    scheherazade: 'font-quran-scheherazade',
    noto: 'font-quran-noto'
  }[quranFont] || 'font-quran-kfgqpc';

  const getFontDisplayName = (f: QuranFontFamily) => {
    switch (f) {
      case 'kfgqpc': return 'مصحف المدينة (مجمع الملك فهد)';
      case 'amiri': return 'المصحف الأميري (بولاق)';
      case 'scheherazade': return 'خط شهرزاد الجديد';
      case 'noto': return 'خط النسخ القرآني';
      default: return 'مصحف المدينة';
    }
  };

  // Helper to group ayahs by Surah on this page
  const groupAyahsBySurah = () => {
    if (!pageData) return [];
    const groups: { surahHeader: any; ayahs: TajweedPageAyah[] }[] = [];
    let currentSurahNum = -1;
    let currentGroup: { surahHeader: any; ayahs: TajweedPageAyah[] } | null = null;

    pageData.ayahs.forEach(ayah => {
      if (ayah.surahNumber !== currentSurahNum) {
        currentSurahNum = ayah.surahNumber;
        const header = pageData.surahs.find(s => s.number === currentSurahNum) || {
          number: ayah.surahNumber,
          name: ayah.surahName,
          englishName: ayah.surahEnglishName,
          numberOfAyahs: ayah.numberOfAyahs,
          revelationType: ayah.revelationType,
          isStartOnPage: ayah.numberInSurah === 1
        };
        currentGroup = {
          surahHeader: header,
          ayahs: []
        };
        groups.push(currentGroup);
      }
      currentGroup?.ayahs.push(ayah);
    });

    return groups;
  };

  const surahGroups = groupAyahsBySurah();
  const primarySurahName = pageData?.surahs[0]?.name || 'المصحف الشريف';
  const juzNumber = pageData?.juzNumber || 1;

  // Normalize Arabic letters and remove harakat for flexible search
  const normalizeArabic = (text: string) => {
    return text
      .replace(/[أإآ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .replace(/[\u064B-\u065F\u0670]/g, '')
      .toLowerCase()
      .trim();
  };

  const filteredSurahs = SURAHS_LIST.filter((s) => {
    const q = normalizeArabic(surahFilterQuery);
    if (!q) return true;
    const nameNorm = normalizeArabic(s.name);
    const numStr = s.number.toString();
    const trans = s.transliteration.toLowerCase();
    return nameNorm.includes(q) || numStr === q || trans.includes(q.toLowerCase());
  });

  const filteredReciters = TRUSTED_RECITERS.filter((r) => {
    const matchesStyle = reciterFilterStyle === 'all' || r.style === reciterFilterStyle;
    const q = normalizeArabic(reciterSearchQuery);
    if (!q) return matchesStyle;
    const nameNorm = normalizeArabic(r.name);
    return matchesStyle && nameNorm.includes(q);
  });

  return (
    <div className="space-y-4 sm:space-y-6 animate-fadeIn max-w-4xl mx-auto pb-32 select-none">
      {/* Top Mushaf Controls Bar (Navigation, Search, Surah/Page Picker, Tajweed Toggle) */}
      <div className="p-2.5 sm:p-4 rounded-2xl sm:rounded-[22px] bg-[#FAF8F2] dark:bg-[#25211B] border border-[#DDD1B4] dark:border-[#3B342B] shadow-xs space-y-2.5">
        {/* Row 1: Page Navigation + Big Quran Search Button */}
        <div className="flex items-center justify-between gap-2">
          {/* Navigation Buttons */}
          <div className="flex items-center gap-1 sm:gap-1.5 flex-shrink-0">
            <button
              onClick={handlePrevPage}
              disabled={currentPageNumber <= 1}
              className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold text-[#2A241A] dark:text-[#F4EEDF] bg-white dark:bg-[#1E1B16] border border-[#DDD1B4] dark:border-[#3B342B] hover:bg-[#F6EED8] dark:hover:bg-[#342D24] disabled:opacity-30 transition-all cursor-pointer shadow-2xs"
              title="الصفحة السابقة"
            >
              <ChevronRight className="w-4 h-4 text-[#85622C] dark:text-[#DFCA8E]" />
              <span className="hidden xs:inline">السابقة</span>
            </button>

            {/* Direct Page Input / Selector */}
            <div className="flex items-center gap-1 bg-white dark:bg-[#1E1B16] px-2.5 py-1 rounded-xl border border-[#DDD1B4] dark:border-[#3B342B] text-xs font-mono font-bold shadow-2xs">
              <span className="text-gray-500 dark:text-gray-400 text-[11px]">ص</span>
              <input
                type="number"
                min={1}
                max={604}
                value={currentPageNumber}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  if (!isNaN(val) && val >= 1 && val <= 604) {
                    setCurrentPageNumber(val);
                  }
                }}
                className="w-10 text-center bg-transparent focus:outline-none text-[#85622C] dark:text-[#DFCA8E] font-bold"
              />
              <span className="text-gray-400 text-[11px]">/ 604</span>
            </div>

            <button
              onClick={handleNextPage}
              disabled={currentPageNumber >= 604}
              className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold text-[#2A241A] dark:text-[#F4EEDF] bg-white dark:bg-[#1E1B16] border border-[#DDD1B4] dark:border-[#3B342B] hover:bg-[#F6EED8] dark:hover:bg-[#342D24] disabled:opacity-30 transition-all cursor-pointer shadow-2xs"
              title="الصفحة التالية"
            >
              <span className="hidden xs:inline">التالية</span>
              <ChevronLeft className="w-4 h-4 text-[#85622C] dark:text-[#DFCA8E]" />
            </button>
          </div>

          {/* Prominent Ayah & Surah Search Trigger */}
          <button
            onClick={() => setIsSearchModalOpen(true)}
            className="flex-1 max-w-[240px] sm:max-w-xs flex items-center justify-between px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#E8DAB2]/70 to-white dark:from-[#2F271D] dark:to-[#1E1B16] border border-[#C59B4B] hover:border-[#85622C] text-[#2A241A] dark:text-[#F4EEDF] shadow-2xs hover:shadow-xs transition-all cursor-pointer"
            title="البحث في آيات وسور وصفحات القرآن الكريم"
          >
            <div className="flex items-center gap-1.5 truncate">
              <Search className="w-3.5 h-3.5 text-[#85622C] dark:text-[#DFCA8E] flex-shrink-0" />
              <span className="text-xs font-bold truncate">بحث في الآيات...</span>
            </div>
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[9px] font-mono bg-white/80 dark:bg-black/30 rounded border border-[#C59B4B]/40 text-[#85622C] dark:text-[#DFCA8E]">
              Ctrl+K
            </kbd>
          </button>
        </div>

        {/* Row 2: Scrollable / Wrapping Tools for Mobile & Desktop */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-0.5 scrollbar-none text-xs">
          {/* Surah Quick Jump Dropdown */}
          <div className="flex items-center gap-1 flex-shrink-0">
            <select
              value={pageData?.surahs[0]?.number || 1}
              onChange={(e) => handleSelectSurahJump(Number(e.target.value))}
              className="text-xs font-bold bg-white dark:bg-[#1E1B16] text-[#2A241A] dark:text-[#F4EEDF] focus:outline-none cursor-pointer py-1.5 px-2.5 rounded-xl border border-[#DDD1B4] dark:border-[#3B342B] shadow-2xs"
            >
              {SURAHS_LIST.map((s) => (
                <option key={s.number} value={s.number} className="bg-[#FAF8F2] dark:bg-[#25211B]">
                  سورة {s.name} (ص {s.pageNumber})
                </option>
              ))}
            </select>
          </div>

          {/* Memorization Masking Mode */}
          <button
            onClick={() => {
              setMaskingMode(prev => {
                if (prev === 'none') return 'first_word';
                if (prev === 'first_word') return 'all';
                return 'none';
              });
              setRevealedWordsMap({});
            }}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex-shrink-0 shadow-2xs ${
              maskingMode !== 'none'
                ? 'bg-[#85622C] text-white ring-1 ring-[#DFCA8E]/60'
                : 'bg-white dark:bg-[#1E1B16] text-gray-700 dark:text-gray-300 border border-[#DDD1B4] dark:border-[#3B342B] hover:bg-[#F6EED8]'
            }`}
            title="انقر لتشغيل وضع اختبار الحفظ البصري بطمس الكلمات"
          >
            {maskingMode === 'none' ? (
              <Eye className="w-3.5 h-3.5" />
            ) : (
              <EyeOff className="w-3.5 h-3.5 text-[#DFCA8E]" />
            )}
            <span>
              {maskingMode === 'none'
                ? 'اختبار الحفظ'
                : maskingMode === 'first_word'
                ? 'إخفاء (أول كلمة)'
                : 'طمس كامل'}
            </span>
          </button>

          {/* Tajweed Color Mode Toggle */}
          <button
            onClick={() => setIsTajweedColorEnabled(!isTajweedColorEnabled)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all flex-shrink-0 shadow-2xs ${
              isTajweedColorEnabled
                ? 'bg-[#85622C] text-white'
                : 'bg-white dark:bg-[#1E1B16] text-gray-600 dark:text-gray-300 border border-[#DDD1B4] dark:border-[#3B342B]'
            }`}
            title="تفعيل أو تعطيل تلوين أحكام التجويد"
          >
            <Palette className="w-3.5 h-3.5" />
            <span>التجويد</span>
          </button>

          {/* Quran Font Selector */}
          <div className="flex items-center gap-1 flex-shrink-0">
            <select
              value={quranFont}
              onChange={(e) => handleFontChange(e.target.value as QuranFontFamily)}
              className="text-xs font-bold bg-white dark:bg-[#1E1B16] text-[#2A241A] dark:text-[#F4EEDF] focus:outline-none cursor-pointer py-1.5 px-2 rounded-xl border border-[#DDD1B4] dark:border-[#3B342B] shadow-2xs"
              title="اختيار خط كتابة المصحف الشريف"
            >
              <option value="kfgqpc">خط المدينة</option>
              <option value="amiri">خط أميري</option>
              <option value="scheherazade">شهرزاد</option>
              <option value="noto">نسخ</option>
            </select>
          </div>

          {/* Tajweed Legend Modal Trigger */}
          <button
            onClick={() => setIsLegendOpen(true)}
            className="p-1.5 rounded-xl bg-white dark:bg-[#1E1B16] border border-[#DDD1B4] dark:border-[#3B342B] text-[#85622C] dark:text-[#DFCA8E] hover:bg-[#F6EED8] transition-colors flex-shrink-0 shadow-2xs"
            title="دليل ألوان أحكام التجويد"
          >
            <Sparkles className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Keyboard Shortcuts & Active Font Banner */}
      <div className="hidden sm:flex items-center justify-between px-3.5 py-1.5 text-[11px] text-gray-500 dark:text-gray-400 bg-[#FAF8F2]/80 dark:bg-[#25211B]/80 rounded-xl border border-[#DDD1B4]/50 dark:border-[#3B342B]/50 select-none">
        <div className="flex items-center gap-1.5">
          <Keyboard className="w-3.5 h-3.5 text-[#85622C] dark:text-[#DFCA8E]" />
          <span>تقليب الصفحات بالأسهم: <strong>(←)</strong> التالية ، <strong>(→)</strong> السابقة • أو اضغط <strong>Ctrl+K</strong> للبحث في الآيات</span>
        </div>
        <div className="font-medium text-[#85622C] dark:text-[#DFCA8E]">
          الخط القرآني: {getFontDisplayName(quranFont)}
        </div>
      </div>

      {/* ========================================================
          AUTHENTIC QURAN PAGE CONTAINER (مصحف المدينة - صفحة متصلة)
          ======================================================== */}
      <div className="relative rounded-[20px] sm:rounded-[28px] bg-[#FAF8F2] dark:bg-[#1C1813] border-2 sm:border-3 border-[#DDD1B4] dark:border-[#3B342B] shadow-md p-2 sm:p-6 md:p-8 transition-colors">
        {/* Inner Golden Margin Frame */}
        <div className="border border-[#DDD1B4]/70 dark:border-[#3B342B]/80 rounded-[14px] sm:rounded-[20px] p-2.5 sm:p-5 md:p-7 relative min-h-[480px] flex flex-col justify-between">
          
          {/* Top Page Header (رأس الصفحة) with Interactive Dropdowns for Surah and Juz */}
          <div className="pb-3 mb-4 border-b border-[#DDD1B4]/60 dark:border-[#3B342B] flex items-center justify-between text-xs sm:text-sm font-semibold text-[#85622C] dark:text-[#DFCA8E] relative z-30">
            {/* Surah Dropdown Trigger & Popover */}
            <div className="relative" ref={surahDropdownRef}>
              <button
                type="button"
                onClick={() => {
                  setIsSurahDropdownOpen(prev => !prev);
                  setIsJuzDropdownOpen(false);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                  isSurahDropdownOpen
                    ? 'bg-[#85622C] text-white shadow-md'
                    : 'bg-[#FAF6EE] dark:bg-[#25211B] hover:bg-[#E8DAB2]/60 dark:hover:bg-[#342C20] text-[#85622C] dark:text-[#DFCA8E] border border-[#DDD1B4] dark:border-[#3B342B]'
                }`}
                title="اضغط لاختيار سورة من فهرس السور الـ 114"
              >
                <span className={`${quranFontFamilyClass} text-base sm:text-lg font-bold`}>
                  سُورَةُ {primarySurahName}
                </span>
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isSurahDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Surah Dropdown Menu */}
              {isSurahDropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-72 sm:w-84 max-w-[calc(100vw-2.5rem)] bg-[#FAF8F2] dark:bg-[#1E1B16] border-2 border-[#C59B4B] rounded-2xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                  {/* Search Bar Header */}
                  <div className="p-2.5 bg-[#F6F0DF] dark:bg-[#25211B] border-b border-[#DDD1B4] dark:border-[#3B342B]">
                    <div className="relative flex items-center">
                      <Search className="w-4 h-4 text-[#85622C] dark:text-[#DFCA8E] absolute right-2.5 pointer-events-none" />
                      <input
                        type="text"
                        value={surahFilterQuery}
                        onChange={(e) => setSurahFilterQuery(e.target.value)}
                        placeholder="ابحث برقم السورة أو اسمها..."
                        autoFocus
                        className="w-full pr-8 pl-8 py-1.5 text-xs rounded-xl bg-white dark:bg-[#15120D] border border-[#DDD1B4] dark:border-[#3B342B] text-[#2A241A] dark:text-[#FAF6EE] placeholder-gray-400 focus:outline-none focus:border-[#85622C]"
                      />
                      {surahFilterQuery && (
                        <button
                          type="button"
                          onClick={() => setSurahFilterQuery('')}
                          className="absolute left-2.5 text-gray-400 hover:text-gray-600 p-0.5 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Surahs Scrollable List */}
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#DDD1B4]/40 dark:divide-[#3B342B]/50">
                    {filteredSurahs.length === 0 ? (
                      <div className="p-4 text-center text-xs text-gray-500 font-sans">
                        لم يتم العثور على سورة مطابقة
                      </div>
                    ) : (
                      filteredSurahs.map((s) => {
                        const isCurrent = s.name === primarySurahName;
                        return (
                          <button
                            key={s.number}
                            type="button"
                            onClick={() => {
                              handleSelectSurahJump(s.number);
                              setIsSurahDropdownOpen(false);
                              setSurahFilterQuery('');
                            }}
                            className={`w-full px-3 py-2 text-right flex items-center justify-between transition-colors hover:bg-[#E8DAB2]/40 dark:hover:bg-[#31291E] cursor-pointer ${
                              isCurrent ? 'bg-[#E8DAB2]/60 dark:bg-[#382E1E] font-bold' : ''
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="w-6 h-6 rounded-lg bg-[#85622C]/15 dark:bg-[#DFCA8E]/15 text-[#85622C] dark:text-[#DFCA8E] text-[11px] font-mono font-bold flex items-center justify-center">
                                {s.number}
                              </span>
                              <div>
                                <div className="text-sm font-bold text-[#2A241A] dark:text-[#FAF6EE] font-quran">
                                  سورة {s.name}
                                </div>
                                <div className="text-[10px] text-gray-500 dark:text-gray-400 font-sans">
                                  {s.revelationType} • {s.numberOfAyahs} آيات
                                </div>
                              </div>
                            </div>
                            <div className="text-[11px] font-mono text-[#85622C] dark:text-[#DFCA8E] bg-[#E8DAB2]/30 dark:bg-[#25211B] px-2 py-0.5 rounded-md">
                              ص {s.pageNumber}
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Juz Dropdown Trigger & Popover */}
            <div className="relative" ref={juzDropdownRef}>
              <button
                type="button"
                onClick={() => {
                  setIsJuzDropdownOpen(prev => !prev);
                  setIsSurahDropdownOpen(false);
                }}
                className={`text-[11px] font-mono px-3 py-1.5 rounded-full transition-all cursor-pointer flex items-center gap-1.5 font-bold ${
                  isJuzDropdownOpen
                    ? 'bg-[#85622C] text-white shadow-md'
                    : 'bg-[#E8DAB2]/40 hover:bg-[#E8DAB2]/70 dark:bg-[#2C2419] dark:hover:bg-[#3A3020] text-[#6F4F1E] dark:text-[#DFCA8E] border border-[#DDD1B4]/50 dark:border-[#3B342B]'
                }`}
                title="اضغط لاختيار الجزء (من 1 إلى 30)"
              >
                <span>الجُزْءُ {juzNumber}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isJuzDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Juz Dropdown Menu */}
              {isJuzDropdownOpen && (
                <div className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-72 sm:w-84 max-w-[calc(100vw-2.5rem)] bg-[#FAF8F2] dark:bg-[#1E1B16] border-2 border-[#C59B4B] rounded-2xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                  <div className="p-2.5 bg-[#F6F0DF] dark:bg-[#25211B] border-b border-[#DDD1B4] dark:border-[#3B342B] text-center">
                    <span className="text-xs font-bold text-[#85622C] dark:text-[#DFCA8E] font-quran">
                      فهرس أجزاء القرآن الكريم (30 جزءاً)
                    </span>
                  </div>

                  {/* Juz Scrollable List */}
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#DDD1B4]/40 dark:divide-[#3B342B]/50">
                    {JUZ_LIST.map((j) => {
                      const isCurrent = j.number === juzNumber;
                      return (
                        <button
                          key={j.number}
                          type="button"
                          onClick={() => {
                            setCurrentPageNumber(j.startPage);
                            setIsJuzDropdownOpen(false);
                          }}
                          className={`w-full px-3 py-2 text-right flex items-center justify-between transition-colors hover:bg-[#E8DAB2]/40 dark:hover:bg-[#31291E] cursor-pointer ${
                            isCurrent ? 'bg-[#E8DAB2]/60 dark:bg-[#382E1E] font-bold' : ''
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <span className="w-7 h-7 rounded-lg bg-[#85622C]/15 dark:bg-[#DFCA8E]/15 text-[#85622C] dark:text-[#DFCA8E] text-[11px] font-mono font-bold flex items-center justify-center">
                              {j.number}
                            </span>
                            <div>
                              <div className="text-xs font-bold text-[#2A241A] dark:text-[#FAF6EE] font-sans">
                                {j.name}
                              </div>
                              <div className="text-[10px] text-gray-500 dark:text-gray-400 font-sans truncate max-w-[150px]">
                                {j.startAyahDesc}
                              </div>
                            </div>
                          </div>
                          <div className="text-[11px] font-mono text-[#85622C] dark:text-[#DFCA8E] bg-[#E8DAB2]/30 dark:bg-[#25211B] px-2 py-0.5 rounded-md flex-shrink-0">
                            ص {j.startPage}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Riwayah Badge */}
            <div className="text-[11px] text-gray-500 dark:text-gray-400 font-mono hidden xs:block">
              رواية حفص عن عاصم
            </div>
          </div>

          {/* Page Quranic Content (Flowing Paragraph Text) */}
          {isLoading ? (
            <div className="py-24 text-center space-y-3">
              <div className="w-8 h-8 rounded-full border-2 border-[#85622C] border-t-transparent animate-spin mx-auto" />
              <p className="text-xs text-gray-500 dark:text-gray-400 font-mono">
                جاري إحضار الصفحة {currentPageNumber} بمصحف التجويد الملون...
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {surahGroups.map((group, gIdx) => {
                const isSurahStart = group.ayahs[0]?.numberInSurah === 1;

                return (
                  <div key={gIdx} className="space-y-4">
                    {/* Decorative Surah Title Frame if a Surah starts on this page */}
                    {isSurahStart && (
                      <div className="text-center p-3.5 sm:p-5 rounded-2xl bg-gradient-to-b from-[#E8DAB2]/50 to-[#FAF6EE] dark:from-[#2C2419] dark:to-[#1C1813] border-2 border-[#CBA55B]/60 shadow-2xs my-4 select-none">
                        <div className="inline-block px-4 py-0.5 rounded-full border border-[#CBA55B]/50 text-[10px] font-mono text-[#6F4F1E] dark:text-[#DFCA8E] mb-1 bg-white/60 dark:bg-[#1E1B16]/60">
                          {group.surahHeader.revelationType} • عدد آياتها {group.surahHeader.numberOfAyahs}
                        </div>
                        <h3 className={`text-2xl sm:text-3xl ${quranFontFamilyClass} font-bold text-[#2A241A] dark:text-[#F4EEDF]`}>
                          سُورَةُ {group.surahHeader.name}
                        </h3>

                        {/* Bismillah Banner (except At-Tawbah 9) */}
                        {group.surahHeader.number !== 9 && (
                          <div className="mt-2 pt-2 border-t border-[#DDD1B4]/50 dark:border-[#3B342B]">
                            <span className={`${quranFontFamilyClass} text-xl sm:text-2xl text-[#2A241A] dark:text-[#F4EEDF]`}>
                              بِسۡمِ ٱللَّهِ ٱلرَّحۡمَـٰنِ ٱلرَّحِیمِ
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Continuous Quran Text of the Page with Tajweed Colors */}
                    <div
                      className={`${quranFontFamilyClass} text-justify text-[#2A241A] dark:text-[#F4EEDF] ${fontClass} break-words`}
                      style={{ textAlignLast: 'center' }}
                    >
                      {group.ayahs.map((ayah) => {
                        const isSelected =
                          selectedAyah?.surahNumber === ayah.surahNumber &&
                          selectedAyah?.ayahNumber === ayah.numberInSurah;

                        const isPlaying =
                          playerState.isPlaying &&
                          playerState.surahNumber === ayah.surahNumber &&
                          playerState.ayahNumber === ayah.numberInSurah;

                        return (
                          <span
                            key={`${ayah.surahNumber}-${ayah.numberInSurah}`}
                            id={`ayah-${ayah.surahNumber}-${ayah.numberInSurah}`}
                            onClick={() =>
                              setSelectedAyah({
                                surahNumber: ayah.surahNumber,
                                ayahNumber: ayah.numberInSurah,
                                surahName: ayah.surahName,
                                textUthmani: ayah.textUthmani,
                                textTajweed: ayah.textTajweed
                              })
                            }
                            className={`cursor-pointer rounded-xl px-1.5 py-0.5 transition-all duration-200 inline ${
                              isSelected
                                ? 'bg-[#E8DAB2] dark:bg-[#3E3425] text-[#1E1910] dark:text-white ring-2 ring-[#85622C] shadow-xs'
                                : isPlaying
                                ? 'bg-[#F6EED8] dark:bg-[#352D1E] ring-2 ring-[#C59B4B] animate-pulse'
                                : 'hover:bg-[#F6EED8]/70 dark:hover:bg-[#282117]'
                            }`}
                            title={`سورة ${ayah.surahName} - الآية ${ayah.numberInSurah} (انقر للتشغيل أو التسميع)`}
                          >
                            <TajweedVerseRenderer
                              rawText={ayah.textTajweed}
                              enableColor={isTajweedColorEnabled}
                              activeWordIndex={isPlaying ? playerState.activeWordIndex : -1}
                              maskingLevel={maskingMode}
                              revealedWords={revealedWordsMap[`${ayah.surahNumber}:${ayah.numberInSurah}`]}
                              onToggleRevealWord={(wIdx) => handleToggleRevealWord(`${ayah.surahNumber}:${ayah.numberInSurah}`, wIdx)}
                            />
                            {/* Ayah End Symbol */}
                            <span className={`inline-flex items-center justify-center ${quranFontFamilyClass} text-lg text-[#85622C] dark:text-[#DFCA8E] mx-1 select-none font-bold`}>
                              ﴿{ayah.numberInSurah}﴾
                            </span>
                          </span>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Bottom Page Footer (رقم الصفحة) */}
          <div className="pt-4 mt-6 border-t border-[#DDD1B4]/60 dark:border-[#3B342B] flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
            <span className="text-[11px] font-mono">
              الصفحة {currentPageNumber} من 604
            </span>
            <div className="font-mono font-bold text-sm text-[#85622C] dark:text-[#DFCA8E]">
              — {currentPageNumber} —
            </div>
            <button
              onClick={() => setIsLegendOpen(true)}
              className="text-[11px] text-[#85622C] dark:text-[#DFCA8E] hover:underline flex items-center gap-1"
            >
              <Palette className="w-3 h-3" />
              دليل الألوان
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================
          SELECTED AYAH PLAYBACK & PRACTICE MODAL
          Appears prominently when any ayah is clicked
          ======================================================== */}
      {selectedAyah && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-fadeIn select-none"
          onClick={() => setSelectedAyah(null)}
        >
          <div
            className="w-full max-w-lg bg-[#FAF8F2] dark:bg-[#1E1912] border-2 border-[#85622C] rounded-[26px] shadow-2xl p-5 sm:p-6 space-y-4 text-right"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header: Surah, Ayah Number & Close button */}
            <div className="flex items-center justify-between pb-3 border-b border-[#DDD1B4] dark:border-[#3B342B]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#85622C] text-[#DFCA8E] flex items-center justify-center font-bold text-xs shadow-xs">
                  {selectedAyah.ayahNumber}
                </div>
                <div>
                  <h3 className="font-bold text-sm sm:text-base text-[#2A241A] dark:text-[#F4EEDF] leading-tight">
                    سورة {selectedAyah.surahName} • الآية {selectedAyah.ayahNumber}
                  </h3>
                  <span className="text-[11px] text-[#85622C] dark:text-[#DFCA8E] font-medium">
                    اختيارات التشغيل والاستماع والتسميع
                  </span>
                </div>
              </div>

              <button
                onClick={() => setSelectedAyah(null)}
                className="w-8 h-8 rounded-full bg-white/80 dark:bg-[#25211B] text-gray-500 hover:text-gray-800 dark:hover:text-gray-200 border border-[#DDD1B4] dark:border-[#3B342B] flex items-center justify-center transition-colors"
                title="إغلاق النافذة"
              >
                <X className="w-4 h-4 stroke-[2]" />
              </button>
            </div>

            {/* Ayah Text Box */}
            <div className="p-3.5 sm:p-4 rounded-2xl bg-[#F6EED8]/70 dark:bg-[#282117] border border-[#DDD1B4] dark:border-[#3B342B] text-center max-h-48 overflow-y-auto">
              <p className={`${quranFontFamilyClass} text-xl sm:text-2xl leading-loose text-[#2A241A] dark:text-[#F4EEDF]`}>
                <TajweedVerseRenderer
                  rawText={selectedAyah.textTajweed}
                  enableColor={isTajweedColorEnabled}
                />
                <span className={`inline-flex items-center justify-center ${quranFontFamilyClass} text-lg text-[#85622C] dark:text-[#DFCA8E] mx-1 font-bold`}>
                  ﴿{selectedAyah.ayahNumber}﴾
                </span>
              </p>
            </div>

            {/* Reciter Selector Dropdown Menu */}
            <div className="relative" ref={reciterDropdownRef}>
              <div className="flex items-center justify-between text-xs mb-1 px-1">
                <span className="font-bold text-[#85622C] dark:text-[#DFCA8E] flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>القارئ المعتمد:</span>
                </span>
                <span className="text-[10px] text-gray-500 dark:text-gray-400 font-mono">
                  {TRUSTED_RECITERS.length} قارئ متاح
                </span>
              </div>

              {/* Dropdown Trigger Button */}
              <button
                type="button"
                onClick={() => setIsReciterDropdownOpen(prev => !prev)}
                className={`w-full px-3.5 py-2.5 rounded-2xl flex items-center justify-between transition-all border cursor-pointer ${
                  isReciterDropdownOpen
                    ? 'bg-[#85622C] text-white border-[#85622C] shadow-md ring-2 ring-[#C59B4B]/50'
                    : 'bg-[#FAF6EE] dark:bg-[#25211B] text-[#2A241A] dark:text-[#FAF6EE] border-[#DDD1B4] dark:border-[#3B342B] hover:bg-[#E8DAB2]/50'
                }`}
                title="اضغط لتغيير القارئ المعتمد"
              >
                <div className="flex items-center gap-2 truncate">
                  <span className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold text-xs flex-shrink-0 ${
                    isReciterDropdownOpen
                      ? 'bg-white/20 text-[#DFCA8E]'
                      : 'bg-[#85622C]/15 text-[#85622C] dark:text-[#DFCA8E]'
                  }`}>
                    {TRUSTED_RECITERS.find(r => r.id === playerState.reciterId)?.name.charAt(6) || 'ق'}
                  </span>
                  <div className="text-right truncate">
                    <span className="font-bold text-xs sm:text-sm block truncate">
                      {TRUSTED_RECITERS.find(r => r.id === playerState.reciterId)?.name || 'الشيخ الحصري'}
                    </span>
                    <span className={`text-[10px] block truncate ${
                      isReciterDropdownOpen ? 'text-white/80' : 'text-gray-500 dark:text-gray-400'
                    }`}>
                      {TRUSTED_RECITERS.find(r => r.id === playerState.reciterId)?.riwayah}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 flex-shrink-0 mr-2">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                    isReciterDropdownOpen
                      ? 'bg-white/20 text-white'
                      : 'bg-[#E8DAB2]/50 dark:bg-[#382E1E] text-[#6F4F1E] dark:text-[#DFCA8E]'
                  }`}>
                    {TRUSTED_RECITERS.find(r => r.id === playerState.reciterId)?.style || 'مرتل'}
                  </span>
                  <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isReciterDropdownOpen ? 'rotate-180' : ''}`} />
                </div>
              </button>

              {/* Reciter Dropdown Popover */}
              {isReciterDropdownOpen && (
                <div className="absolute left-0 right-0 top-full mt-2 bg-[#FAF8F2] dark:bg-[#1C1813] border-2 border-[#C59B4B] rounded-2xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-72">
                  {/* Search and Filters Header */}
                  <div className="p-2.5 bg-[#F6F0DF] dark:bg-[#25211B] border-b border-[#DDD1B4] dark:border-[#3B342B] space-y-2">
                    {/* Search Input */}
                    <div className="relative flex items-center">
                      <Search className="w-3.5 h-3.5 text-[#85622C] dark:text-[#DFCA8E] absolute right-2.5 pointer-events-none" />
                      <input
                        type="text"
                        value={reciterSearchQuery}
                        onChange={(e) => setReciterSearchQuery(e.target.value)}
                        placeholder="ابحث باسم الشيخ أو القارئ..."
                        autoFocus
                        className="w-full pr-8 pl-7 py-1.5 text-xs rounded-xl bg-white dark:bg-[#15120D] border border-[#DDD1B4] dark:border-[#3B342B] text-[#2A241A] dark:text-[#FAF6EE] placeholder-gray-400 focus:outline-none focus:border-[#85622C]"
                      />
                      {reciterSearchQuery && (
                        <button
                          type="button"
                          onClick={() => setReciterSearchQuery('')}
                          className="absolute left-2.5 text-gray-400 hover:text-gray-600 p-0.5 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Style Filter Pills */}
                    <div className="flex items-center gap-1 text-[10px] font-bold overflow-x-auto pb-1">
                      {(['all', 'مرتل', 'معلم', 'مجود', 'تعليمي'] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setReciterFilterStyle(st)}
                          className={`px-2 py-0.5 rounded-full whitespace-nowrap transition-colors cursor-pointer ${
                            reciterFilterStyle === st
                              ? 'bg-[#85622C] text-white shadow-xs'
                              : 'bg-white/80 dark:bg-[#1E1B16] text-gray-600 dark:text-gray-300 border border-[#DDD1B4] dark:border-[#3B342B] hover:bg-[#E8DAB2]/40'
                          }`}
                        >
                          {st === 'all' ? 'الكل' : st}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Scrollable Reciters List */}
                  <div className="overflow-y-auto divide-y divide-[#DDD1B4]/40 dark:divide-[#3B342B]/50 flex-1">
                    {filteredReciters.length === 0 ? (
                      <div className="p-4 text-center text-xs text-gray-500 font-sans">
                        لم يتم العثور على قارئ مطابق
                      </div>
                    ) : (
                      filteredReciters.map((r) => {
                        const isSelected = playerState.reciterId === r.id;
                        return (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() => {
                              handleSelectReciter(r.id);
                              setIsReciterDropdownOpen(false);
                              setReciterSearchQuery('');
                            }}
                            className={`w-full px-3 py-2 text-right flex items-center justify-between transition-colors cursor-pointer hover:bg-[#E8DAB2]/40 dark:hover:bg-[#31291E] ${
                              isSelected ? 'bg-[#E8DAB2]/60 dark:bg-[#382E1E] font-bold' : ''
                            }`}
                          >
                            <div className="flex items-center gap-2.5 truncate">
                              <span className={`w-6 h-6 rounded-lg text-[10px] font-bold flex items-center justify-center flex-shrink-0 ${
                                isSelected
                                  ? 'bg-[#85622C] text-white'
                                  : 'bg-[#85622C]/10 text-[#85622C] dark:text-[#DFCA8E]'
                              }`}>
                                {r.name.charAt(6) || 'ق'}
                              </span>
                              <div className="truncate">
                                <div className="text-xs sm:text-sm font-bold text-[#2A241A] dark:text-[#FAF6EE] truncate">
                                  {r.name}
                                </div>
                                <div className="text-[10px] text-gray-500 dark:text-gray-400 font-sans truncate">
                                  {r.riwayah}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 flex-shrink-0 mr-2">
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-[#E8DAB2]/30 dark:bg-[#25211B] text-[#85622C] dark:text-[#DFCA8E]">
                                {r.style}
                              </span>
                              {isSelected && (
                                <Check className="w-4 h-4 text-[#85622C] dark:text-[#DFCA8E] stroke-[2.5]" />
                              )}
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Playback Choice Buttons: Ayah Only VS Full Surah */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {/* Play Single Ayah */}
              <button
                type="button"
                onClick={() => handlePlayAyah(selectedAyah.surahNumber, selectedAyah.ayahNumber)}
                className={`py-3 px-3 rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-md active:scale-98 cursor-pointer ${
                  playerState.isPlaying &&
                  !playerState.playSurahMode &&
                  playerState.surahNumber === selectedAyah.surahNumber &&
                  playerState.ayahNumber === selectedAyah.ayahNumber
                    ? 'bg-[#C59B4B] text-[#1E1910] ring-2 ring-[#85622C] animate-pulse'
                    : 'bg-[#85622C] text-white hover:bg-[#6F4F1E]'
                }`}
              >
                {playerState.isPlaying &&
                !playerState.playSurahMode &&
                playerState.surahNumber === selectedAyah.surahNumber &&
                playerState.ayahNumber === selectedAyah.ayahNumber ? (
                  <>
                    <Pause className="w-4 h-4 fill-current" />
                    <span>إيقاف تشغيل الآية</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                    <span>تشغيل الآية فقط ({selectedAyah.ayahNumber})</span>
                  </>
                )}
              </button>

              {/* Play Full Surah / Continue from Ayah */}
              <button
                type="button"
                onClick={() => handlePlayFullSurah(selectedAyah.surahNumber, selectedAyah.ayahNumber)}
                className={`py-3 px-3 rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-md active:scale-98 cursor-pointer ${
                  playerState.isPlaying &&
                  playerState.playSurahMode &&
                  playerState.surahNumber === selectedAyah.surahNumber
                    ? 'bg-[#C59B4B] text-[#1E1910] ring-2 ring-[#85622C] animate-pulse'
                    : 'bg-[#2A241A] dark:bg-[#342D24] text-[#DFCA8E] hover:bg-[#1E1912] border border-[#85622C]/50'
                }`}
              >
                {playerState.isPlaying &&
                playerState.playSurahMode &&
                playerState.surahNumber === selectedAyah.surahNumber ? (
                  <>
                    <Pause className="w-4 h-4 fill-current" />
                    <span>إيقاف تشغيل التلاوة المتصلة</span>
                  </>
                ) : (
                  <>
                    <PlayCircle className="w-4 h-4 text-[#85622C] dark:text-[#DFCA8E]" />
                    <span>
                      {selectedAyah.ayahNumber === 1
                        ? `تشغيل سورة ${selectedAyah.surahName} كاملة`
                        : `متابعة السورة من الآية (${selectedAyah.ayahNumber}) متصلة`}
                    </span>
                  </>
                )}
              </button>
            </div>

            {/* Controls Row: Speed & Repeat */}
            <div className="grid grid-cols-2 gap-2.5">
              {/* Repeat Mode */}
              <div className="p-2.5 rounded-xl bg-white/70 dark:bg-[#252018] border border-[#DDD1B4] dark:border-[#3B342B] flex flex-col gap-1.5 text-xs">
                <span className="text-[11px] font-bold text-gray-500 dark:text-gray-400 flex items-center gap-1">
                  <Repeat className="w-3.5 h-3.5 text-[#85622C] dark:text-[#DFCA8E]" />
                  <span>تكرار الآية:</span>
                </span>
                <div className="grid grid-cols-3 gap-1 text-[11px] font-bold">
                  <button
                    onClick={() => {
                      audioPlayerService.setRepeatMode('none');
                      if (!playerState.isPlaying) handlePlayAyah(selectedAyah.surahNumber, selectedAyah.ayahNumber);
                    }}
                    className={`py-1 rounded-lg border transition-all cursor-pointer ${
                      playerState.repeatMode === 'none'
                        ? 'bg-[#85622C] text-white border-[#85622C]'
                        : 'bg-[#FAF6EE] dark:bg-[#1E1B16] text-[#2A241A] dark:text-[#F4EEDF] border-[#DDD1B4] dark:border-[#3B342B]'
                    }`}
                  >
                    1x
                  </button>
                  <button
                    onClick={() => handleRepeatAyah(selectedAyah.surahNumber, selectedAyah.ayahNumber)}
                    className={`py-1 rounded-lg border transition-all cursor-pointer ${
                      playerState.repeatMode === 'three_times'
                        ? 'bg-[#85622C] text-white border-[#85622C]'
                        : 'bg-[#FAF6EE] dark:bg-[#1E1B16] text-[#2A241A] dark:text-[#F4EEDF] border-[#DDD1B4] dark:border-[#3B342B]'
                    }`}
                    title="تكرار 3 مرات للحفظ"
                  >
                    3x
                  </button>
                  <button
                    onClick={() => {
                      audioPlayerService.setRepeatMode('single');
                      if (!playerState.isPlaying) handlePlayAyah(selectedAyah.surahNumber, selectedAyah.ayahNumber);
                    }}
                    className={`py-1 rounded-lg border transition-all cursor-pointer ${
                      playerState.repeatMode === 'single'
                        ? 'bg-[#85622C] text-white border-[#85622C]'
                        : 'bg-[#FAF6EE] dark:bg-[#1E1B16] text-[#2A241A] dark:text-[#F4EEDF] border-[#DDD1B4] dark:border-[#3B342B]'
                    }`}
                    title="تكرار مستمر"
                  >
                    ∞
                  </button>
                </div>
              </div>

              {/* Playback Speed */}
              <div className="p-2.5 rounded-xl bg-white/70 dark:bg-[#252018] border border-[#DDD1B4] dark:border-[#3B342B] flex flex-col gap-1.5 text-xs">
                <span className="text-[11px] font-bold text-gray-500 dark:text-gray-400 flex items-center gap-1">
                  <Gauge className="w-3.5 h-3.5 text-[#85622C] dark:text-[#DFCA8E]" />
                  <span>سرعة الصوت:</span>
                </span>
                <div className="grid grid-cols-4 gap-1 text-[11px] font-mono font-bold">
                  {[0.75, 1.0, 1.25, 1.5].map((spd) => (
                    <button
                      key={spd}
                      onClick={() => audioPlayerService.setSpeed(spd)}
                      className={`py-1 rounded-lg border transition-all cursor-pointer ${
                        playerState.playbackSpeed === spd
                          ? 'bg-[#85622C] text-white border-[#85622C]'
                          : 'bg-[#FAF6EE] dark:bg-[#1E1B16] text-[#2A241A] dark:text-[#F4EEDF] border-[#DDD1B4] dark:border-[#3B342B]'
                      }`}
                    >
                      {spd}x
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Recitation Practice, Bookmark & Copy Actions */}
            <div className="space-y-2 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {/* Practice Recitation in Studio */}
                <button
                  onClick={() => {
                    const s = selectedAyah.surahNumber;
                    const a = selectedAyah.ayahNumber;
                    setSelectedAyah(null);
                    onPracticeAyah(s, a);
                  }}
                  className="py-3 px-3 rounded-2xl bg-[#C59B4B] hover:bg-[#D4AF37] text-[#1E1910] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all active:scale-95 cursor-pointer"
                >
                  <Mic className="w-4 h-4 stroke-[2.2]" />
                  <span>تسميع الآية غيبيًا (فحص الحفظ)</span>
                </button>

                {/* Bookmark Toggle */}
                <button
                  onClick={() => handleToggleBookmark(selectedAyah.surahNumber, selectedAyah.ayahNumber)}
                  className={`py-3 px-3 rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 border transition-all cursor-pointer ${
                    bookmarkedMap[`${selectedAyah.surahNumber}-${selectedAyah.ayahNumber}`]
                      ? 'bg-[#F6EED8] text-[#85622C] border-[#85622C]'
                      : 'bg-white dark:bg-[#252018] text-[#2A241A] dark:text-[#F4EEDF] border-[#DDD1B4] dark:border-[#3B342B] hover:bg-[#F6EED8]'
                  }`}
                >
                  {bookmarkedMap[`${selectedAyah.surahNumber}-${selectedAyah.ayahNumber}`] ? (
                    <>
                      <BookmarkCheck className="w-4 h-4 text-[#85622C]" />
                      <span>محفوظة في المفضلة</span>
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-4 h-4 text-gray-500" />
                      <span>حفظ في المفضلة</span>
                    </>
                  )}
                </button>
              </div>

              {/* Tafseer & Word Meanings Button */}
              <button
                type="button"
                onClick={() => {
                  setTafseerTarget({
                    surahNumber: selectedAyah.surahNumber,
                    ayahNumber: selectedAyah.ayahNumber,
                    surahName: selectedAyah.surahName,
                    textUthmani: selectedAyah.textUthmani,
                    textTajweed: selectedAyah.textTajweed
                  });
                }}
                className="w-full py-2.5 px-3 rounded-2xl bg-white dark:bg-[#252018] hover:bg-[#F6EED8] dark:hover:bg-[#342C20] text-[#85622C] dark:text-[#DFCA8E] border border-[#DDD1B4] dark:border-[#3B342B] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer active:scale-98"
                title="عرض التفسير الميسر المعتمد وبيان معاني غريب كلمات الآية الكريمة"
              >
                <BookOpen className="w-4 h-4 text-[#85622C] dark:text-[#DFCA8E]" />
                <span>التفسير الميسر ومعاني الكلمات</span>
              </button>

              {/* Multiple Copy & Share Options Button (Text & Image Card) */}
              <button
                type="button"
                onClick={() => {
                  setCopyTarget({
                    surahNumber: selectedAyah.surahNumber,
                    ayahNumber: selectedAyah.ayahNumber,
                    surahName: selectedAyah.surahName,
                    textUthmani: selectedAyah.textUthmani,
                    textTajweed: selectedAyah.textTajweed
                  });
                }}
                className="w-full py-2.5 px-3 rounded-2xl bg-[var(--theme-badge-bg,#E7F3EE)] text-[var(--theme-primary,#0D3B2E)] dark:text-[var(--theme-accent-light,#DFCA8E)] border border-[var(--theme-primary,#0D3B2E)]/30 hover:border-[var(--theme-accent,#C59B4B)] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs active:scale-98"
                title="خيارات متعددة لمشاركة ونسخ الآية الكريمة كنص أو بطاقة صورة مصممة"
              >
                <Share2 className="w-4 h-4 stroke-[2]" />
                <span>مشاركة ونسخ الآية (نص وبطاقة مصممة)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Multiple Ayah Copy Choices Modal */}
      <AyahCopyModal
        isOpen={!!copyTarget}
        onClose={() => setCopyTarget(null)}
        target={copyTarget}
      />

      {/* Tafseer & Vocabulary Modal */}
      <TafseerModal
        isOpen={!!tafseerTarget}
        onClose={() => setTafseerTarget(null)}
        target={tafseerTarget}
        quranFontFamilyClass={quranFontFamilyClass}
      />

      {/* Tajweed Legend Modal */}
      <TajweedLegendModal
        isOpen={isLegendOpen}
        onClose={() => setIsLegendOpen(false)}
      />

      {/* Quran Live Ayah & Surah Search Modal */}
      <QuranSearchModal
        isOpen={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        onSelectResult={handleSelectSearchResult}
        onJumpToPage={(p) => setCurrentPageNumber(p)}
      />
    </div>
  );
};
