import React from 'react';
import { Menu, Bookmark, Settings, Moon, Sun, Type, Palette } from 'lucide-react';
import { ReadingTheme, FontSizeLevel } from '../types';
import { JoodLogo } from './JoodLogo';

interface TopAppBarProps {
  onOpenDrawer: () => void;
  onGoHome?: () => void;
  onOpenBookmarks: () => void;
  onOpenSettings: () => void;
  onOpenThemeModal?: () => void;
  theme: ReadingTheme;
  onToggleNightMode: () => void;
  fontSize: FontSizeLevel;
  onCycleFontSize: () => void;
}

export const TopAppBar: React.FC<TopAppBarProps> = ({
  onOpenDrawer,
  onGoHome,
  onOpenBookmarks,
  onOpenSettings,
  onOpenThemeModal,
  theme,
  onToggleNightMode,
  fontSize,
  onCycleFontSize
}) => {
  const isNightTheme = theme === 'darkSlate' || theme === 'pureBlack';

  return (
    <header className="sticky top-0 z-40 bg-[var(--theme-header-bg,#0D3B2E)] text-white shadow-md border-b border-[var(--theme-header-border,#08281F)] transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-3 sm:px-5 h-14 sm:h-16 flex items-center justify-between">
        {/* Right side: Menu button + Brand Logo */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={onOpenDrawer}
            className="p-2 rounded-xl hover:bg-white/15 active:scale-95 text-white transition-colors cursor-pointer"
            title="القائمة وفهرس السور"
            aria-label="القائمة الجانبية"
          >
            <Menu className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2]" />
          </button>

          <button
            onClick={onGoHome}
            className="flex items-center text-right cursor-pointer p-1 -m-1 rounded-xl hover:bg-white/10 active:scale-95 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
            title="الذهاب إلى الصفحة الرئيسية"
            aria-label="الذهاب إلى الصفحة الرئيسية لمنصة جود"
          >
            <JoodLogo size="md" variant="full" textColor="light" />
          </button>
        </div>

        {/* Left side: White outline icons (Palette, Bookmarks, Night mode, Settings, Font size) */}
        <div className="flex items-center gap-0.5 sm:gap-1.5">
          {/* Palette / Design Themes Modal button */}
          {onOpenThemeModal && (
            <button
              onClick={onOpenThemeModal}
              className="p-2 rounded-xl hover:bg-white/15 active:scale-95 text-white transition-colors flex items-center gap-1 cursor-pointer"
              title="تنسيق ألوان ومظهر التطبيق (4 أطقم ملكية)"
              aria-label="تنسيق الألوان والتصميم"
            >
              <Palette className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2] text-[var(--theme-accent-light,#DFCA8E)]" />
              <span className="text-[11px] font-bold hidden md:inline text-[var(--theme-accent-light,#DFCA8E)]">
                الألوان
              </span>
            </button>
          )}

          {/* Font Size button */}
          <button
            onClick={onCycleFontSize}
            className="p-2 rounded-xl hover:bg-white/15 active:scale-95 text-white transition-colors flex items-center gap-0.5 text-xs font-bold cursor-pointer"
            title="حجم الخط القرآني"
          >
            <Type className="w-4 h-4 stroke-[2]" />
            <span className="text-[11px] font-mono hidden xs:inline">{fontSize === 'normal' ? 'أ' : fontSize === 'large' ? 'أ+' : 'أ++'}</span>
          </button>

          {/* Bookmarks button */}
          <button
            onClick={onOpenBookmarks}
            className="p-2 rounded-xl hover:bg-white/15 active:scale-95 text-white transition-colors cursor-pointer"
            title="المفضلة والآيات المحفوظة"
          >
            <Bookmark className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2]" />
          </button>

          {/* Night Mode toggle */}
          <button
            onClick={onToggleNightMode}
            className="p-2 rounded-xl hover:bg-white/15 active:scale-95 text-white transition-colors cursor-pointer"
            title={isNightTheme ? 'تفعيل الوضع النهاري' : 'تفعيل الوضع الليلي الهادئ'}
          >
            {isNightTheme ? <Sun className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2]" /> : <Moon className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2]" />}
          </button>

          {/* Settings button */}
          <button
            onClick={onOpenSettings}
            className="p-2 rounded-xl hover:bg-white/15 active:scale-95 text-white transition-colors cursor-pointer"
            title="الإعدادات ومصادر البيانات"
          >
            <Settings className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2]" />
          </button>
        </div>
      </div>
    </header>
  );
};
