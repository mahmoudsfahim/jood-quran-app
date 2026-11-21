import React, { useState } from 'react';
import { Reciter } from '../types';
import { TRUSTED_RECITERS } from '../data/recitersData';
import { IslamicStarBadge } from './IslamicStarBadge';
import { X, Check, Volume2, ShieldCheck, Award } from 'lucide-react';

interface ReciterModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedReciterId: string;
  onSelectReciter: (reciter: Reciter) => void;
}

export const ReciterModal: React.FC<ReciterModalProps> = ({
  isOpen,
  onClose,
  selectedReciterId,
  onSelectReciter
}) => {
  const [filterStyle, setFilterStyle] = useState<string>('all');

  if (!isOpen) return null;

  const filteredReciters = filterStyle === 'all'
    ? TRUSTED_RECITERS
    : TRUSTED_RECITERS.filter(r => r.style === filterStyle);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fadeIn select-none">
      <div className="relative w-full max-w-lg rounded-[24px] bg-[#FAF8F2] dark:bg-[#1E1B16] border border-[#DDD1B4] dark:border-[#3B342B] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Modal Top Bar */}
        <div className="p-4 sm:p-5 bg-[#85622C] text-white flex items-center justify-between border-b border-[#6F4F1E]">
          <div className="flex items-center gap-2.5">
            <Award className="w-5 h-5 text-[#DFCA8E]" />
            <div>
              <h3 className="font-bold text-base text-white leading-tight">
                اختيار القارئ المعتمد والرواية
              </h3>
              <p className="text-[11px] text-[#DFCA8E] leading-none mt-0.5">
                أئمة القراءة الموثوقين بالسند المتصل
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4 stroke-[2]" />
          </button>
        </div>

        {/* Pill-shaped Segmented Tabs */}
        <div className="p-3 bg-[#F6F0DF] dark:bg-[#25211B] border-b border-[#DDD1B4] dark:border-[#3B342B] flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-[#85622C] dark:text-[#DFCA8E]">
            نوع التلاوة:
          </span>
          <div className="flex items-center p-1 rounded-full bg-[#E8DAB2]/60 dark:bg-[#2F2922] border border-[#DDD1B4] dark:border-[#3B342B] text-xs">
            <button
              onClick={() => setFilterStyle('all')}
              className={`px-3 py-1 rounded-full font-bold transition-all ${
                filterStyle === 'all'
                  ? 'bg-[#85622C] text-white shadow-xs'
                  : 'text-[#2A241A] dark:text-[#F4EEDF]'
              }`}
            >
              الكل ({TRUSTED_RECITERS.length})
            </button>
            <button
              onClick={() => setFilterStyle('مرتل')}
              className={`px-3 py-1 rounded-full font-bold transition-all ${
                filterStyle === 'مرتل'
                  ? 'bg-[#85622C] text-white shadow-xs'
                  : 'text-[#2A241A] dark:text-[#F4EEDF]'
              }`}
            >
              المصحف المرتل
            </button>
            <button
              onClick={() => setFilterStyle('معلم')}
              className={`px-3 py-1 rounded-full font-bold transition-all ${
                filterStyle === 'معلم'
                  ? 'bg-[#85622C] text-white shadow-xs'
                  : 'text-[#2A241A] dark:text-[#F4EEDF]'
              }`}
            >
              المصحف المعلم
            </button>
          </div>
        </div>

        {/* Riwayah clarification */}
        <div className="px-4 py-2 bg-[#F6EED8] dark:bg-[#85622C]/20 border-b border-[#DDD1B4] dark:border-[#3B342B] text-[11px] text-[#2A241A] dark:text-[#DFCA8E] leading-relaxed text-right">
          جميع التسجيلات مضبوطة بدقة على <strong>رواية حفص عن عاصم من طريق الشاطبية</strong> بإشراف لجان مراجعة المصاحف الرسمية.
        </div>

        {/* Clean list cards with geometric 8-pointed star badge */}
        <div className="p-3 sm:p-4 overflow-y-auto space-y-2.5">
          {filteredReciters.map((r, idx) => {
            const isSelected = r.id === selectedReciterId;
            return (
              <div
                key={r.id}
                onClick={() => {
                  onSelectReciter(r);
                  onClose();
                }}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[#85622C] bg-[#F6EED8] dark:bg-[#2C261F] shadow-xs'
                    : 'border-[#DDD1B4] dark:border-[#3B342B] bg-white dark:bg-[#25211B] hover:bg-[#F6EED8]/40'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    {/* Geometric 8-pointed star badge for numbering */}
                    <div className="flex-shrink-0 mt-0.5">
                      <IslamicStarBadge number={idx + 1} size="md" active={isSelected} />
                    </div>

                    <div>
                      <h4 className="font-bold text-sm text-[#2A241A] dark:text-[#F4EEDF] flex items-center gap-2">
                        {r.name}
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#E8DAB2] text-[#2A241A] font-bold">
                          {r.style}
                        </span>
                      </h4>
                      <p className="text-xs text-[#85622C] dark:text-[#DFCA8E] font-medium mt-0.5">
                        {r.riwayah}
                      </p>
                      {r.bio && (
                        <p className="text-xs text-gray-600 dark:text-gray-300 mt-1.5 leading-relaxed">
                          {r.bio}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex-shrink-0 flex items-center gap-1.5">
                    {isSelected ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#85622C] text-white text-xs font-bold shadow-xs">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                        المحدد
                      </span>
                    ) : (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectReciter(r);
                          onClose();
                        }}
                        className="px-3 py-1 rounded-full text-xs font-bold text-[#85622C] dark:text-[#DFCA8E] hover:bg-[#85622C]/10 transition-colors"
                      >
                        اختيار
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Modal Footer */}
        <div className="p-3.5 bg-[#F6F0DF] dark:bg-[#25211B] border-t border-[#DDD1B4] dark:border-[#3B342B] flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#85622C] dark:text-[#DFCA8E]" />
            <span>مصدر التسجيلات: EveryAyah ومجمع الملك فهد</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-full text-xs font-bold bg-[#85622C] text-white hover:bg-[#6F4F1E] transition-colors"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
