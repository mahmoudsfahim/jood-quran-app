import React, { useEffect, useState } from 'react';
import { Home, BookOpen, Mic, GraduationCap, Award, Play, Pause, RotateCcw, RotateCw } from 'lucide-react';
import { audioPlayerService, AudioPlaybackState } from '../services/audioService';

interface BottomControlBarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
}

export const BottomControlBar: React.FC<BottomControlBarProps> = ({
  currentTab,
  onTabChange
}) => {
  const [playerState, setPlayerState] = useState<AudioPlaybackState>(audioPlayerService.getState());

  useEffect(() => {
    return audioPlayerService.subscribe((s) => {
      setPlayerState(s);
    });
  }, []);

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
    const speeds = [1.0, 1.25, 1.5, 0.75];
    const currentIndex = speeds.indexOf(playerState.playbackSpeed);
    const nextSpeed = speeds[(currentIndex + 1) % speeds.length];
    audioPlayerService.setSpeed(nextSpeed);
  };

  const navItems = [
    { id: 'home', label: 'الرئيسية', icon: Home },
    { id: 'mushaf', label: 'المصحف', icon: BookOpen },
    { id: 'practice', label: 'التسميع', icon: Mic, isCenter: true },
    { id: 'tajweed', label: 'التجويد', icon: GraduationCap },
    { id: 'progress', label: 'تقدمي', icon: Award },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 px-3 sm:px-4 pb-3 sm:pb-4 pointer-events-none">
      <div className="max-w-md sm:max-w-lg mx-auto pointer-events-auto flex flex-col gap-1.5">
        {/* Slim Horizontal Progress Slider Right Above Floating Bar */}
        <div className="bg-[#FAF8F2]/95 dark:bg-[#25211B]/95 backdrop-blur-md px-3 py-1.5 rounded-full border border-[#DDD1B4] dark:border-[#3B342B] shadow-sm flex items-center gap-2 text-[10px] font-mono text-gray-500 dark:text-gray-400">
          <button
            onClick={() => audioPlayerService.togglePlay()}
            className="w-5 h-5 rounded-full bg-[#85622C] text-white flex items-center justify-center flex-shrink-0"
            title={playerState.isPlaying ? 'إيقاف مؤقت' : 'استماع للتلاوة'}
          >
            {playerState.isPlaying ? <Pause className="w-2.5 h-2.5" /> : <Play className="w-2.5 h-2.5 ml-0.5" />}
          </button>
          
          <span>{formatTime(playerState.currentTime)}</span>
          <input
            type="range"
            min={0}
            max={playerState.duration || 1}
            step={0.1}
            value={playerState.currentTime}
            onChange={handleSeek}
            className="w-full h-1 bg-[#DDD1B4] dark:bg-[#3B342B] rounded-lg appearance-none cursor-pointer accent-[#85622C]"
          />
          <span>{formatTime(playerState.duration)}</span>

          {/* Speed Toggle Button */}
          <button
            onClick={cycleSpeed}
            className="px-1.5 py-0.5 rounded-full bg-[#FAF6EE] dark:bg-[#1E1B16] border border-[#DDD1B4] dark:border-[#3B342B] text-[#85622C] dark:text-[#DFCA8E] font-bold text-[9px] hover:bg-[#F6EED8] dark:hover:bg-[#31291E] transition-colors flex-shrink-0 cursor-pointer"
            title="التحكم بسرعة التلاوة (0.75x, 1x, 1.25x, 1.5x)"
          >
            {playerState.playbackSpeed}x
          </button>
        </div>

        {/* Rounded Antique Gold Floating Bar (#85622C) with 5 Balanced Icons */}
        <nav className="bg-[#85622C] text-white rounded-full px-2 py-1.5 shadow-floating border border-[#6F4F1E] flex items-center justify-around">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;

            if (item.isCenter) {
              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  className={`relative flex flex-col items-center justify-center -top-4 w-[60px] h-[60px] min-w-[60px] min-h-[60px] rounded-full shadow-lg transition-all ${
                    isActive
                      ? 'bg-[#C59B4B] text-[#1E1910] scale-105 border-2 border-[#FAF6EE] shadow-xl'
                      : 'bg-[#6F4F1E] text-white hover:bg-[#C59B4B] hover:text-[#1E1910] border-2 border-[#FAF6EE]'
                  }`}
                  title="جلسة تسميع القرآن الكريم"
                >
                  <Icon className="w-5 h-5 stroke-[2.3] mb-1" />
                  <span className="text-[10px] font-bold tracking-tight leading-none font-sans">
                    تسميع
                  </span>
                </button>
              );
            }

            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`flex flex-col items-center justify-center py-1 px-3 rounded-full transition-all text-xs ${
                  isActive
                    ? 'text-[#DFCA8E] font-bold scale-105'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
                <span className="text-[10px] mt-0.5 leading-none">{item.label}</span>
                {isActive && (
                  <span className="w-1 h-1 rounded-full bg-[#DFCA8E] mt-0.5"></span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};
