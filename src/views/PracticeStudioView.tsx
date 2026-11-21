import React, { useState, useEffect } from 'react';
import {
  Ayah,
  SurahMeta,
  RecitationEvaluationResult,
  TajweedEvaluationSpot,
  RiwayahName,
  TasmeeViewMode
} from '../types';
import { SURAHS_LIST } from '../data/surahsData';
import { quranApi } from '../services/quranApi';
import { audioPlayerService } from '../services/audioService';
import { recordingService, RecordingState } from '../services/recordingService';
import { tajweedEngine, TEST_CASES_PRESETS } from '../services/tajweedEngine';
import { storageService } from '../services/storageService';
import { AudioVisualizer } from '../components/AudioVisualizer';
import { TajweedFeedbackCard } from '../components/TajweedFeedbackCard';
import { AyahCopyModal } from '../components/AyahCopyModal';
import { getReciterAudioUrl, TRUSTED_RECITERS } from '../data/recitersData';
import {
  Mic,
  Square,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  ShieldCheck,
  Eye,
  EyeOff,
  HelpCircle,
  Award,
  Layers,
  FlaskConical,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  Info,
  BookOpen,
  Copy,
  Shuffle,
  Share2
} from 'lucide-react';

interface PracticeStudioViewProps {
  initialSurah?: number;
  initialAyah?: number;
}

export const PracticeStudioView: React.FC<PracticeStudioViewProps> = ({
  initialSurah = 1,
  initialAyah = 7
}) => {
  const [selectedSurah, setSelectedSurah] = useState<number>(initialSurah);
  const [selectedAyahNumber, setSelectedAyahNumber] = useState<number>(initialAyah);
  const [ayahsList, setAyahsList] = useState<Ayah[]>([]);
  const [currentAyah, setCurrentAyah] = useState<Ayah | null>(null);
  const [recordingState, setRecordingState] = useState<RecordingState>(recordingService.getState());
  const [evalMode, setEvalMode] = useState<'beginner' | 'advanced'>('advanced');
  const [tasmeeViewMode, setTasmeeViewMode] = useState<TasmeeViewMode>('blind');
  const [confidenceThreshold, setConfidenceThreshold] = useState<number>(0.85);
  const [selectedTestCase, setSelectedTestCase] = useState<string>('perfect');
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [evaluationResult, setEvaluationResult] = useState<RecitationEvaluationResult | null>(null);
  const [activeSpotForPractice, setActiveSpotForPractice] = useState<TajweedEvaluationSpot | null>(null);
  const [isPlayingReference, setIsPlayingReference] = useState<boolean>(false);
  const [hintWordCount, setHintWordCount] = useState<number>(1);
  const [activeQuizPrompt, setActiveQuizPrompt] = useState<string | null>(null);
  const [isCopyModalOpen, setIsCopyModalOpen] = useState<boolean>(false);

  // Settings
  const settings = storageService.getSettings();
  const selectedReciter = TRUSTED_RECITERS.find(r => r.id === settings.selectedReciterId) || TRUSTED_RECITERS[0];

  const QUIZ_PRESETS = [
    { surah: 1, ayah: 1, endAyah: 7, prompt: 'سَمِّع سورة الفاتحة كاملة عن ظهر قلب مع بيان المد اللازم الكلمي في «الضالين»' },
    { surah: 112, ayah: 1, endAyah: 4, prompt: 'سَمِّع سورة الإخلاص واحرص على قلقلة الدال عند الوقف في «أحد» و«الصمد» و«يولد»' },
    { surah: 113, ayah: 1, endAyah: 5, prompt: 'سَمِّع سورة الفلق واحرص على إخراج طرف اللسان في الذال «أعوذ» وقلقلة القاف' },
    { surah: 97, ayah: 1, endAyah: 5, prompt: 'سَمِّع سورة القدر واحرص على غنة النون المشددة وإخفاء النون في «أنزلناه»' },
    { surah: 108, ayah: 1, endAyah: 3, prompt: 'سَمِّع سورة الكوثر مع إظهار النون الساكنة قبل الحاء في «وانحر»' },
    { surah: 103, ayah: 1, endAyah: 3, prompt: 'سَمِّع سورة العصر واحرص على استعلاء وإطباق الصاد في «والعصر» وقلقلة الباء في «بالصبر»' }
  ];

  const handleStartRandomQuiz = () => {
    const randomChallenge = QUIZ_PRESETS[Math.floor(Math.random() * QUIZ_PRESETS.length)];
    setSelectedSurah(randomChallenge.surah);
    setSelectedAyahNumber(randomChallenge.ayah);
    setTasmeeViewMode('blind');
    setActiveQuizPrompt(randomChallenge.prompt);
    setEvaluationResult(null);
    recordingService.clearRecording();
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

  useEffect(() => {
    const unsub = recordingService.subscribe(setRecordingState);
    return unsub;
  }, []);

  useEffect(() => {
    loadSurahAyahs(selectedSurah);
  }, [selectedSurah]);

  const loadSurahAyahs = async (sNum: number) => {
    try {
      const ayahs = await quranApi.getAyahs(sNum);
      setAyahsList(ayahs);
      const found = ayahs.find(a => a.numberInSurah === selectedAyahNumber);
      if (found) {
        setCurrentAyah(found);
      } else if (ayahs.length > 0) {
        setCurrentAyah(ayahs[0]);
        setSelectedAyahNumber(ayahs[0].numberInSurah);
      } else {
        setCurrentAyah(null);
      }
    } catch (e) {
      console.error('Failed to load ayahs in studio', e);
    }
  };

  const handleSelectAyahNumber = (ayahNum: number) => {
    setSelectedAyahNumber(ayahNum);
    const found = ayahsList.find(a => a.numberInSurah === ayahNum);
    setCurrentAyah(found || null);
    setEvaluationResult(null);
    setActiveSpotForPractice(null);
    recordingService.clearRecording();
  };

  const playReferenceAyah = () => {
    if (!currentAyah) return;
    const url = getReciterAudioUrl(selectedReciter.id, selectedSurah, currentAyah.numberInSurah);
    const audio = new Audio(url);
    setIsPlayingReference(true);
    audio.play().catch(() => setIsPlayingReference(false));
    audio.onended = () => setIsPlayingReference(false);
    audio.onerror = () => setIsPlayingReference(false);
  };

  const handleToggleRecord = async () => {
    if (recordingState.isRecording) {
      recordingService.stopRecording();
    } else {
      setEvaluationResult(null);
      await recordingService.startRecording();
    }
  };

  const handleEvaluateRecitation = async () => {
    if (!currentAyah) return;
    setIsEvaluating(true);

    try {
      const result = await tajweedEngine.evaluateRecitation({
        audioBlob: recordingState.audioBlob,
        ayah: currentAyah,
        surahName: surahMeta.name,
        riwayah: selectedReciter.riwayah as RiwayahName,
        mode: evalMode,
        tasmeeViewMode: tasmeeViewMode,
        confidenceThreshold: confidenceThreshold,
        testCaseKey: selectedTestCase
      });

      setEvaluationResult(result);
      storageService.recordEvaluation(result);
    } catch (e) {
      console.error('Evaluation failed', e);
    } finally {
      setIsEvaluating(false);
    }
  };

  const surahMeta: SurahMeta = SURAHS_LIST.find(s => s.number === selectedSurah) || SURAHS_LIST[0];

  // Helper for first word hint
  const getFirstWord = (text?: string) => {
    if (!text) return '';
    return text.trim().split(/\s+/)[0] || '';
  };

  return (
    <div className="space-y-6 animate-fadeIn max-w-4xl mx-auto pb-28">
      {/* Top Banner: Tasmee Ethos and Disclaimer */}
      <section className="p-4 rounded-2xl bg-amber-50/90 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/40 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
        <ShieldCheck className="w-5 h-5 flex-shrink-0 text-amber-700 dark:text-amber-400 mt-0.5" />
        <div className="leading-relaxed">
          <strong>ميثاق التسميع والتحفيظ:</strong> صُمم هذا الاستوديو خصيصًا لمن **يحفظ القرآن الكريم بالتجويد** ويريد **تسميع تلاوته غيبيًا** ليصحح له المحرك كلاً من **صحة الحفظ** و**أحكام التجويد ومخارج الحروف**. «التصحيح الآلي مساعد استذكاري وتعليمي، ومراجعة معلّم مؤهل تظل مهمة وأساسية».
        </div>
      </section>

      {/* Surah & Ayah Selector Bar */}
      <div className="p-5 rounded-2xl bg-white dark:bg-jawad-nightCard border border-jawad-sage/15 dark:border-jawad-nightBorder shadow-soft flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          {/* Surah dropdown */}
          <div>
            <label className="block text-[11px] text-gray-500 dark:text-gray-400 mb-1">
              السورة المراد تسميعها:
            </label>
            <select
              value={selectedSurah}
              onChange={(e) => {
                setSelectedSurah(Number(e.target.value));
                setSelectedAyahNumber(1);
                setEvaluationResult(null);
                recordingService.clearRecording();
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
              onChange={(e) => handleSelectAyahNumber(Number(e.target.value))}
              className="text-xs font-semibold py-2 px-3 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-jawad-nightSurface text-gray-800 dark:text-gray-100 focus:outline-none"
            >
              {ayahsList.map((a) => (
                <option key={a.numberInSurah} value={a.numberInSurah}>
                  الآية {a.numberInSurah}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Level Mode: Beginner vs Advanced & Quiz Button */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleStartRandomQuiz}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-jawad-primary text-white hover:bg-jawad-emerald active:scale-95 transition-all shadow-xs"
            title="اختبار عشوائي للحفظ من مواضع مختلفة"
          >
            <Shuffle className="w-3.5 h-3.5 text-jawad-gold" />
            امتحان تسميع عشوائي
          </button>

          <div className="flex items-center p-1 rounded-xl bg-gray-100 dark:bg-jawad-nightSurface border border-gray-200 dark:border-gray-800 text-xs">
            <button
              onClick={() => setEvalMode('beginner')}
              className={`px-3 py-1 rounded-lg transition-colors ${
                evalMode === 'beginner'
                  ? 'bg-white dark:bg-jawad-nightCard text-jawad-primary dark:text-jawad-gold font-bold shadow-xs'
                  : 'text-gray-600 dark:text-gray-400'
              }`}
            >
              مبتدئ (سلامة الحركات)
            </button>
            <button
              onClick={() => setEvalMode('advanced')}
              className={`px-3 py-1 rounded-lg transition-colors ${
                evalMode === 'advanced'
                  ? 'bg-white dark:bg-jawad-nightCard text-jawad-primary dark:text-jawad-gold font-bold shadow-xs'
                  : 'text-gray-600 dark:text-gray-400'
              }`}
            >
              متقدم (التجويد التام)
            </button>
          </div>
        </div>
      </div>

      {/* Active Quiz Banner if triggered */}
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
            onClick={() => setActiveQuizPrompt(null)}
            className="text-[11px] text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 underline flex-shrink-0"
          >
            إنهاء الامتحان
          </button>
        </div>
      )}

      {/* Tasmee' Memorization Display Mode Switcher (اختبار الحفظ الغيبي) */}
      <div className="p-4 rounded-2xl bg-jawad-lightSage/30 dark:bg-jawad-nightSurface border border-jawad-sage/20 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-jawad-gold" />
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
            onClick={handlePrevAyah}
            disabled={selectedAyahNumber <= 1}
            className="px-3 py-1.5 rounded-xl text-xs font-medium border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-jawad-nightSurface disabled:opacity-30 transition-colors"
          >
            ← الآية السابقة
          </button>

          <div className="inline-block px-4 py-1 rounded-full bg-jawad-gold/15 text-jawad-dark dark:text-jawad-gold text-xs font-mono">
            سورة {surahMeta.name} • الآية {selectedAyahNumber} من {ayahsList.length} • رواية {selectedReciter.riwayah.split(' ')[0]}
          </div>

          <button
            onClick={handleNextAyah}
            disabled={selectedAyahNumber >= ayahsList.length}
            className="px-3 py-1.5 rounded-xl text-xs font-medium border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-jawad-nightSurface disabled:opacity-30 transition-colors"
          >
            الآية التالية →
          </button>
        </div>

        {/* Render text based on Tasmee Mode */}
        {tasmeeViewMode === 'blind' ? (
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
              « {currentAyah?.textUthmani.trim().split(/\s+/).slice(0, hintWordCount).join(' ')} . . . ﴿{selectedAyahNumber}﴾ »
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                onClick={() => setHintWordCount(prev => prev + 1)}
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
            {currentAyah?.textUthmani}
            <span className="font-quran text-2xl text-jawad-gold mx-2 select-none">
              ﴿{selectedAyahNumber}﴾
            </span>
          </div>
        )}

        {/* Listen to Master Reciter & Copy Verse Options */}
        <div className="mt-6 pt-5 border-t border-gray-100 dark:border-gray-800 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={playReferenceAyah}
            disabled={isPlayingReference}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-jawad-primary/10 text-jawad-primary dark:text-jawad-gold hover:bg-jawad-primary/20 active:scale-95 transition-all cursor-pointer"
          >
            <Volume2 className={`w-4 h-4 ${isPlayingReference ? 'animate-bounce text-jawad-gold' : ''}`} />
            {isPlayingReference ? 'جاري الاستماع للترتيل النموذجي...' : `استمع لترتيل الشيخ ${selectedReciter.name.split(' ')[1] || 'الحصري'}`}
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

      {/* Recording Studio & Audio Controls */}
      <div className="p-6 rounded-3xl bg-white dark:bg-jawad-nightCard border border-jawad-sage/15 dark:border-jawad-nightBorder shadow-soft space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Mic className="w-5 h-5 text-jawad-primary dark:text-jawad-gold" />
            <h3 className="font-bold text-base text-gray-900 dark:text-gray-100">
              تسميع تلاوتك بصوتك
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
            onClick={handleToggleRecord}
            className={`inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl font-bold text-sm shadow-md transition-all active:scale-95 ${
              recordingState.isRecording
                ? 'bg-red-600 hover:bg-red-700 text-white animate-pulse'
                : 'bg-jawad-primary hover:bg-jawad-emerald text-white'
            }`}
          >
            {recordingState.isRecording ? (
              <>
                <Square className="w-5 h-5" />
                إنهاء التسميع
              </>
            ) : (
              <>
                <Mic className="w-5 h-5 text-jawad-gold" />
                {recordingState.audioBlob ? 'إعادة التسميع من جديد' : 'ابدأ التسميع الصوتي الآن'}
              </>
            )}
          </button>

          {/* Listen to User Recording */}
          {recordingState.audioUrl && !recordingState.isRecording && (
            <audio
              src={recordingState.audioUrl}
              controls
              className="h-10 rounded-xl"
            />
          )}

          {/* Clear Recording */}
          {recordingState.audioBlob && !recordingState.isRecording && (
            <button
              onClick={() => {
                recordingService.clearRecording();
                setEvaluationResult(null);
              }}
              className="p-3 rounded-xl border border-gray-200 dark:border-gray-800 text-gray-500 hover:text-red-600 hover:bg-gray-50 dark:hover:bg-jawad-nightSurface transition-colors text-xs flex items-center gap-1.5"
              title="حذف التسجيل"
            >
              <RotateCcw className="w-4 h-4" />
              حذف
            </button>
          )}
        </div>

        {/* Start Automated Evaluation Button */}
        <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-gray-500 dark:text-gray-400">
            سيقوم المحرك بفحص **صحة الحفظ** أولاً، ثم **أحكام التجويد ومخارج الحروف**.
          </div>

          <button
            onClick={handleEvaluateRecitation}
            disabled={isEvaluating}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-jawad-gold text-jawad-dark font-bold text-sm hover:bg-jawad-goldLight active:scale-95 transition-all shadow-md disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            {isEvaluating ? 'جاري فحص الحفظ وأحكام التجويد...' : 'تصحيح التسميع واستخراج الملاحظات'}
          </button>
        </div>
      </div>

      {/* Preset Testing Playground for Tasmee' Verification */}
      <div className="p-4 rounded-2xl bg-gray-50 dark:bg-jawad-nightSurface border border-gray-200 dark:border-gray-800 text-xs">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2 font-semibold text-gray-700 dark:text-gray-300">
            <FlaskConical className="w-4 h-4 text-jawad-gold" />
            حالات اختبار التسميع المعيارية (محاكاة سيناريوهات الحفظ والتجويد):
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded bg-jawad-gold/20 text-jawad-dark dark:text-jawad-gold font-medium">
            اختبار فوري
          </span>
        </div>
        <p className="text-gray-500 dark:text-gray-400 mb-3 text-[11px]">
          جرّب الحالات المختلفة لترى كيف يتعامل المحرك مع الحفظ المتقن، أو نسيان كلمة، أو تقصير المد، أو ترك القلقلة:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
          {TEST_CASES_PRESETS.map((tc) => (
            <button
              key={tc.id}
              onClick={() => {
                setSelectedTestCase(tc.id);
                setTimeout(() => handleEvaluateRecitation(), 100);
              }}
              className={`p-2.5 rounded-xl text-right border transition-all ${
                selectedTestCase === tc.id
                  ? 'border-jawad-primary dark:border-jawad-gold bg-white dark:bg-jawad-nightCard shadow-xs font-semibold'
                  : 'border-gray-200 dark:border-gray-800/80 hover:bg-white dark:hover:bg-jawad-nightCard text-gray-600 dark:text-gray-400'
              }`}
            >
              <div className="text-xs text-gray-900 dark:text-gray-100 font-medium">
                {tc.title}
              </div>
              <div className="text-[10px] text-gray-400 mt-0.5 line-clamp-1">
                {tc.description}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Dual Evaluation Results: Memorization (الحفظ) + Tajweed (التجويد) */}
      {evaluationResult && (
        <section className="space-y-5 animate-fadeIn">
          {/* Main Tasmee Score Dashboard */}
          <div className="p-6 rounded-3xl bg-white dark:bg-jawad-nightCard border-2 border-jawad-sage/20 dark:border-jawad-nightBorder shadow-soft">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-5 border-b border-gray-100 dark:border-gray-800">
              <div>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-jawad-primary/10 dark:bg-jawad-gold/15 text-jawad-primary dark:text-jawad-gold font-mono font-medium">
                  {evaluationResult.engineName} ({evaluationResult.engineVersion})
                </span>
                <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mt-2">
                  تقرير تسميع: {evaluationResult.surahName} - الآية {evaluationResult.ayahNumber}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  رواية {evaluationResult.riwayah} • وضع التسميع: {evaluationResult.tasmeeViewMode === 'blind' ? 'غيبي عن ظهر قلب' : evaluationResult.tasmeeViewMode === 'hint' ? 'تلميح' : 'قراءة معلنة'}
                </p>
              </div>

              {/* Overall Combined Score Badge */}
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-jawad-primary to-jawad-emerald text-white flex flex-col items-center justify-center shadow-md">
                  <span className="font-mono text-2xl font-bold leading-none">
                    {evaluationResult.overallScore}%
                  </span>
                  <span className="text-[9px] text-emerald-200 mt-1">معدل التسميع</span>
                </div>
              </div>
            </div>

            {/* Tri-Pillar Scores: 1. Memorization, 2. Pronunciation, 3. Tajweed Rules */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-5">
              {/* Pillar 1: Memorization Integrity (صحة الحفظ) */}
              <div className="p-4 rounded-2xl bg-blue-50/60 dark:bg-blue-950/20 border border-blue-200/60 dark:border-blue-800/40">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-semibold text-blue-900 dark:text-blue-200 flex items-center gap-1">
                    <Award className="w-3.5 h-3.5" />
                    صحة الحفظ والاستذكار
                  </span>
                  <span className="font-mono font-bold text-blue-700 dark:text-blue-400">
                    {evaluationResult.memorizationScore}%
                  </span>
                </div>
                <div className="w-full h-2 bg-blue-200/70 dark:bg-blue-900/60 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600 rounded-full"
                    style={{ width: `${evaluationResult.memorizationScore}%` }}
                  />
                </div>
                <p className="text-[10px] text-blue-800/80 dark:text-blue-300/80 mt-2">
                  تسميع النص كاملًا دون سقطات أو تقديم وتأخير
                </p>
              </div>

              {/* Pillar 2: Letter Pronunciation & Makharij */}
              <div className="p-4 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-800/40">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-semibold text-emerald-900 dark:text-emerald-200 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    مخارج الحروف وصحة النطق
                  </span>
                  <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                    {evaluationResult.accuracyPronunciationScore}%
                  </span>
                </div>
                <div className="w-full h-2 bg-emerald-200/70 dark:bg-emerald-900/60 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 rounded-full"
                    style={{ width: `${evaluationResult.accuracyPronunciationScore}%` }}
                  />
                </div>
                <p className="text-[10px] text-emerald-800/80 dark:text-emerald-300/80 mt-2">
                  سلامة الحركات ونطق الذال والثاء والصاد
                </p>
              </div>

              {/* Pillar 3: Tajweed Attributes & Rules */}
              <div className="p-4 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-800/40">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-semibold text-amber-900 dark:text-amber-200 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    أحكام التجويد والصفات
                  </span>
                  <span className="font-mono font-bold text-amber-700 dark:text-amber-400">
                    {evaluationResult.accuracyTajweedScore}%
                  </span>
                </div>
                <div className="w-full h-2 bg-amber-200/70 dark:bg-amber-900/60 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-600 rounded-full"
                    style={{ width: `${evaluationResult.accuracyTajweedScore}%` }}
                  />
                </div>
                <p className="text-[10px] text-amber-800/80 dark:text-amber-300/80 mt-2">
                  مقادير المدود والغُنَن ومراتب القلقلة
                </p>
              </div>
            </div>

            {/* Memorization Coach Note */}
            <div className="mt-4 p-3.5 rounded-xl bg-jawad-creamSoft dark:bg-jawad-nightSurface border border-jawad-gold/30 text-xs flex items-start gap-2.5">
              <Lightbulb className="w-4 h-4 text-jawad-gold flex-shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <strong className="text-gray-900 dark:text-gray-100 block mb-0.5">
                  ملاحظة موجّه الحفظ:
                </strong>
                <p className="text-gray-700 dark:text-gray-300">
                  {evaluationResult.memorizationNote}
                </p>
              </div>
            </div>
          </div>

          {/* Word-by-Word Tasmee' Breakdown */}
          {evaluationResult.wordsEvaluation && (
            <div className="p-6 rounded-3xl bg-white dark:bg-jawad-nightCard border border-jawad-sage/15 dark:border-jawad-nightBorder shadow-soft space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-sm text-gray-900 dark:text-gray-100 flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-jawad-gold" />
                  تحليل كلمات الآية المسمّعة بالتجويد:
                </h4>
                <div className="flex items-center gap-2 text-[10px]">
                  <span className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span> حفظ وتجويد متقن
                  </span>
                  <span className="flex items-center gap-1 text-amber-700 dark:text-amber-400">
                    <span className="w-2 h-2 rounded-full bg-amber-500"></span> تنبيه تجويدي
                  </span>
                </div>
              </div>

              {/* Words row */}
              <div className="p-4 rounded-2xl bg-gray-50 dark:bg-jawad-nightSurface flex flex-wrap items-center justify-center gap-2">
                {evaluationResult.wordsEvaluation.map((we, idx) => (
                  <div
                    key={idx}
                    className={`px-3 py-2 rounded-xl text-center border font-quran text-xl transition-all ${
                      we.tajweedStatus === 'needs_attention'
                        ? 'bg-amber-100/80 dark:bg-amber-950/40 border-amber-300 text-amber-950 dark:text-amber-200'
                        : we.memorizationStatus === 'hesitated'
                        ? 'bg-blue-100/80 dark:bg-blue-950/40 border-blue-300 text-blue-950 dark:text-blue-200'
                        : 'bg-white dark:bg-jawad-nightCard border-emerald-200/80 text-emerald-950 dark:text-emerald-200'
                    }`}
                  >
                    <span>{we.wordText}</span>
                    <span className="block text-[9px] font-sans text-gray-500 dark:text-gray-400 mt-0.5">
                      {we.tajweedStatus === 'needs_attention'
                        ? 'مراجعة تجويد'
                        : we.memorizationStatus === 'hesitated'
                        ? 'تردد استذكار'
                        : 'سليم'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Granular Tajweed Feedback Cards List */}
          <div className="space-y-3">
            <h4 className="font-bold text-base text-gray-900 dark:text-gray-100 flex items-center gap-2">
              <Layers className="w-4 h-4 text-jawad-gold" />
              ملاحظات التجويد والمخارج التفصيلية أثناء التسميع ({evaluationResult.spots.length} موضعًا):
            </h4>

            {evaluationResult.spots.map((spot) => (
              <TajweedFeedbackCard
                key={spot.id}
                spot={spot}
                referenceAudioUrl={getReciterAudioUrl(selectedReciter.id, selectedSurah, selectedAyahNumber)}
                onPracticeSpot={(targetSpot) => {
                  setActiveSpotForPractice(targetSpot);
                  window.scrollTo({ top: 300, behavior: 'smooth' });
                }}
              />
            ))}
          </div>
        </section>
      )}

      {/* Multiple Ayah Copy Choices Modal */}
      <AyahCopyModal
        isOpen={isCopyModalOpen}
        onClose={() => setIsCopyModalOpen(false)}
        target={currentAyah ? {
          surahNumber: selectedSurah,
          ayahNumber: selectedAyahNumber,
          surahName: surahMeta.name,
          textUthmani: currentAyah.textUthmani
        } : null}
      />
    </div>
  );
};
