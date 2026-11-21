import React, { useState, useEffect } from 'react';
import {
  X,
  Home,
  BookOpen,
  List,
  Mic,
  GraduationCap,
  Award,
  Bookmark,
  Sparkles,
  UserCheck,
  ShieldCheck,
  Check,
  Type,
  Smartphone,
  Download
} from 'lucide-react';
import { ReadingTheme, QuranFontFamily, AppPalette } from '../types';
import { storageService } from '../services/storageService';
import { JoodLogo } from './JoodLogo';

interface SideDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentTab: string;
  onSelectTab: (tab: string) => void;
  palette: AppPalette;
  onSelectPalette: (palette: AppPalette) => void;
  theme: ReadingTheme;
  onSelectTheme: (theme: ReadingTheme) => void;
  onOpenReciters: () => void;
  onOpenThemeModal?: () => void;
}

export const SideDrawer: React.FC<SideDrawerProps> = ({
  isOpen,
  onClose,
  currentTab,
  onSelectTab,
  palette,
  onSelectPalette,
  theme,
  onSelectTheme,
  onOpenReciters,
  onOpenThemeModal
}) => {
  if (!isOpen) return null;

  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(false);
  const [quranFont, setQuranFont] = useState<QuranFontFamily>(() => storageService.getSettings().quranFont || 'kfgqpc');

  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    window.addEventListener('appinstalled', () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    });
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallPwa = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
    } else {
      alert('تطبيق «جود» مهيأ كتطبيق ويب تقدمي (PWA):\n\nلتثبيته على شاشة هاتفك أو حاسوبك:\n1. من قائمة المتصفح (⋮ أو زر المشاركة ⎋)\n2. اختر "تثبيت التطبيق" أو "إضافة إلى الشاشة الرئيسية" (Add to Home screen).\n\nسيعمل التطبيق كبرنامج مستقل وتعمل خطوطه وصفحاته دون اتصال!');
    }
  };

  const handleFontSelect = (f: QuranFontFamily) => {
    setQuranFont(f);
    storageService.saveSettings({ ...storageService.getSettings(), quranFont: f });
    window.dispatchEvent(new Event('storage'));
  };

  const paletteSwatches: { id: AppPalette; label: string; primary: string; accent: string }[] = [
    { id: 'emerald', label: 'الزمردي الملكي', primary: '#0D3B2E', accent: '#C59B4B' },
    { id: 'gold', label: 'الذهب التراثي', primary: '#85622C', accent: '#DFCA8E' },
    { id: 'navy', label: 'الكحلي المذهب', primary: '#0F2038', accent: '#C9A84E' },
    { id: 'modern', label: 'العصري النقي', primary: '#1E293B', accent: '#0284C7' }
  ];

  const themeSwatches: { id: ReadingTheme; label: string; color: string; border: string }[] = [
    { id: 'cream', label: 'ورقي دافئ', color: '#FAF6EE', border: '#DDD1B4' },
    { id: 'pureWhite', label: 'أبيض ناصع', color: '#FFFFFF', border: '#DDD1B4' },
    { id: 'darkSlate', label: 'ليلي هادئ', color: '#18221E', border: '#384C43' },
    { id: 'pureBlack', label: 'سواد OLED', color: '#0A0A0A', border: '#2D2D2D' }
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-fadeIn select-none">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
      />

      {/* Slide-out Drawer from Right (RTL) */}
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <aside
          aria-label="القائمة الجانبية وإعدادات التطبيق"
          className="w-80 sm:w-96 bg-[#F6F0DF] dark:bg-[#171512] shadow-drawer flex flex-col justify-between overflow-y-auto border-l border-[#DDD1B4] dark:border-[#3B342B]"
        >
          <div className="p-4 sm:p-5 space-y-5">
            {/* Header with Jood Signature Logo */}
            <div className="flex items-center justify-between pb-3 border-b border-[#DDD1B4] dark:border-[#3B342B]">
              <button
                onClick={() => {
                  onSelectTab('home');
                  onClose();
                }}
                className="flex items-center text-right cursor-pointer p-1 -m-1 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 active:scale-95 transition-all focus:outline-none"
                title="الذهاب إلى الصفحة الرئيسية"
                aria-label="الذهاب إلى الصفحة الرئيسية لمنصة جود"
              >
                <JoodLogo size="md" variant="full" textColor="dark" />
              </button>

              <button
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-white dark:bg-[#25211B] border border-[#DDD1B4] dark:border-[#3B342B] text-gray-500 hover:text-gray-800 dark:hover:text-gray-200 flex items-center justify-center transition-colors cursor-pointer flex-shrink-0"
                title="إغلاق القائمة"
              >
                <X className="w-5 h-5 stroke-[2]" />
              </button>
            </div>

            {/* Palettes & Lighting Selector Card */}
            <div className="p-3.5 rounded-2xl bg-white/80 dark:bg-[#221E19] border border-[#DDD1B4] dark:border-[#3B342B] space-y-3">
              {/* 1. Brand Palettes (4 Royal Options) */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-[#2A241A] dark:text-[#F4EEDF]">
                    هوية وألوان التطبيق (4 أطقم):
                  </span>
                  {onOpenThemeModal && (
                    <button
                      onClick={onOpenThemeModal}
                      className="text-[10px] text-[var(--theme-accent,#C59B4B)] font-bold hover:underline"
                    >
                      تخصيص كامل ↗
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-4 gap-1.5">
                  {paletteSwatches.map((p) => {
                    const isSelected = palette === p.id;
                    return (
                      <button
                        key={p.id}
                        onClick={() => onSelectPalette(p.id)}
                        className={`flex flex-col items-center gap-1 p-1.5 rounded-xl transition-all cursor-pointer ${
                          isSelected
                            ? 'ring-2 ring-[var(--theme-accent,#C59B4B)] bg-[var(--theme-accent,#C59B4B)]/15 shadow-xs font-bold'
                            : 'hover:bg-gray-100 dark:hover:bg-[#2A251E]'
                        }`}
                        title={p.label}
                      >
                        <div
                          className="w-7 h-7 rounded-full shadow-xs flex items-center justify-center relative border-2 border-white/80"
                          style={{ backgroundColor: p.primary }}
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-full absolute -bottom-0.5 -left-0.5 border border-white"
                            style={{ backgroundColor: p.accent }}
                          />
                          {isSelected && (
                            <Check className="w-3.5 h-3.5 stroke-[3] text-white" />
                          )}
                        </div>
                        <span className="text-[10px] font-sans text-center text-gray-700 dark:text-gray-300 line-clamp-1">
                          {p.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Reading Lighting Modes */}
              <div className="pt-2 border-t border-[#DDD1B4]/60 dark:border-[#3B342B]/60">
                <div className="text-xs font-bold text-[#2A241A] dark:text-[#F4EEDF] mb-2 text-right">
                  وضع الإضاءة وخلفية القراءة:
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {themeSwatches.map((swatch) => {
                    const isSelected = theme === swatch.id;
                    return (
                      <button
                        key={swatch.id}
                        onClick={() => onSelectTheme(swatch.id)}
                        className={`flex flex-col items-center gap-1 p-1.5 rounded-xl transition-all cursor-pointer ${
                          isSelected
                            ? 'ring-2 ring-[var(--theme-accent,#C59B4B)] bg-[var(--theme-accent,#C59B4B)]/15 shadow-xs font-bold'
                            : 'hover:bg-gray-100 dark:hover:bg-[#2A251E]'
                        }`}
                        title={swatch.label}
                      >
                        <div
                          className="w-6 h-6 rounded-full shadow-inner flex items-center justify-center relative"
                          style={{ backgroundColor: swatch.color, border: `2px solid ${swatch.border}` }}
                        >
                          {isSelected && (
                            <Check className={`w-3 h-3 stroke-[3] ${
                              swatch.id === 'pureWhite' || swatch.id === 'cream' ? 'text-gray-900' : 'text-white'
                            }`} />
                          )}
                        </div>
                        <span className="text-[10px] font-sans text-center text-gray-600 dark:text-gray-300 line-clamp-1">
                          {swatch.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Grouped Section 1: Main App Tabs inside Warm-Tan Container (#E8DAB2) */}
            <div className="p-3 rounded-2xl bg-[#E8DAB2] dark:bg-[#2E2820] space-y-2 border border-[#CBA55B]/60 shadow-xs">
              <span className="block text-[11px] font-bold text-[#6F4F1E] dark:text-[#DFCA8E] px-1 text-right">
                أقسام المصحف والتسميع:
              </span>

              <div className="space-y-1.5">
                {[
                  { id: 'home', label: 'الرئيسية ولوحة المتابعة', icon: Home },
                  { id: 'surahs', label: 'فهرس سور القرآن (114 سورة)', icon: List },
                  { id: 'mushaf', label: 'المصحف والاستماع المرتل', icon: BookOpen },
                  { id: 'practice', label: 'استوديو التسميع والتجويد', icon: Mic, isFeatured: true },
                  { id: 'tajweed', label: 'مكتبة أحكام التجويد ومخارج الحروف', icon: GraduationCap },
                ].map((item) => {
                  const Icon = item.icon;
                  const isCurrent = currentTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        onSelectTab(item.id);
                        onClose();
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-full transition-all text-xs font-semibold shadow-xs ${
                        isCurrent
                          ? 'bg-[#F6EED8] dark:bg-[#85622C] text-[#2A241A] dark:text-white border border-[#85622C]'
                          : 'bg-[#FAF8F2] dark:bg-[#221E19] text-[#2A241A] dark:text-[#F4EEDF] hover:bg-[#F6EED8] dark:hover:bg-[#2A251E]'
                      }`}
                    >
                      <span className="text-right">{item.label}</span>
                      <Icon className="w-4 h-4 text-[#85622C] dark:text-[#DFCA8E] flex-shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Grouped Section 2: Memorization Tools in Warm-Tan Container */}
            <div className="p-3 rounded-2xl bg-[#E8DAB2] dark:bg-[#2E2820] space-y-2 border border-[#CBA55B]/60 shadow-xs">
              <span className="block text-[11px] font-bold text-[#6F4F1E] dark:text-[#DFCA8E] px-1 text-right">
                أدوات الحافظ والمتابعة:
              </span>

              <div className="space-y-1.5">
                {[
                  { id: 'practice', label: 'امتحان الحفظ العشوائي (اختبر حفظك)', icon: Sparkles },
                  { id: 'progress', label: 'الآيات المحفوظة والمفضلة', icon: Bookmark },
                  { id: 'progress', label: 'إحصائيات الإنجاز والورد اليومي', icon: Award },
                ].map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={idx}
                      onClick={() => {
                        onSelectTab(item.id);
                        onClose();
                      }}
                      className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-full bg-[#FAF8F2] dark:bg-[#221E19] text-[#2A241A] dark:text-[#F4EEDF] hover:bg-[#F6EED8] dark:hover:bg-[#2A251E] transition-all text-xs font-semibold shadow-xs"
                    >
                      <span className="text-right">{item.label}</span>
                      <Icon className="w-4 h-4 text-[#85622C] dark:text-[#DFCA8E] flex-shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Grouped Section 3: Settings & Methodology in Warm-Tan Container */}
            <div className="p-3 rounded-2xl bg-[#E8DAB2] dark:bg-[#2E2820] space-y-2 border border-[#CBA55B]/60 shadow-xs">
              <span className="block text-[11px] font-bold text-[#6F4F1E] dark:text-[#DFCA8E] px-1 text-right">
                الخطوط والإعدادات والمصادر:
              </span>

              <div className="space-y-1.5">
                {/* Quran Font Selector Row */}
                <div className="flex items-center justify-between px-3.5 py-2 rounded-full bg-[#FAF8F2] dark:bg-[#221E19] text-[#2A241A] dark:text-[#F4EEDF] text-xs font-semibold shadow-xs">
                  <div className="flex items-center gap-2">
                    <Type className="w-4 h-4 text-[#85622C] dark:text-[#DFCA8E] flex-shrink-0" />
                    <span>خط المصحف:</span>
                  </div>
                  <select
                    value={quranFont}
                    onChange={(e) => handleFontSelect(e.target.value as QuranFontFamily)}
                    className="bg-[#FAF6EE] dark:bg-[#1E1B16] text-[#85622C] dark:text-[#DFCA8E] font-bold text-xs py-1 px-2 rounded-lg border border-[#DDD1B4] dark:border-[#3B342B] focus:outline-none cursor-pointer"
                  >
                    <option value="kfgqpc">مصحف المدينة</option>
                    <option value="amiri">الأميري</option>
                    <option value="scheherazade">شهرزاد</option>
                    <option value="noto">النسخ</option>
                  </select>
                </div>

                {/* Reciter Picker */}
                <button
                  onClick={() => {
                    onOpenReciters();
                    onClose();
                  }}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-full bg-[#FAF8F2] dark:bg-[#221E19] text-[#2A241A] dark:text-[#F4EEDF] hover:bg-[#F6EED8] dark:hover:bg-[#2A251E] transition-all text-xs font-semibold shadow-xs"
                >
                  <span className="text-right">اختيار القارئ المعتمد (الشيخ الحصري)</span>
                  <UserCheck className="w-4 h-4 text-[#85622C] dark:text-[#DFCA8E] flex-shrink-0" />
                </button>

                {/* PWA App Install Button */}
                <button
                  onClick={handleInstallPwa}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-full bg-[#FAF8F2] dark:bg-[#221E19] text-[#85622C] dark:text-[#DFCA8E] hover:bg-[#F6EED8] dark:hover:bg-[#2A251E] transition-all text-xs font-bold shadow-xs border border-[#85622C]/30"
                >
                  <span className="text-right">تثبيت التطبيق على جهازك (PWA)</span>
                  <Smartphone className="w-4 h-4 text-[#85622C] dark:text-[#DFCA8E] flex-shrink-0" />
                </button>

                {/* About & Transparency */}
                <button
                  onClick={() => {
                    onSelectTab('about');
                    onClose();
                  }}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-full bg-[#FAF8F2] dark:bg-[#221E19] text-[#2A241A] dark:text-[#F4EEDF] hover:bg-[#F6EED8] dark:hover:bg-[#2A251E] transition-all text-xs font-semibold shadow-xs"
                >
                  <span className="text-right">حول دقة التصحيح والمصادر الموثقة</span>
                  <ShieldCheck className="w-4 h-4 text-[#85622C] dark:text-[#DFCA8E] flex-shrink-0" />
                </button>
              </div>
            </div>
          </div>

          {/* Drawer Footer Notice */}
          <div className="p-4 border-t border-[#DDD1B4] dark:border-[#3B342B] text-center text-[10px] text-gray-500 dark:text-gray-400">
            «جود» • رواية حفص عن عاصم من طريق الشاطبية
          </div>
        </aside>
      </div>
    </div>
  );
};
