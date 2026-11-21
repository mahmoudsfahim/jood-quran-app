import React, { useEffect, useState } from 'react';
import { audioPlayerService, AudioPlaybackState } from '../services/audioService';
import { TRUSTED_RECITERS } from '../data/recitersData';
import { SURAHS_LIST } from '../data/surahsData';
import {
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Repeat,
  Volume2,
  Gauge,
  UserCheck
} from 'lucide-react';

interface AudioPlayerBarProps {
  onOpenReciterSelector?: () => void;
}

export const AudioPlayerBar: React.FC<AudioPlayerBarProps> = ({ onOpenReciterSelector }) => {
  const [state, setState] = useState<AudioPlaybackState>(audioPlayerService.getState());

  useEffect(() => {
    return audioPlayerService.subscribe((newState) => {
      setState(newState);
    });
  }, []);

  const surahMeta = SURAHS_LIST.find(s => s.number === state.surahNumber) || SURAHS_LIST[0];
  const reciter = TRUSTED_RECITERS.find(r => r.id === state.reciterId) || TRUSTED_RECITERS[0];

  const formatTime = (secs: number) => {
    if (isNaN(secs) || secs < 0) return '00:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    audioPlayerService.seek(val);
  };

  const cycleSpeed = () => {
    const speeds = [0.75, 1.0, 1.25];
    const nextIdx = (speeds.indexOf(state.playbackSpeed) + 1) % speeds.length;
    audioPlayerService.setSpeed(speeds[nextIdx]);
  };

  const cycleRepeat = () => {
    const modes: ('none' | 'single' | 'three_times')[] = ['none', 'single', 'three_times'];
    const nextIdx = (modes.indexOf(state.repeatMode as any) + 1) % modes.length;
    audioPlayerService.setRepeatMode(modes[nextIdx]);
  };

  const repeatLabels: Record<string, string> = {
    none: 'بلا تكرار',
    single: 'تكرار مستمر',
    three_times: 'تكرار 3 مرات',
    range: 'تكرار المقطع'
  };

  return (
    <aside aria-label="مشغل التلاوة الصوتية" className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-jawad-nightSurface/95 backdrop-blur-md border-t border-jawad-sage/20 dark:border-jawad-nightBorder shadow-soft-dark px-4 py-3 transition-colors">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Reciter and Surah Info */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-jawad-primary/10 dark:bg-jawad-gold/10 text-jawad-primary dark:text-jawad-gold flex items-center justify-center border border-jawad-sage/20">
              <Volume2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sm text-gray-900 dark:text-gray-100">
                  سورة {surahMeta.name} - الآية {state.ayahNumber}
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-jawad-gold/20 text-jawad-dark dark:text-jawad-gold font-medium">
                  {reciter.riwayah.split(' ')[0]} عن {reciter.riwayah.split(' ')[2] || 'عاصم'}
                </span>
              </div>
              <button
                onClick={onOpenReciterSelector}
                className="text-xs text-jawad-sage dark:text-jawad-goldLight/80 hover:underline flex items-center gap-1 mt-0.5"
              >
                <UserCheck className="w-3 h-3" />
                {reciter.name} ({reciter.style})
              </button>
            </div>
          </div>

          {/* Quick Repeat mode badge on mobile */}
          <button
            onClick={cycleRepeat}
            className="md:hidden text-xs px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-jawad-nightCard text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-800"
          >
            {repeatLabels[state.repeatMode]}
          </button>
        </div>

        {/* Center: Controls & Scrubber */}
        <div className="flex flex-col items-center w-full md:w-1/2 max-w-xl">
          <div className="flex items-center gap-4 mb-1">
            {/* Speed Control */}
            <button
              onClick={cycleSpeed}
              className="p-1.5 rounded-lg text-xs font-mono font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-jawad-nightCard transition-colors flex items-center gap-1"
              title="سرعة التلاوة"
            >
              <Gauge className="w-3.5 h-3.5 text-jawad-sage" />
              {state.playbackSpeed}x
            </button>

            {/* Rewind 5s */}
            <button
              onClick={() => audioPlayerService.skip(-5)}
              className="p-1.5 rounded-full text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-jawad-nightCard transition-colors"
              title="تأخير 5 ثوانٍ"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            {/* Play / Pause Primary Button */}
            <button
              onClick={() => audioPlayerService.togglePlay()}
              className="w-11 h-11 rounded-full bg-jawad-primary text-white flex items-center justify-center hover:bg-jawad-emerald active:scale-95 shadow-md transition-all"
              title={state.isPlaying ? 'إيقاف مؤقت' : 'تشغيل التلاوة'}
              aria-label={state.isPlaying ? 'إيقاف مؤقت' : 'تشغيل التلاوة'}
            >
              {state.isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
            </button>

            {/* Forward 5s */}
            <button
              onClick={() => audioPlayerService.skip(5)}
              className="p-1.5 rounded-full text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-jawad-nightCard transition-colors"
              title="تقديم 5 ثوانٍ"
            >
              <RotateCw className="w-4 h-4" />
            </button>

            {/* Repeat Mode */}
            <button
              onClick={cycleRepeat}
              className={`p-1.5 rounded-lg text-xs flex items-center gap-1 transition-colors ${
                state.repeatMode !== 'none'
                  ? 'bg-jawad-primary/10 dark:bg-jawad-gold/20 text-jawad-primary dark:text-jawad-gold font-medium'
                  : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-jawad-nightCard'
              }`}
              title="تكرار الآية للتدريب والحفظ"
            >
              <Repeat className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{repeatLabels[state.repeatMode]}</span>
            </button>
          </div>

          {/* Time Scrubber Slider */}
          <div className="w-full flex items-center gap-2.5 text-xs text-gray-500 dark:text-gray-400 font-mono">
            <span>{formatTime(state.currentTime)}</span>
            <input
              type="range"
              min={0}
              max={state.duration || 1}
              step={0.1}
              value={state.currentTime}
              onChange={handleSeek}
              className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-jawad-primary dark:accent-jawad-gold"
            />
            <span>{formatTime(state.duration)}</span>
          </div>
        </div>

        {/* Source & Authenticity Tag */}
        <div className="hidden lg:flex flex-col items-end text-right text-[11px] text-gray-400 dark:text-gray-500">
          <span>المصدر: مجمع الملك فهد / EveryAyah</span>
          <span className="text-jawad-sage/80 dark:text-jawad-gold/70">رواية حفص عن عاصم من طريق الشاطبية</span>
        </div>
      </div>
    </aside>
  );
};
