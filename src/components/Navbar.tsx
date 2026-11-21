import React, { useState } from 'react';
import { ReadingTheme, FontSizeLevel } from '../types';
import {
  BookOpen,
  Mic,
  GraduationCap,
  TrendingUp,
  Info,
  Sun,
  Moon,
  Scroll,
  Menu,
  X,
  Type,
  List
} from 'lucide-react';

interface NavbarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  theme: ReadingTheme;
  onThemeChange: (theme: ReadingTheme) => void;
  fontSize: FontSizeLevel;
  onFontSizeChange: (size: FontSizeLevel) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onTabChange,
  theme,
  onThemeChange,
  fontSize,
  onFontSizeChange
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navLinks = [
    { id: 'home', label: 'الرئيسية', icon: BookOpen },
    { id: 'surahs', label: 'فهرس السور', icon: List },
    { id: 'mushaf', label: 'المصحف والاستماع', icon: Scroll },
    { id: 'practice', label: 'استوديو التسميع والتجويد', icon: Mic, highlight: true },
    { id: 'tajweed', label: 'شرح أحكام التجويد', icon: GraduationCap },
    { id: 'progress', label: 'التقدم والمفضلة', icon: TrendingUp },
    { id: 'about', label: 'حول الدقة والمصادر', icon: Info },
  ];

  const cycleFontSize = () => {
    if (fontSize === 'normal') onFontSizeChange('large');
    else if (fontSize === 'large') onFontSizeChange('xlarge');
    else onFontSizeChange('normal');
  };

  const getFontSizeLabel = () => {
    if (fontSize === 'normal') return 'أ (عادي)';
    if (fontSize === 'large') return 'أ+ (كبير)';
    return 'أ++ (مكبّر)';
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-jawad-nightBg/90 backdrop-blur-md border-b border-jawad-sage/15 dark:border-jawad-nightBorder transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <div
          onClick={() => onTabChange('home')}
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <div className="h-10 px-2.5 rounded-xl bg-jawad-primary dark:bg-jawad-nightCard border border-jawad-gold/40 flex items-center gap-1.5 text-jawad-gold shadow-sm group-hover:scale-105 transition-transform">
            <span className="font-quran text-2xl font-bold pt-0.5">ج</span>
            <span className="w-px h-5 bg-jawad-gold/40" />
            <div className="flex items-center gap-1 text-white">
              <Mic className="w-3.5 h-3.5 text-jawad-gold stroke-[2.5]" />
              <span className="text-[11px] font-bold font-sans text-white">تسميع</span>
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-quran text-2xl font-bold tracking-tight text-jawad-primary dark:text-jawad-gold">
                جَوْد
              </span>
            </div>
            <p className="text-[10px] text-jawad-sage dark:text-gray-400 font-sans -mt-1 hidden sm:block">
              تعلّم القرآن وإتقان التجويد
            </p>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = currentTab === link.id;
            return (
              <button
                key={link.id}
                onClick={() => onTabChange(link.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-jawad-primary text-white dark:bg-jawad-gold dark:text-jawad-dark shadow-sm'
                    : link.highlight
                    ? 'text-jawad-primary dark:text-jawad-gold bg-jawad-gold/10 hover:bg-jawad-gold/20'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-jawad-nightCard'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Controls: Theme & Font Zoom & Mobile Toggle */}
        <div className="flex items-center gap-2">
          {/* Font Size Button */}
          <button
            onClick={cycleFontSize}
            className="p-1.5 px-2 rounded-xl text-xs font-medium border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-jawad-nightCard flex items-center gap-1 transition-colors"
            title="تغيير حجم خط المصحف"
          >
            <Type className="w-3.5 h-3.5 text-jawad-sage" />
            <span className="hidden sm:inline font-mono">{getFontSizeLabel()}</span>
          </button>

          {/* Theme Switcher (Cream, Paper, Dark) */}
          <div className="flex items-center p-0.5 rounded-xl bg-gray-100 dark:bg-jawad-nightCard border border-gray-200 dark:border-gray-800">
            <button
              onClick={() => onThemeChange('cream')}
              className={`p-1.5 rounded-lg text-xs transition-colors ${
                theme === 'cream'
                  ? 'bg-white dark:bg-jawad-nightSurface text-jawad-primary font-bold shadow-xs'
                  : 'text-gray-500 hover:text-gray-800'
              }`}
              title="الوضع الفاتح الكريمي"
            >
              <Sun className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onThemeChange('pureWhite')}
              className={`p-1.5 rounded-lg text-xs transition-colors ${
                theme === 'pureWhite'
                  ? 'bg-[#FFFFFF] text-jawad-dark font-bold shadow-xs'
                  : 'text-gray-500 hover:text-gray-800'
              }`}
              title="الوضع الأبيض الصافي"
            >
              <Scroll className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onThemeChange('darkSlate')}
              className={`p-1.5 rounded-lg text-xs transition-colors ${
                theme === 'darkSlate' || theme === 'pureBlack'
                  ? 'bg-jawad-gold text-jawad-dark font-bold shadow-xs'
                  : 'text-gray-500 hover:text-gray-800'
              }`}
              title="الوضع الليلي الهادئ"
            >
              <Moon className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-jawad-nightCard transition-colors"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="lg:hidden border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-jawad-nightBg px-4 py-3 space-y-1 animate-fadeIn">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = currentTab === link.id;
            return (
              <button
                key={link.id}
                onClick={() => {
                  onTabChange(link.id);
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-jawad-primary text-white dark:bg-jawad-gold dark:text-jawad-dark'
                    : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-jawad-nightCard'
                }`}
              >
                <Icon className="w-4 h-4" />
                {link.label}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};
