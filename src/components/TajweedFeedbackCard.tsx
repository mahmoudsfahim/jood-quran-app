import React, { useState } from 'react';
import { TajweedEvaluationSpot } from '../types';
import { CheckCircle2, AlertCircle, HelpCircle, Volume2, RotateCcw, Sparkles } from 'lucide-react';

interface TajweedFeedbackCardProps {
  spot: TajweedEvaluationSpot;
  onPracticeSpot?: (spot: TajweedEvaluationSpot) => void;
  referenceAudioUrl?: string;
}

export const TajweedFeedbackCard: React.FC<TajweedFeedbackCardProps> = ({
  spot,
  onPracticeSpot,
  referenceAudioUrl
}) => {
  const [isPlayingSample, setIsPlayingSample] = useState(false);

  const playSample = () => {
    if (!referenceAudioUrl && !spot.sampleAudioUrl) return;
    const url = spot.sampleAudioUrl || referenceAudioUrl;
    if (!url) return;

    const audio = new Audio(url);
    setIsPlayingSample(true);
    audio.play().catch(() => setIsPlayingSample(false));
    audio.onended = () => setIsPlayingSample(false);
    audio.onerror = () => setIsPlayingSample(false);
  };

  const isPronunciation = spot.category === 'letter_pronunciation';
  const confidencePercent = Math.round(spot.confidence * 100);

  return (
    <div
      className={`rounded-2xl p-5 border transition-all duration-200 ${
        spot.status === 'correct'
          ? 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-200/80 dark:border-emerald-800/40'
          : spot.status === 'uncertain'
          ? 'bg-amber-50/70 dark:bg-amber-950/20 border-amber-200/80 dark:border-amber-800/40'
          : 'bg-[#FCF8F2] dark:bg-[#1E2522] border-jawad-gold/40 shadow-soft'
      }`}
    >
      {/* Header: Word & Status */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3 pb-3 border-b border-gray-200/60 dark:border-gray-800">
        <div className="flex items-center gap-3">
          <span className="text-2xl font-quran text-jawad-dark dark:text-jawad-gold px-3 py-1 bg-white/80 dark:bg-jawad-nightCard rounded-xl border border-jawad-gold/20 shadow-sm">
            {spot.wordText}
          </span>
          <div>
            <h4 className="font-semibold text-base text-gray-900 dark:text-gray-100 flex items-center gap-1.5">
              {spot.ruleTitle}
            </h4>
            <span className="inline-block text-xs text-jawad-sage dark:text-jawad-goldLight">
              {isPronunciation ? 'مخارج الحروف وصحة النطق (موثوقية عالية)' : 'أحكام التجويد والصفات'}
            </span>
          </div>
        </div>

        {/* Status Badge */}
        <div className="flex items-center gap-2">
          {spot.status === 'correct' && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5" />
              أداء متقن
            </span>
          )}
          {spot.status === 'needs_attention' && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300">
              <AlertCircle className="w-3.5 h-3.5" />
              يحتاج مراجعة لطيفة
            </span>
          )}
          {spot.status === 'uncertain' && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300">
              <HelpCircle className="w-3.5 h-3.5" />
              تعذّر التقييم بدقة
            </span>
          )}

          {/* Confidence Indicator */}
          <span
            className={`text-xs px-2 py-0.5 rounded font-mono ${
              spot.confidence >= 0.90
                ? 'bg-emerald-100/70 text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-300'
                : spot.confidence >= 0.85
                ? 'bg-blue-100/70 text-blue-900 dark:bg-blue-900/40 dark:text-blue-300'
                : 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
            }`}
            title="درجة ثقة المحرك الصوتي في هذا الموضع"
          >
            ثقة {confidencePercent}%
          </span>
        </div>
      </div>

      {/* Uncertain notice or Detail Cards */}
      {spot.status === 'uncertain' ? (
        <div className="p-3.5 rounded-xl bg-amber-100/60 dark:bg-amber-950/40 border border-amber-300/40 text-sm text-amber-900 dark:text-amber-200 mb-3 flex items-start gap-2.5">
          <HelpCircle className="w-5 h-5 flex-shrink-0 text-amber-700 dark:text-amber-400 mt-0.5" />
          <p className="leading-relaxed">
            لم نتمكن من تقييم هذا الموضع بدقة؛ يُرجى الاستماع إلى المثال الصحيح المرفق أو عرضه على معلّم مؤهل للتحقق منه.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3 text-xs md:text-sm">
          {/* Expected */}
          <div className="p-3 rounded-xl bg-white/70 dark:bg-jawad-nightCard/60 border border-gray-200/50 dark:border-gray-800">
            <span className="font-semibold text-emerald-700 dark:text-emerald-400 block mb-1">
              الأداء النموذجي المتوقع:
            </span>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
              {spot.expectedSound}
            </p>
          </div>

          {/* Observed */}
          <div className="p-3 rounded-xl bg-white/70 dark:bg-jawad-nightCard/60 border border-gray-200/50 dark:border-gray-800">
            <span className="font-semibold text-gray-700 dark:text-gray-300 block mb-1">
              ما رصده المحرك:
            </span>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
              {spot.observedSound}
            </p>
          </div>
        </div>
      )}

      {/* Pedagogical Gentle Note */}
      <div className="p-3 rounded-xl bg-jawad-creamSoft/90 dark:bg-jawad-nightCard/40 border border-jawad-gold/20 mb-3 text-sm">
        <div className="flex items-start gap-2">
          <Sparkles className="w-4 h-4 text-jawad-gold flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-jawad-dark dark:text-gray-200 font-medium leading-relaxed">
              {spot.pedagogicalNote}
            </p>
            {spot.practiceTip && (
              <p className="text-xs text-jawad-sage dark:text-jawad-goldLight/80 mt-1 leading-normal">
                <span className="font-semibold">طريقة التدرّب:</span> {spot.practiceTip}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Actions: Listen to Reference Example & Re-practice Spot */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
        <button
          onClick={playSample}
          disabled={isPlayingSample}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-medium bg-jawad-primary text-white hover:bg-jawad-emerald active:scale-95 transition-all shadow-sm"
        >
          <Volume2 className={`w-3.5 h-3.5 ${isPlayingSample ? 'animate-bounce' : ''}`} />
          {isPlayingSample ? 'جاري الاستماع للنموذج...' : 'استمع للمثال الصحيح بصوت القارئ'}
        </button>

        {onPracticeSpot && (
          <button
            onClick={() => onPracticeSpot(spot)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-jawad-primary dark:text-jawad-gold border border-jawad-sage/30 hover:bg-jawad-lightSage/40 dark:hover:bg-jawad-nightSurface transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            أعد تسجيل هذا الموضع فقط
          </button>
        )}
      </div>
    </div>
  );
};
