import React from 'react';
import { X, Check, Sparkles, Moon, Sun, Type, Palette } from 'lucide-react';
import { AppPalette, ReadingTheme, FontSizeLevel, QuranFontFamily } from '../types';

interface ThemeModalProps {
  isOpen: boolean;
  onClose: () => void;
  activePalette: AppPalette;
  onSelectPalette: (palette: AppPalette) => void;
  activeTheme: ReadingTheme;
  onSelectTheme: (theme: ReadingTheme) => void;
  fontSize: FontSizeLevel;
  onSelectFontSize: (size: FontSizeLevel) => void;
  quranFont: QuranFontFamily;
  onSelectQuranFont: (font: QuranFontFamily) => void;
}

export const ThemeModal: React.FC<ThemeModalProps> = ({
  isOpen,
  onClose,
  activePalette,
  onSelectPalette,
  activeTheme,
  onSelectTheme,
  fontSize,
  onSelectFontSize,
  quranFont,
  onSelectQuranFont
}) => {
  if (!isOpen) return null;

  const palettes: {
    id: AppPalette;
    name: string;
    englishName: string;
    description: string;
    colors: { primary: string; accent: string; bg: string; border: string };
  }[] = [
    {
      id: 'emerald',
      name: 'الزمردي الملكي المذهب',
      englishName: 'Royal Emerald & Gold',
      description: 'طابع المسجد النبوي والروضة الشريفة؛ هيبة إسلامية كلاسيكية تجمع خضرة الزمرد والذهب الخالص.',
      colors: { primary: '#0D3B2E', accent: '#C59B4B', bg: '#FAF8F2', border: '#D8CEB8' }
    },
    {
      id: 'gold',
      name: 'الذهب الأندلسي التراثي',
      englishName: 'Refined Andalusian Gold',
      description: 'روح المخطوطات والزخارف الذهبية الدافئة؛ مستوحى من مصاحف الأندلس والمشرق العتيقة.',
      colors: { primary: '#85622C', accent: '#DFCA8E', bg: '#FAF6EE', border: '#DDD1B4' }
    },
    {
      id: 'navy',
      name: 'الكحلي الملكي المذهب',
      englishName: 'Royal Navy & Sand Gold',
      description: 'فخامة وهيبة معاصرة؛ درجات الأزرق الكحلي الداكن الملوكي مع بريق الذهب الرملي.',
      colors: { primary: '#0F2038', accent: '#C9A84E', bg: '#F7F9FC', border: '#CBD5E1' }
    },
    {
      id: 'modern',
      name: 'العصري الهادئ النقي',
      englishName: 'Modern Pure Minimalist',
      description: 'نمط عصري بسيط ومريح للعين؛ تباين نقي وخلفيات صلبة تركز 100% على هيبة الآيات.',
      colors: { primary: '#1E293B', accent: '#0284C7', bg: '#FFFFFF', border: '#E2E8F0' }
    }
  ];

  const lightingModes: {
    id: ReadingTheme;
    name: string;
    sub: string;
    bg: string;
    border: string;
    text: string;
  }[] = [
    {
      id: 'cream',
      name: 'ورقي دافئ',
      sub: 'مريح للعين نهاراً',
      bg: '#FAF6EE',
      border: '#DDD1B4',
      text: '#2A241A'
    },
    {
      id: 'pureWhite',
      name: 'أبيض ناصع',
      sub: 'عالي التباين والنقاء',
      bg: '#FFFFFF',
      border: '#E2E8F0',
      text: '#0F172A'
    },
    {
      id: 'darkSlate',
      name: 'ليلي هادئ',
      sub: 'قراءة ليلية مريحة',
      bg: '#18221E',
      border: '#384C43',
      text: '#EEF3F0'
    },
    {
      id: 'pureBlack',
      name: 'سواد تام OLED',
      sub: 'توفير البطارية والظلام',
      bg: '#000000',
      border: '#2A2A2A',
      text: '#FFFFFF'
    }
  ];

  const fontSizes: { id: FontSizeLevel; label: string; sample: string }[] = [
    { id: 'normal', label: 'عادي (مضغوط)', sample: 'بِسْمِ اللَّهِ' },
    { id: 'large', label: 'كبير (موصى به)', sample: 'بِسْمِ اللَّهِ' },
    { id: 'xlarge', label: 'كبير جداً (جلي)', sample: 'بِسْمِ اللَّهِ' }
  ];

  const quranFonts: { id: QuranFontFamily; label: string; sub: string }[] = [
    { id: 'kfgqpc', label: 'مصحف مجمع الملك فهد', sub: 'الرسم العثماني المعتمد' },
    { id: 'amiri', label: 'الخط الأميري القرآني', sub: 'رسم المصحف المصري الشريف' },
    { id: 'scheherazade', label: 'خط شهرزاد الجديد', sub: 'وضوح فائق ومسافات رحبة' },
    { id: 'noto', label: 'خط النسخ المعاصر', sub: 'قراءة واضحة وسريعة' }
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-fadeIn select-none">
      <div
        className="w-full max-w-2xl bg-[#FAF8F2] dark:bg-[#1A2621] rounded-3xl shadow-2xl border border-[#D8CEB8] dark:border-[#2C3E36] overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-[var(--theme-header-bg,#0D3B2E)] text-white flex items-center justify-between border-b border-[var(--theme-header-border,#08281F)] transition-colors duration-200">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center text-[var(--theme-accent-light,#DFCA8E)]">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold font-sans">تنسيق المظهر وتصميم التطبيق</h2>
              <p className="text-xs text-white/80">اختر الهوية البصرية والألوان ووضعية القراءة الأنسب لك</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-white/15 text-white/90 hover:text-white transition-colors"
            title="إغلاق النافذة"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6">
          {/* Section 1: Visual Identity Palettes */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--theme-primary,#0D3B2E)] dark:text-[var(--theme-accent-light,#DFCA8E)] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                هوية وألوان التطبيق (4 أطقم لونية ملكية)
              </span>
              <span className="text-[11px] text-gray-500 dark:text-gray-400">
                التغيير فوري وتفاعلي
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {palettes.map((p) => {
                const isSelected = activePalette === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => onSelectPalette(p.id)}
                    className={`relative text-right p-3.5 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'border-[var(--theme-accent,#C59B4B)] bg-white dark:bg-[#24332D] shadow-md scale-[1.01]'
                        : 'border-[#E2D8C3] dark:border-[#2C3E36] bg-[#F7F3E9] dark:bg-[#1C2723] hover:border-[var(--theme-accent,#C59B4B)]/50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-bold text-sm text-gray-900 dark:text-gray-100">
                            {p.name}
                          </h3>
                          {isSelected && (
                            <span className="w-4 h-4 rounded-full bg-[var(--theme-accent,#C59B4B)] text-gray-900 flex items-center justify-center flex-shrink-0">
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-gray-500 dark:text-gray-400 font-mono">
                          {p.englishName}
                        </span>
                      </div>

                      {/* Color Preview Swatch Rings */}
                      <div className="flex items-center gap-1 bg-black/5 dark:bg-white/5 p-1 rounded-full flex-shrink-0">
                        <span
                          className="w-4 h-4 rounded-full shadow-xs border border-white/40"
                          style={{ backgroundColor: p.colors.primary }}
                          title="اللون الرئيسي"
                        />
                        <span
                          className="w-4 h-4 rounded-full shadow-xs border border-white/40"
                          style={{ backgroundColor: p.colors.accent }}
                          title="لون التمييز والذهب"
                        />
                        <span
                          className="w-4 h-4 rounded-full shadow-xs border border-black/10"
                          style={{ backgroundColor: p.colors.bg }}
                          title="لون الخلفية الهادئة"
                        />
                      </div>
                    </div>

                    <p className="text-[11px] leading-relaxed text-gray-600 dark:text-gray-300">
                      {p.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 2: Reading & Lighting Modes */}
          <div className="pt-2 border-t border-[#E2D8C3] dark:border-[#2C3E36]">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--theme-primary,#0D3B2E)] dark:text-[var(--theme-accent-light,#DFCA8E)] flex items-center gap-1.5 mb-3">
              <Sun className="w-3.5 h-3.5" />
              وضع الإضاءة وخلفية القراءة
            </span>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {lightingModes.map((mode) => {
                const isSelected = activeTheme === mode.id;
                return (
                  <button
                    key={mode.id}
                    onClick={() => onSelectTheme(mode.id)}
                    className={`p-3 rounded-2xl border-2 transition-all cursor-pointer text-right flex flex-col justify-between ${
                      isSelected
                        ? 'border-[var(--theme-accent,#C59B4B)] shadow-md ring-2 ring-[var(--theme-accent,#C59B4B)]/30'
                        : 'border-[#DDD1B4] dark:border-[#384C43] hover:border-gray-400'
                    }`}
                    style={{ backgroundColor: mode.bg, color: mode.text }}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-bold text-xs">{mode.name}</span>
                      {isSelected && (
                        <span className="w-4 h-4 rounded-full bg-[var(--theme-accent,#C59B4B)] text-gray-900 flex items-center justify-center">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] opacity-75">{mode.sub}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 3: Quranic Font Family */}
          <div className="pt-2 border-t border-[#E2D8C3] dark:border-[#2C3E36]">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--theme-primary,#0D3B2E)] dark:text-[var(--theme-accent-light,#DFCA8E)] flex items-center gap-1.5 mb-3">
              <Type className="w-3.5 h-3.5" />
              الخط القرآني الشريف
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {quranFonts.map((f) => {
                const isSelected = quranFont === f.id;
                return (
                  <button
                    key={f.id}
                    onClick={() => onSelectQuranFont(f.id)}
                    className={`p-3 rounded-2xl border transition-all text-right cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'border-[var(--theme-accent,#C59B4B)] bg-white dark:bg-[#24332D] shadow-xs'
                        : 'border-[#E2D8C3] dark:border-[#2C3E36] bg-[#F7F3E9] dark:bg-[#1C2723]'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-xs text-gray-900 dark:text-gray-100">{f.label}</div>
                      <div className="text-[10px] text-gray-500 dark:text-gray-400">{f.sub}</div>
                    </div>
                    {isSelected && (
                      <span className="w-4 h-4 rounded-full bg-[var(--theme-accent,#C59B4B)] text-gray-900 flex items-center justify-center flex-shrink-0">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 4: Font Size */}
          <div className="pt-2 border-t border-[#E2D8C3] dark:border-[#2C3E36]">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--theme-primary,#0D3B2E)] dark:text-[var(--theme-accent-light,#DFCA8E)] flex items-center gap-1.5 mb-3">
              حجم خط الآيات
            </span>

            <div className="grid grid-cols-3 gap-2.5">
              {fontSizes.map((s) => {
                const isSelected = fontSize === s.id;
                return (
                  <button
                    key={s.id}
                    onClick={() => onSelectFontSize(s.id)}
                    className={`py-2 px-3 rounded-xl border text-center transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[var(--theme-accent,#C59B4B)] bg-[var(--theme-accent,#C59B4B)]/15 text-[var(--theme-primary,#0D3B2E)] dark:text-[var(--theme-accent-light,#DFCA8E)] font-bold'
                        : 'border-[#E2D8C3] dark:border-[#2C3E36] bg-[#F7F3E9] dark:bg-[#1C2723] text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    <div className="text-xs mb-0.5">{s.label}</div>
                    <div className="font-quran text-sm">{s.sample}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-[#EDE5D3] dark:bg-[#141E1A] border-t border-[#D8CEB8] dark:border-[#2C3E36] flex items-center justify-between">
          <p className="text-xs text-gray-600 dark:text-gray-300">
            يتم حفظ التفضيلات تلقائياً في ذاكرة المتصفح
          </p>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[var(--theme-primary,#0D3B2E)] hover:bg-[var(--theme-primary-light,#165643)] text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
          >
            تم والحفظ
          </button>
        </div>
      </div>
    </div>
  );
};
