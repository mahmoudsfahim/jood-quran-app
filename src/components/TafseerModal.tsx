import React, { useState, useEffect } from 'react';
import {
  X,
  BookOpen,
  Volume2,
  Copy,
  Check,
  Share2,
  Bookmark,
  Sparkles,
  BookMarked,
  Info,
  Layers,
  ArrowRight
} from 'lucide-react';
import { quranApi } from '../services/quranApi';
import { getAyahVocabulary, QuranWordMeaning } from '../data/quranVocabularyData';
import { getReciterAudioUrl, TRUSTED_RECITERS } from '../data/recitersData';
import { storageService } from '../services/storageService';

export interface TafseerTarget {
  surahNumber: number;
  ayahNumber: number;
  surahName: string;
  textUthmani: string;
  textTajweed?: string;
}

interface TafseerModalProps {
  isOpen: boolean;
  onClose: () => void;
  target: TafseerTarget | null;
  quranFontFamilyClass?: string;
}

export const TafseerModal: React.FC<TafseerModalProps> = ({
  isOpen,
  onClose,
  target,
  quranFontFamilyClass = 'font-quran'
}) => {
  if (!isOpen || !target) return null;

  const [activeTab, setActiveTab] = useState<'tafseer' | 'vocab'>('tafseer');
  const [tafseerText, setTafseerText] = useState<string>('');
  const [editionName, setEditionName] = useState<string>('التفسير الميسر');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [vocabulary, setVocabulary] = useState<QuranWordMeaning[]>([]);

  const settings = storageService.getSettings();
  const reciter = TRUSTED_RECITERS.find(r => r.id === settings.selectedReciterId) || TRUSTED_RECITERS[0];

  useEffect(() => {
    let isCancelled = false;
    setIsLoading(true);

    // 1. Fetch Tafseer
    quranApi.getAyahTafseer(target.surahNumber, target.ayahNumber).then((res) => {
      if (!isCancelled) {
        setTafseerText(res.text);
        setEditionName(res.edition);
        setIsLoading(false);
      }
    });

    // 2. Load Vocabulary
    const words = getAyahVocabulary(target.surahNumber, target.ayahNumber);
    setVocabulary(words);

    return () => {
      isCancelled = true;
    };
  }, [target.surahNumber, target.ayahNumber]);

  // Audio Playback
  const handlePlayAudio = () => {
    const url = getReciterAudioUrl(reciter.id, target.surahNumber, target.ayahNumber);
    const audio = new Audio(url);
    setIsPlayingAudio(true);
    audio.play().catch(() => setIsPlayingAudio(false));
    audio.onended = () => setIsPlayingAudio(false);
    audio.onerror = () => setIsPlayingAudio(false);
  };

  // Copy Tafseer
  const handleCopy = async () => {
    const copyContent = `﴿ ${target.textUthmani} ﴾ [${target.surahName}: ${target.ayahNumber}]\n\n📖 التفسير الميسر:\n${tafseerText}\n\n— منصة «جود» لإتقان القرآن وأحكام التجويد`;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(copyContent);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = copyContent;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2500);
    } catch (e) {
      console.error('Failed to copy Tafseer', e);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-fadeIn select-none"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-[#FAF8F2] dark:bg-[#1C2723] rounded-3xl shadow-2xl border-2 border-[var(--theme-primary,#0D3B2E)] overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-[var(--theme-header-bg,#0D3B2E)] text-white flex items-center justify-between border-b border-[var(--theme-header-border,#08281F)] transition-colors duration-200">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center text-[var(--theme-accent-light,#DFCA8E)]">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold font-sans">
                التفسير الميسر ومعاني الكلمات
              </h2>
              <p className="text-xs text-white/80">
                سورة {target.surahName} • الآية {target.ayahNumber}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-white/15 text-white/90 hover:text-white transition-colors cursor-pointer"
            title="إغلاق النافذة"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quranic Ayah Box */}
        <div className="p-4 sm:p-5 border-b border-[#DDD1B4] dark:border-[#2C3E36] bg-[#FAF6EE] dark:bg-[#15201C]">
          <div className="p-4 rounded-2xl bg-white/90 dark:bg-[#1A2520] border border-[#DDD1B4]/80 dark:border-[#2C3E36] text-center shadow-xs">
            <p className={`${quranFontFamilyClass} text-xl sm:text-2xl leading-loose text-[#2A241A] dark:text-[#F4EEDF] select-text`}>
              ﴿ {target.textUthmani} ﴾
            </p>
            <div className="flex items-center justify-center gap-2 mt-3 pt-2 border-t border-[#DDD1B4]/40 dark:border-[#2C3E36]/40">
              <button
                onClick={handlePlayAudio}
                disabled={isPlayingAudio}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  isPlayingAudio
                    ? 'bg-emerald-600 text-white animate-pulse'
                    : 'bg-[var(--theme-primary,#0D3B2E)] text-white hover:bg-[var(--theme-primary-light,#165643)]'
                }`}
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>{isPlayingAudio ? 'جارٍ الاستماع...' : `استمع بصوت الشيخ ${reciter.name.split(' ')[1] || reciter.name}`}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Tabs (التفسير VS معاني الكلمات) */}
        <div className="px-5 pt-3 pb-1 bg-[#F2EADB] dark:bg-[#15201C] border-b border-[#DDD1B4] dark:border-[#2C3E36] flex items-center gap-2">
          <button
            onClick={() => setActiveTab('tafseer')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'tafseer'
                ? 'bg-[var(--theme-primary,#0D3B2E)] text-white shadow-xs'
                : 'bg-white/60 dark:bg-white/5 text-gray-700 dark:text-gray-300 hover:bg-white/80'
            }`}
          >
            <BookMarked className="w-4 h-4" />
            <span>التفسير الميسر المعتمد</span>
          </button>

          <button
            onClick={() => setActiveTab('vocab')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'vocab'
                ? 'bg-[var(--theme-primary,#0D3B2E)] text-white shadow-xs'
                : 'bg-white/60 dark:bg-white/5 text-gray-700 dark:text-gray-300 hover:bg-white/80'
            }`}
          >
            <Sparkles className="w-4 h-4 text-[var(--theme-accent,#C59B4B)]" />
            <span>معاني غريب الكلمات {vocabulary.length > 0 && `(${vocabulary.length})`}</span>
          </button>
        </div>

        {/* Content Area */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {activeTab === 'tafseer' ? (
            <div className="space-y-3">
              {isLoading ? (
                <div className="py-10 text-center space-y-2">
                  <div className="w-8 h-8 mx-auto border-3 border-[var(--theme-accent,#C59B4B)] border-t-transparent rounded-full animate-spin" />
                  <p className="text-xs text-gray-500 font-sans">جارٍ تحميل التفسير الميسر...</p>
                </div>
              ) : (
                <div className="p-4 sm:p-5 rounded-2xl bg-white/80 dark:bg-[#15201C] border border-[#DDD1B4] dark:border-[#2C3E36] text-right shadow-xs space-y-3">
                  <div className="flex items-center justify-between text-xs text-[#85622C] dark:text-[#DFCA8E] font-bold border-b border-[#DDD1B4]/50 dark:border-[#2C3E36] pb-2">
                    <span className="flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5" />
                      {editionName}
                    </span>
                    <span className="text-[10px] text-gray-500 font-normal">معتمد وموثق</span>
                  </div>

                  <p className="text-sm sm:text-base leading-relaxed text-gray-800 dark:text-gray-200 font-sans select-text">
                    {tafseerText}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2.5">
              {vocabulary.length > 0 ? (
                vocabulary.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-white/80 dark:bg-[#15201C] border border-[#DDD1B4] dark:border-[#2C3E36] text-right shadow-xs flex flex-col gap-1"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[var(--theme-accent,#C59B4B)]" />
                      <span className={`${quranFontFamilyClass} text-base sm:text-lg font-bold text-[var(--theme-primary,#0D3B2E)] dark:text-[var(--theme-accent-light,#DFCA8E)]`}>
                        {item.word}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-gray-700 dark:text-gray-300 font-sans pr-4 leading-relaxed">
                      {item.meaning}
                    </p>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center space-y-2 bg-white/60 dark:bg-[#15201C] rounded-2xl border border-dashed border-[#DDD1B4] dark:border-[#2C3E36]">
                  <Sparkles className="w-8 h-8 mx-auto text-[#85622C] dark:text-[#DFCA8E] opacity-70" />
                  <p className="text-sm font-bold text-gray-700 dark:text-gray-300">
                    ألفاظ الآية واضحة وميسرة الفهم
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 max-w-sm mx-auto">
                    يمكنك الرجوع لتبويب «التفسير الميسر» للاطلاع على المعنى الإجمالي الدقيق لآيات السورة الكريمة.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-[#F2EADB] dark:bg-[#15201C] border-t border-[#DDD1B4] dark:border-[#2C3E36] flex items-center justify-between gap-3">
          <button
            onClick={handleCopy}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              isCopied
                ? 'bg-emerald-600 text-white'
                : 'bg-[var(--theme-primary,#0D3B2E)] text-white hover:bg-[var(--theme-primary-light,#165643)]'
            }`}
          >
            {isCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{isCopied ? 'تم نسخ التفسير للحافظة' : 'نسخ نص التفسير'}</span>
          </button>

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-white dark:bg-[#25211B] text-gray-700 dark:text-gray-300 border border-[#DDD1B4] dark:border-[#3B342B] hover:bg-gray-100 transition-colors cursor-pointer"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
