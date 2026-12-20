import {
  pageVerses,
  byId,
  idOf,
  locate,
  passage,
  verses,
  similar,
  pageOf,
  type Verse,
} from '../recitation/practice';
import { ReviewBook, title } from '../components/ReviewBook';
import React, { useState, useEffect, useRef } from 'react';
import type { SurahMeta, TasmeeViewMode } from '../types';
import hafs from '../recitation/hafs.json';
import { tokens, type Kind } from '../recitation/align';
import { useRecitation } from '../recitation/useRecitation';
import { recordingService } from '../services/recordingService';
import { SURAHS_LIST } from '../data/surahsData';
const labels: Record<Kind, string> = {
  match: 'مطابقة',
  missing: 'كلمة لم تُسمع',
  changed: 'اختلاف محتمل',
  extra: 'زيادة محتملة',
  repeat: 'تكرار',
  corrected: 'استدراك محتمل',
  uncertain: 'غير واضح',
};
import { storageService } from '../services/storageService';
import { AudioVisualizer } from '../components/AudioVisualizer';
import { AyahCopyModal } from '../components/AyahCopyModal';
import { getReciterAudioUrl, TRUSTED_RECITERS } from '../data/recitersData';
import {
  Mic,
  Square,
  RotateCcw,
  Volume2,
  Eye,
  EyeOff,
  Award,
  Lightbulb,
  Shuffle,
  Share2,
} from 'lucide-react';

interface PracticeStudioViewProps {
  initialSurah?: number;
  initialAyah?: number;
}

export const PracticeStudioView: React.FC<PracticeStudioViewProps> = ({
  initialSurah = 1,
  initialAyah = 7,
}) => {
  const [selectedSurah, setSelectedSurah] = useState<number>(hafs[initialSurah - 1] ? initialSurah : 1);
  const [selectedAyahNumber, setSelectedAyahNumber] = useState<number>(
    hafs[selectedSurah - 1][initialAyah - 1] ? initialAyah : 1,
  );

  const ayahsList = hafs[selectedSurah - 1].map((textUthmani, i) => ({
    textUthmani,
    numberInSurah: i + 1,
  }));
  const currentAyah = ayahsList[selectedAyahNumber - 1];
  const [tasmeeViewMode, setTasmeeViewMode] = useState<TasmeeViewMode>('blind');
  const [page, setPage] = useState<number | null>(null);
  const [until, setUntil] = useState<number | null>(null);
  const [compare, setCompare] = useState<Verse | null>(null);
  const start = byId.get(selectedSurah + ':' + selectedAyahNumber)!;
  const p = React.useMemo(
    () =>
      passage(
        page
          ? pageVerses(page)
          : verses.slice(start, start + 1 + (until ? until - selectedAyahNumber : 0)),
      ),
    [page, start, until],
  );
  const end = p.items[p.items.length - 1];
  const caption = page
    ? 'صفحة ' + page + ' · ' + title(p.items[0]) + ' – ' + title(end)
    : title(p.items[0]) + (until ? ' حتى ' + title(end) : '');
  const studio = useRecitation(p, tasmeeViewMode === 'blind');
  const locked = studio.busy || studio.starting || studio.recording.isRecording;
  function open(v: Verse, pageNumber: number | null = null) {
    studio.clear();
    setPage(pageNumber);
    setUntil(null);
    setCompare(null);
    setActiveQuizPrompt(null);
    setHintWordCount(1);
    setSelectedSurah(v.s);
    setSelectedAyahNumber(v.v);
    setTasmeeViewMode('blind');
  }
  function openPage(n: number) {
    open(pageVerses(n)[0], n);
  }
  function quiz() {
    const v = verses[start];
    const peer = similar(v);
    if (!peer) {
      setActiveQuizPrompt('لم نجد آية قريبة لفظيًا هنا. اختر آية أخرى.');
      return;
    }
    open(v);
    setCompare(peer);
    setActiveQuizPrompt('سمّع الآية المحددة من حفظك. ستظهر الآية المشابهة بعد المراجعة.');
  }

  const recordingState = studio.recording;
  const playback = useRef<HTMLAudioElement | null>(null);
  const reference = useRef<HTMLAudioElement | null>(null);
  const handleSelectAyahNumber = (v: number) => open(verses[start + v - selectedAyahNumber]);
  useEffect(() => {
    setHintWordCount(1);
    setIsPlayingReference(false);
    return () => {
      reference.current?.pause();
    };
  }, [selectedSurah, selectedAyahNumber]);

  const [isPlayingReference, setIsPlayingReference] = useState<boolean>(false);
  const [hintWordCount, setHintWordCount] = useState<number>(1);
  const [activeQuizPrompt, setActiveQuizPrompt] = useState<string | null>(null);
  const [isCopyModalOpen, setIsCopyModalOpen] = useState<boolean>(false);

  // Settings
  const settings = storageService.getSettings();
  const selectedReciter =
    TRUSTED_RECITERS.find((r) => r.id === settings.selectedReciterId) || TRUSTED_RECITERS[0];

  const handleStartRandomQuiz = () => {
    const surah = 1 + Math.floor(Math.random() * hafs.length);
    open(verses[byId.get(surah + ':' + (1 + Math.floor(Math.random() * hafs[surah - 1].length)))!]);
    setTasmeeViewMode('blind');
    setActiveQuizPrompt('سمّع الآية المحددة من حفظك.');
    studio.clear();
  };

  const handleNextAyah = () => {
    if (selectedAyahNumber < ayahsList.length) {
      handleSelectAyahNumber(selectedAyahNumber + 1);
    }
  };

  const handlePrevAyah = () => {
    if (selectedAyahNumber > 1) {
      handleSelectAyahNumber(selectedAyahNumber - 1);
    }
  };

  const playReferenceAyah = () => {
    if (!currentAyah) return;
    const url = getReciterAudioUrl(selectedReciter.id, selectedSurah, currentAyah.numberInSurah);
    const audio = new Audio(url);
    setIsPlayingReference(true);
    reference.current = audio;
    audio.play().catch(() => setIsPlayingReference(false));
    audio.onended = () => setIsPlayingReference(false);
    audio.onerror = () => setIsPlayingReference(false);
  };
  const surahMeta: SurahMeta = SURAHS_LIST.find((s) => s.number === selectedSurah) || SURAHS_LIST[0];
  return (
    <div className="space-y-6 animate-fadeIn max-w-4xl mx-auto pb-28">
      <section
        className="space-y-3 rounded-2xl p-5 bg-[#F8F7F2] text-[#162E29] border border-[#A8DCCC]"
        aria-live="polite"
      >
        <h2 className="font-bold">تسميع آية أو مقطع أو صفحة · حفص عن عاصم</h2>
        <p className="text-sm">
          التصحيح والبحث الصوتي يحتاجان الإنترنت. عند طلبهما يُرسل التسجيل إلى خادم جود للتحليل دون حفظه.
          المراجعة للكلمات فقط، ولا تقيّم التجويد.
        </p>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <strong>
            {studio.status === 'ready'
              ? 'متصل بخادم جود'
              : studio.status === 'checking'
                ? 'جارٍ الاتصال بخادم جود…'
                : 'الخادم غير متاح. يمكنك التسجيل والاستماع ثم إعادة المحاولة.'}
          </strong>
          {studio.status === 'absent' && (
            <button className="underline p-2" onClick={studio.check}>
              إعادة الاتصال
            </button>
          )}
        </div>
        <label className="flex items-start gap-2 text-sm">
          <input
            className="mt-1"
            type="checkbox"
            disabled={locked || studio.status !== 'ready'}
            checked={studio.stream}
            onChange={(e) => studio.setStream(e.target.checked)}
          />
          متابعة مباشرة تجريبية · أوافق على إرسال مقاطع صوتية لخادم جود أثناء التسجيل في هذه الجلسة
        </label>
        {studio.error && !recordingState.audioBlob && (
          <p role="alert" className="text-red-800">
            {studio.error}
          </p>
        )}
      </section>
      <ReviewBook cards={studio.cards} disabled={locked} open={(v) => open(v)} remove={studio.remove} />
      <fieldset disabled={locked} className="space-y-4 min-w-0">
        <div className="p-5 rounded-2xl bg-white dark:bg-jawad-nightCard border border-jawad-sage/15 dark:border-jawad-nightBorder shadow-soft flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <label className="text-xs space-x-1">
              نوع التسميع
              <select
                aria-label="نوع التسميع"
                className="p-2 rounded-lg dark:bg-jawad-nightCard"
                value={page ? 'page' : until ? 'range' : 'single'}
                onChange={(e) => {
                  if (e.target.value === 'page') openPage(pageOf(start));
                  else {
                    open(verses[start]);
                    if (e.target.value === 'range')
                      setUntil(Math.min(selectedAyahNumber + 1, ayahsList.length));
                  }
                }}
              >
                <option value="single">آية</option>
                <option value="range">من آية إلى آية</option>
                <option value="page">صفحة كاملة</option>
              </select>
            </label>
            {page ? (
              <label className="text-xs">
                الصفحة{' '}
                <select
                  aria-label="الصفحة"
                  className="p-2 rounded-lg dark:bg-jawad-nightCard"
                  value={page}
                  onChange={(e) => openPage(Number(e.target.value))}
                >
                  {Array.from({ length: 604 }, (_, i) => (
                    <option key={i} value={i + 1}>
                      {i + 1}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <>
                <div>
                  <label className="block text-[11px] text-gray-500 dark:text-gray-400 mb-1">
                    السورة المراد تسميعها:
                  </label>
                  <select
                    value={selectedSurah}
                    onChange={(e) => {
                      open(verses[byId.get(e.target.value + ':1')!]);
                      if (until) setUntil(2);
                    }}
                    className="text-xs font-semibold py-2 px-3 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-jawad-nightSurface text-gray-800 dark:text-gray-100 focus:outline-none"
                  >
                    {SURAHS_LIST.map((s) => (
                      <option key={s.number} value={s.number}>
                        {s.number}. سورة {s.name} ({s.revelationType})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Ayah dropdown */}
                <div>
                  <label className="block text-[11px] text-gray-500 dark:text-gray-400 mb-1">
                    الآية المحددة:
                  </label>
                  <select
                    value={selectedAyahNumber}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      handleSelectAyahNumber(v);
                      if (until) setUntil(Math.max(v, until));
                    }}
                    className="text-xs font-semibold py-2 px-3 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-jawad-nightSurface text-gray-800 dark:text-gray-100 focus:outline-none"
                  >
                    {ayahsList.map((a) => (
                      <option key={a.numberInSurah} value={a.numberInSurah}>
                        الآية {a.numberInSurah}
                      </option>
                    ))}
                  </select>
                </div>
                {until && (
                  <label className="text-xs">
                    حتى الآية{' '}
                    <select
                      aria-label="حتى الآية"
                      className="p-2 rounded-lg dark:bg-jawad-nightCard"
                      value={until}
                      onChange={(e) => {
                        setUntil(Number(e.target.value));
                        studio.clear();
                        setHintWordCount(1);
                      }}
                    >
                      {ayahsList.slice(selectedAyahNumber - 1).map((a) => (
                        <option key={a.numberInSurah}>{a.numberInSurah}</option>
                      ))}
                    </select>
                  </label>
                )}
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button className="rounded-xl bg-[#A8DCCC] text-[#162E29] px-4 py-2 text-sm" onClick={quiz}>
              اختبار المتشابهات
            </button>
            <button
              onClick={handleStartRandomQuiz}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-jawad-primary text-white hover:bg-jawad-emerald active:scale-95 transition-all shadow-xs"
              title="اختبار عشوائي للحفظ من مواضع مختلفة"
            >
              <Shuffle className="w-3.5 h-3.5 text-jawad-gold" />
              امتحان تسميع عشوائي
            </button>
          </div>
        </div>
      </fieldset>
      {activeQuizPrompt && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-800 text-xs text-emerald-950 dark:text-emerald-200 flex items-center justify-between gap-3 animate-fadeIn">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
            <div>
              <strong className="block font-semibold text-emerald-900 dark:text-emerald-100 mb-0.5">
                سؤال امتحان الحفظ:
              </strong>
              <span>{activeQuizPrompt}</span>
            </div>
          </div>
          <button
            onClick={() => {
              setActiveQuizPrompt(null);
              setCompare(null);
            }}
            className="text-[11px] text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 underline flex-shrink-0"
          >
            إنهاء الامتحان
          </button>
        </div>
      )}

      {/* Tasmee' Memorization Display Mode Switcher (اختبار الحفظ الغيبي) */}
      <div className="p-4 rounded-2xl bg-jawad-lightSage/30 dark:bg-jawad-nightSurface border border-jawad-sage/20 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5" />
          <div>
            <h4 className="font-bold text-xs text-gray-900 dark:text-gray-100">
              وضعية التسميع واختبار الحفظ:
            </h4>
            <p className="text-[11px] text-gray-500 dark:text-gray-400">
              اختر إخفاء النص للتسميع عن ظهر قلب، أو إظهار تلميح استذكاري
            </p>
          </div>
        </div>

        <div className="flex items-center p-1 rounded-xl bg-white dark:bg-jawad-nightCard border border-gray-200 dark:border-gray-800 text-xs">
          <button
            onClick={() => setTasmeeViewMode('blind')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              tasmeeViewMode === 'blind'
                ? 'bg-jawad-primary text-white dark:bg-jawad-gold dark:text-jawad-dark font-bold shadow-xs'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
            }`}
          >
            <EyeOff className="w-3.5 h-3.5" />
            تسميع غيبي (مخفي تمامًا)
          </button>
          <button
            onClick={() => setTasmeeViewMode('hint')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              tasmeeViewMode === 'hint'
                ? 'bg-jawad-primary text-white dark:bg-jawad-gold dark:text-jawad-dark font-bold shadow-xs'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5" />
            تلميح بداية الآية
          </button>
          <button
            onClick={() => setTasmeeViewMode('visible')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              tasmeeViewMode === 'visible'
                ? 'bg-jawad-primary text-white dark:bg-jawad-gold dark:text-jawad-dark font-bold shadow-xs'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            كشف النص (مراجعة)
          </button>
        </div>
      </div>

      {/* Target Ayah Card for Tasmee' */}
      <div className="p-6 md:p-8 rounded-3xl bg-white dark:bg-jawad-nightCard border-2 border-jawad-gold/40 shadow-soft text-center relative overflow-hidden">
        {/* Navigation between Ayahs in studio */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <button
            onClick={() => (page ? openPage(page - 1) : handlePrevAyah())}
            disabled={locked || !!until || (page ? page <= 1 : selectedAyahNumber <= 1)}
            className="px-3 py-1.5 rounded-xl text-xs font-medium border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-jawad-nightSurface disabled:opacity-30 transition-colors"
          >
            ← {page ? 'الصفحة السابقة' : 'الآية السابقة'}
          </button>

          <div className="inline-block px-4 py-1 rounded-full bg-jawad-gold/15 text-jawad-dark dark:text-jawad-gold text-xs font-mono">
            {caption} • رواية {selectedReciter.riwayah.split(' ')[0]}
          </div>

          <button
            onClick={() => (page ? openPage(page + 1) : handleNextAyah())}
            disabled={locked || !!until || (page ? page >= 604 : selectedAyahNumber >= ayahsList.length)}
            className="px-3 py-1.5 rounded-xl text-xs font-medium border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-jawad-nightSurface disabled:opacity-30 transition-colors"
          >
            {page ? 'الصفحة التالية' : 'الآية التالية'} →
          </button>
        </div>

        {/* Render text based on Tasmee Mode */}

        {recordingState.isRecording && tasmeeViewMode === 'blind' ? (
          <div className="space-y-3">
            <p className="text-xs">
              {studio.deferred ? 'اطلب المراجعة بعد التسجيل' : 'متابعة تجريبية · نتحقق مرتين قبل تنبيهك'}
            </p>
            <div role="status" aria-live="polite">
              {!studio.deferred && studio.cue && p.positions[studio.cue.index] && (
                <div className="rounded-xl border border-amber-300 bg-amber-50 text-amber-950 p-3 text-sm">
                  <strong>
                    {title(p.positions[studio.cue.index].verse)} ·{' '}
                    {studio.cue.kind === 'missing'
                      ? 'كلمة لم تُسمع'
                      : studio.cue.kind === 'extra'
                        ? 'زيادة محتملة'
                        : 'اختلاف محتمل'}{' '}
                    {studio.cue.kind === 'extra' ? 'قبل' : 'عند'} الكلمة{' '}
                    {p.positions[studio.cue.index].index + 1}
                  </strong>
                  <p>جرّب تعيد من الكلمة السابقة. التنبيه مؤقت ومش بيتسجّل في الدفتر.</p>
                </div>
              )}
            </div>
            <p className="font-quran text-3xl leading-loose max-h-52 overflow-y-auto">
              {p.positions.map(({ word }, i) => (
                <span
                  key={i}
                  className={
                    !studio.deferred && studio.cue?.index === i
                      ? 'rounded bg-amber-100 text-amber-950'
                      : undefined
                  }
                  ref={
                    i === studio.live[studio.live.length - 1]
                      ? (el) => {
                          if (el?.parentElement) {
                            const box = el.parentElement;
                            box.scrollTop +=
                              el.getBoundingClientRect().top -
                              box.getBoundingClientRect().top -
                              box.clientHeight / 2;
                          }
                        }
                      : undefined
                  }
                >
                  {studio.live.includes(i) ? word : 'ـــ'}{' '}
                </span>
              ))}
            </p>
            <button
              onClick={() => {
                setHintWordCount(
                  Math.min(p.positions.length, (studio.live[studio.live.length - 1] ?? -1) + 2),
                );
                setTasmeeViewMode('hint');
              }}
            >
              تلميح الكلمة التالية
            </button>
          </div>
        ) : tasmeeViewMode === 'blind' ? (
          <div className="p-8 rounded-2xl bg-jawad-creamSoft/70 dark:bg-jawad-nightSurface/90 border-2 border-dashed border-jawad-gold/40 text-center select-none space-y-2">
            <div className="w-12 h-12 rounded-full bg-jawad-gold/20 text-jawad-dark dark:text-jawad-gold mx-auto flex items-center justify-center">
              <EyeOff className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base text-gray-900 dark:text-gray-100">
              الآية مخفية لاختبار قوة الحفظ عن ظهر قلب
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 max-w-md mx-auto leading-relaxed">
              استحضر الآية من حفظك، ثم اضغط على زر «ابدأ التسميع الصوتي» أدناه ورتّلها بأحكام التجويد.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={() => setTasmeeViewMode('hint')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-jawad-sage dark:text-jawad-goldLight hover:underline"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                استفتح لي الآية (تلميح الكلمة الأولى)
              </button>
              <span className="text-gray-300 dark:text-gray-700">•</span>
              <button
                onClick={() => setTasmeeViewMode('visible')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-jawad-primary dark:text-jawad-gold hover:underline"
              >
                <Eye className="w-3.5 h-3.5" />
                كشف النص مؤقتًا للتأكد
              </button>
            </div>
          </div>
        ) : tasmeeViewMode === 'hint' ? (
          <div className="p-6 rounded-2xl bg-jawad-creamSoft/50 dark:bg-jawad-nightSurface/60 border border-jawad-gold/30 text-center space-y-3">
            <span className="text-[11px] text-jawad-sage dark:text-jawad-goldLight block">
              تلميح استذكاري لمطلع الآية:
            </span>
            <div className="font-quran text-3xl sm:text-4xl text-gray-900 dark:text-gray-100">
              «{' '}
              {p.positions
                .slice(0, hintWordCount)
                .map((pos) => pos.word)
                .join(' ')}{' '}
              … »
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                disabled={hintWordCount >= p.positions.length}
                onClick={() => setHintWordCount((prev) => prev + 1)}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-medium bg-jawad-gold/20 text-jawad-dark dark:text-jawad-gold hover:bg-jawad-gold/30 transition-colors"
              >
                <Lightbulb className="w-3 h-3" />
                كشف كلمة إضافية ({hintWordCount} مكشوفة)
              </button>
              <button
                onClick={() => setTasmeeViewMode('blind')}
                className="text-xs text-gray-500 hover:text-gray-800 dark:hover:text-gray-200 underline"
              >
                إخفاء مجددًا
              </button>
            </div>
          </div>
        ) : (
          <div className="font-quran text-3xl sm:text-4xl text-gray-900 dark:text-gray-100 leading-[3.5rem] sm:leading-[4.2rem] py-3">
            {p.items.map((v) => (
              <React.Fragment key={idOf(v)}>
                {v.v === 1 && <strong className="block text-base">{SURAHS_LIST[v.s - 1].name}</strong>}
                {v.text} ﴿{v.v}﴾{' '}
              </React.Fragment>
            ))}
          </div>
        )}

        {p.items.length > 1 && (
          <p className="mt-3 text-xs">الاستماع والمشاركة للآية الأولى من المقطع.</p>
        )}
        <div className="mt-6 pt-5 border-t border-gray-100 dark:border-gray-800 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={playReferenceAyah}
            disabled={isPlayingReference || recordingState.isRecording || studio.starting}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-jawad-primary/10 text-jawad-primary dark:text-jawad-gold hover:bg-jawad-primary/20 active:scale-95 transition-all cursor-pointer"
          >
            <Volume2
              className={`w-4 h-4 ${isPlayingReference ? 'animate-bounce text-jawad-gold' : ''}`}
            />
            {isPlayingReference
              ? 'جاري الاستماع للترتيل النموذجي...'
              : `استمع لترتيل الشيخ ${selectedReciter.name.split(' ')[1] || 'الحصري'}`}
          </button>

          <button
            onClick={() => setIsCopyModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-700 hover:border-jawad-gold active:scale-95 transition-all cursor-pointer shadow-2xs"
            title="خيارات متعددة لمشاركة ونسخ الآية الكريمة كنص أو بطاقة صورة"
          >
            <Share2 className="w-3.5 h-3.5 text-jawad-gold" />
            <span>مشاركة ونسخ الآية</span>
          </button>
        </div>
      </div>

      <label className="flex items-start gap-3 rounded-2xl p-4 bg-[#F8F7F2] text-[#162E29] border border-[#A8DCCC] cursor-pointer">
        <input
          type="checkbox"
          className="mt-1 h-5 w-5 shrink-0 accent-[#367765]"
          checked={studio.slow}
          disabled={locked || !!studio.result.length}
          onChange={(e) => studio.setSlow(e.target.checked)}
        />
        <span>
          <strong>القراءة المتأنية · تجريبي</strong>
          <span className="block text-sm mt-1">
            لو بتقف كتير بين الكلمات، هنختصر السكوت الطويل ونرفع الصوت الخافت وقت التحليل بعد التسجيل.
            هتسمع تسجيلك زي ما هو.
          </span>
        </span>
      </label>
      {/* Recording Studio & Audio Controls */}
      <div className="p-6 rounded-3xl bg-white dark:bg-jawad-nightCard border border-jawad-sage/15 dark:border-jawad-nightBorder shadow-soft space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Mic className="w-5 h-5 text-jawad-primary dark:text-jawad-gold" />
            <h3 className="font-bold text-base text-gray-900 dark:text-gray-100">
              تسجيل المقطع · حتى ٦ دقائق
            </h3>
          </div>

          <div className="text-xs font-mono text-gray-500 dark:text-gray-400">
            {recordingState.isRecording ? (
              <span className="text-red-500 font-bold animate-pulse">
                جاري تسجيل التسميع: {recordingState.durationSeconds.toFixed(1)} ث
              </span>
            ) : recordingState.audioBlob ? (
              <span className="text-emerald-600 dark:text-emerald-400">
                تم تسجيل التسميع بنجاح ({recordingState.durationSeconds.toFixed(1)} ث)
              </span>
            ) : (
              'الميكروفون في وضع الاستعداد للتسميع'
            )}
          </div>
        </div>

        {/* Live Audio Visualizer */}
        <AudioVisualizer
          analyser={recordingService.getAnalyser()}
          isRecording={recordingState.isRecording}
        />

        {/* Permission Error notice if any */}
        {recordingState.permissionError && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 text-xs text-red-700 dark:text-red-300">
            {recordingState.permissionError}
          </div>
        )}

        {/* Recording action buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          {/* Main Record / Stop Button */}
          <button
            disabled={studio.starting || studio.busy || isPlayingReference}
            onClick={studio.toggle}
            className={`inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl font-bold text-sm shadow-md transition-all active:scale-95 ${
              recordingState.isRecording
                ? 'bg-red-600 hover:bg-red-700 text-white animate-pulse'
                : 'bg-[#A8DCCC] text-[#162E29]'
            }`}
          >
            {recordingState.isRecording ? (
              <>
                <Square className="w-5 h-5" />
                إنهاء التسميع
              </>
            ) : (
              <>
                <Mic className="w-5 h-5" />
                {recordingState.audioBlob ? 'إعادة التسميع من جديد' : 'ابدأ التسميع الصوتي الآن'}
              </>
            )}
          </button>

          {/* Listen to User Recording */}
          {recordingState.audioUrl && !recordingState.isRecording && (
            <audio ref={playback} src={recordingState.audioUrl} controls className="h-10 rounded-xl" />
          )}

          {/* Clear Recording */}
          {recordingState.audioBlob && !recordingState.isRecording && (
            <button
              onClick={() => {
                studio.clear();
              }}
              className="p-3 rounded-xl border border-gray-200 dark:border-gray-800 text-gray-500 hover:text-red-600 hover:bg-gray-50 dark:hover:bg-jawad-nightSurface transition-colors text-xs flex items-center gap-1.5"
              title="حذف التسجيل"
            >
              <RotateCcw className="w-4 h-4" />
              حذف
            </button>
          )}
        </div>

        <button
          disabled={
            !recordingState.audioBlob ||
            studio.busy ||
            studio.status !== 'ready' ||
            !!studio.result.length
          }
          className="w-full p-3 rounded-xl text-[#162E29] bg-[#A8DCCC] font-bold disabled:opacity-50"
          onClick={() => studio.evaluate()}
        >
          {studio.busy ? 'جارٍ التحليل على خادم جود…' : 'إرسال التسجيل لمراجعة كلمات التسميع'}
        </button>
        {recordingState.audioBlob && !studio.result.length && studio.status === 'ready' && (
          <div className="space-y-2 text-sm">
            <button
              disabled={studio.busy}
              className="w-full py-2 rounded-xl border border-[#74B6A3]"
              onClick={() => studio.evaluate(true)}
            >
              إرسال التسجيل للبحث عن آية · ٣ كلمات متتالية على الأقل
            </button>
            {studio.hits.length > 0 && (
              <p>أول النتائج · اختيار آية يبدأ جلسة جديدة ويحذف التسجيل الحالي.</p>
            )}
            {studio.hits.map((v) => (
              <button key={idOf(v)} className="block w-full text-right p-2" onClick={() => open(v)}>
                {title(v)} · {v.text.slice(0, 75)}
                {v.text.length > 75 ? '…' : ''}
              </button>
            ))}
          </div>
        )}
        {studio.error && recordingState.audioBlob && (
          <p role="alert" className="text-amber-800 dark:text-amber-300">
            {studio.error}
          </p>
        )}
      </div>
      {studio.result.length > 0 && (
        <section aria-live="polite" className="rounded-2xl p-5 bg-[#F8F7F2] text-[#162E29] space-y-4">
          <h3 className="font-bold">مراجعة الكلمات · {caption}</h3>
          <p>
            تطابقت {studio.result.filter((r) => r.kind === 'match').length} من {p.positions.length} كلمة
            في النص دون تقييم الحركات. المواضع غير الواضحة لا تُحسب أخطاء.
          </p>
          {studio.result.some((r) => r.kind === 'corrected') && (
            <p className="p-3 bg-[#DCF5EC] rounded-xl">
              استدراك محتمل · رجعت للكلمة الصحيحة، ولم نضف المحاولة الأولى لدفتر الأخطاء.
            </p>
          )}
          {studio.switches.map(({ source, target, index }) => (
            <section key={idOf(source)} className="p-4 rounded-xl bg-amber-50 space-y-2">
              <strong>ربما انتقلت لآية متشابهة عند الكلمة {index + 1}</strong>
              <p>
                المطلوب · {title(source)} <span className="font-quran text-xl">{source.text}</span>
              </p>
              <p>
                الآية المحتملة · {title(target)}{' '}
                <span className="font-quran text-xl">{target.text}</span>
              </p>
              <button className="underline" disabled={locked} onClick={() => open(source)}>
                أعد تسميع الآية المطلوبة
              </button>
            </section>
          ))}
          {compare && (
            <section className="p-4 rounded-xl bg-[#DCF5EC] space-y-3">
              <h4 className="font-bold">قارن الآيتين بعد التسميع</h4>
              {[p.items[0], compare].map((v) => (
                <p key={idOf(v)}>
                  {title(v)} · <span className="font-quran text-xl">{v.text}</span>
                </p>
              ))}
              <button className="underline" onClick={() => open(compare)}>
                سمّع الآية المشابهة
              </button>
            </section>
          )}
          <div className="flex flex-wrap gap-3">
            {studio.result.map((r, i) => (
              <div
                key={i}
                className={
                  'p-2 rounded-lg ' +
                  (r.kind === 'match'
                    ? 'bg-[#DCF5EC]'
                    : r.kind === 'uncertain'
                      ? 'bg-orange-100 text-orange-900'
                      : ['repeat', 'corrected'].includes(r.kind)
                        ? 'bg-gray-100'
                        : 'bg-red-100 text-red-900')
                }
              >
                {p.items.length > 1 && <span className="text-xs">{title(locate(p, r).verse)}</span>}
                <div className="font-quran text-2xl">{r.expected || r.heard?.text}</div>
                <div className="text-xs">{labels[r.kind]}</div>
                {r.heard && (
                  <button
                    type="button"
                    className="text-xs underline p-2"
                    onClick={() => {
                      const audio = playback.current;
                      if (audio && r.heard) {
                        audio.currentTime = Math.max(0, r.heard.start - 0.25);
                        void audio.play().catch(() => {});
                      }
                    }}
                  >
                    استمع من هنا
                  </button>
                )}
                {r.kind === 'changed' && <div className="text-sm">سمع المحرك «{r.heard?.text}»</div>}
              </div>
            ))}
          </div>
          <p className="text-xs">الملاحظات احتمالية. استمع لتسجيلك قبل اعتماد أي اختلاف.</p>
        </section>
      )}
      {/* Multiple Ayah Copy Choices Modal */}
      <AyahCopyModal
        isOpen={isCopyModalOpen}
        onClose={() => setIsCopyModalOpen(false)}
        target={
          currentAyah
            ? {
                surahNumber: selectedSurah,
                ayahNumber: selectedAyahNumber,
                surahName: surahMeta.name,
                textUthmani: currentAyah.textUthmani,
              }
            : null
        }
      />
    </div>
  );
};
