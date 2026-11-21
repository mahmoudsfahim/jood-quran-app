import React from 'react';
import { X, Sparkles, BookOpen, Info } from 'lucide-react';
import { TAJWEED_RULES_CATALOG } from '../services/tajweedParser';

interface TajweedLegendModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TajweedLegendModal: React.FC<TajweedLegendModalProps> = ({
  isOpen,
  onClose
}) => {
  if (!isOpen) return null;

  const categories = [
    {
      title: 'أحكام المدود (درجات الأحمر والبرتقالي)',
      keys: ['m', 'o', 'p', 'n', 'a']
    },
    {
      title: 'أحكام القلقلة (الأزرق السماوي)',
      keys: ['q']
    },
    {
      title: 'أحكام الغنن والشفوي واللساني (الأخضر والتركواز)',
      keys: ['g', 'f', 'u', 'd', 'w']
    },
    {
      title: 'ما لا يُلفظ وصلاً (الرمادي الخافت)',
      keys: ['h', 'l', 's']
    }
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-fadeIn select-none">
      <div className="relative w-full max-w-xl rounded-[24px] bg-[#FAF8F2] dark:bg-[#1C1813] border border-[#DDD1B4] dark:border-[#3B342B] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-[#85622C] text-white flex items-center justify-between border-b border-[#6F4F1E]">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-[#DFCA8E]" />
            <div>
              <h3 className="font-bold text-base text-white leading-tight">
                دليل ألوان مصحف التجويد الملون
              </h3>
              <p className="text-[11px] text-[#DFCA8E] leading-none mt-0.5">
                اصطلاحات الضبط المعتمدة لتمييز أحكام التلاوة بصرياً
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

        {/* Content */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-5 text-right">
          <div className="p-3 rounded-2xl bg-[#F6EED8] dark:bg-[#2C2419] border border-[#DDD1B4] dark:border-[#3B342B] text-xs text-[#2A241A] dark:text-[#F4EEDF] flex items-start gap-2.5">
            <Info className="w-4 h-4 text-[#85622C] dark:text-[#DFCA8E] flex-shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              تلوين حروف المصحف مبني على أحدث طبعات <strong>مصحف التجويد</strong> المعتمدة، ليرشد القارئ إلى الموضع والحكم مباشرة أثناء التلاوة بالرسم العثماني.
            </p>
          </div>

          {categories.map((cat, cIdx) => (
            <div key={cIdx} className="space-y-2.5">
              <h4 className="text-xs font-bold text-[#85622C] dark:text-[#DFCA8E] px-1 border-r-2 border-[#85622C] pr-2">
                {cat.title}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {cat.keys.map((k) => {
                  const rule = TAJWEED_RULES_CATALOG[k];
                  if (!rule) return null;
                  return (
                    <div
                      key={k}
                      className="p-3 rounded-[18px] bg-white dark:bg-[#25201A] border border-[#DDD1B4] dark:border-[#3B342B] flex items-center justify-between gap-3 shadow-2xs"
                    >
                      <div className="space-y-0.5 flex-1">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-3.5 h-3.5 rounded-full flex-shrink-0 shadow-2xs"
                            style={{ backgroundColor: rule.hexColor }}
                          />
                          <span className="font-bold text-xs text-[#2A241A] dark:text-[#F4EEDF]">
                            {rule.title}
                          </span>
                        </div>
                        <p className="text-[10px] text-gray-500 dark:text-gray-400 line-clamp-1">
                          {rule.explanation}
                        </p>
                      </div>

                      <div
                        className="font-quran text-lg font-bold px-2 py-0.5 rounded-lg bg-[#FAF6EE] dark:bg-[#1C1813] border border-[#DDD1B4]/60 dark:border-[#3B342B] flex-shrink-0"
                        style={{ color: rule.hexColor }}
                      >
                        {k === 'm' ? 'ضَآلِّينَ' : k === 'q' ? 'يَلِدْ' : k === 'g' ? 'إِنَّ' : k === 'h' ? 'ٱهْدِنَا' : 'تلاوة'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-3.5 bg-[#F6F0DF] dark:bg-[#25201A] border-t border-[#DDD1B4] dark:border-[#3B342B] flex items-center justify-between text-xs">
          <span className="text-[11px] text-gray-500 dark:text-gray-400">
            يمكن تفعيل أو إيقاف التلوين في أي وقت من زر «ألوان التجويد» أعلى المصحف.
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-full text-xs font-bold bg-[#85622C] text-white hover:bg-[#6F4F1E] transition-colors"
          >
            فهمت، إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
