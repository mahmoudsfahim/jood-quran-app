import React, { useState, useEffect } from 'react';
import { ReadingTheme, FontSizeLevel, UserProgressData, AppSettings, Reciter, AppPalette, QuranFontFamily } from './types';
import { storageService } from './services/storageService';
import { audioPlayerService } from './services/audioService';
import { TRUSTED_RECITERS } from './data/recitersData';

import { TopAppBar } from './components/TopAppBar';
import { BottomControlBar } from './components/BottomControlBar';
import { SideDrawer } from './components/SideDrawer';
import { ReciterModal } from './components/ReciterModal';
import { ThemeModal } from './components/ThemeModal';

import { HomeView } from './views/HomeView';
import { SurahListView } from './views/SurahListView';
import { MushafView } from './views/MushafView';
import { PracticeStudioView } from './views/PracticeStudioView';
import { TajweedRulesView } from './views/TajweedRulesView';
import { ProgressView } from './views/ProgressView';
import { AboutView } from './views/AboutView';

export function App() {
  const [settings, setSettings] = useState<AppSettings>(storageService.getSettings());
  const [progress, setProgress] = useState<UserProgressData>(storageService.getProgress());
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [isReciterModalOpen, setIsReciterModalOpen] = useState<boolean>(false);
  const [isThemeModalOpen, setIsThemeModalOpen] = useState<boolean>(false);

  // Cross-screen state navigation
  const [mushafSurah, setMushafSurah] = useState<number>(1);
  const [practiceSurah, setPracticeSurah] = useState<number>(1);
  const [practiceAyah, setPracticeAyah] = useState<number>(7);

  // Sync theme & palette with HTML root class
  useEffect(() => {
    const root = document.documentElement;

    // Set Palette Class (emerald, gold, navy, modern)
    root.classList.remove('palette-emerald', 'palette-gold', 'palette-navy', 'palette-modern');
    root.classList.add(`palette-${settings.palette || 'emerald'}`);

    // Set Lighting / Reading Mode Class
    root.classList.remove('theme-cream', 'theme-darkSlate', 'theme-pureBlack', 'theme-pureWhite', 'dark');
    if (settings.theme === 'darkSlate') {
      root.classList.add('theme-darkSlate', 'dark');
    } else if (settings.theme === 'pureBlack') {
      root.classList.add('theme-pureBlack', 'dark');
    } else if (settings.theme === 'pureWhite') {
      root.classList.add('theme-pureWhite');
    } else {
      root.classList.add('theme-cream');
    }
  }, [settings.theme, settings.palette]);

  const handlePaletteChange = (palette: AppPalette) => {
    const updated = { ...settings, palette };
    setSettings(updated);
    storageService.saveSettings(updated);
  };

  const handleThemeChange = (theme: ReadingTheme) => {
    const updated = { ...settings, theme };
    setSettings(updated);
    storageService.saveSettings(updated);
  };

  const handleQuranFontChange = (quranFont: QuranFontFamily) => {
    const updated = { ...settings, quranFont };
    setSettings(updated);
    storageService.saveSettings(updated);
    window.dispatchEvent(new Event('storage'));
  };

  const handleFontSizeChange = (fontSize: FontSizeLevel) => {
    const updated = { ...settings, fontSize };
    setSettings(updated);
    storageService.saveSettings(updated);
  };

  const handleCycleFontSize = () => {
    const nextSize: Record<FontSizeLevel, FontSizeLevel> = {
      normal: 'large',
      large: 'xlarge',
      xlarge: 'normal'
    };
    handleFontSizeChange(nextSize[settings.fontSize] || 'large');
  };

  const handleToggleNightMode = () => {
    const isNight = settings.theme === 'darkSlate' || settings.theme === 'pureBlack';
    handleThemeChange(isNight ? 'cream' : 'darkSlate');
  };

  const handleSelectReciter = (reciter: Reciter) => {
    const updated = { ...settings, selectedReciterId: reciter.id };
    setSettings(updated);
    storageService.saveSettings(updated);
    audioPlayerService.setReciter(reciter.id);
  };

  const handleNavigate = (tab: string, meta?: any) => {
    if (meta && meta.surahNumber) {
      setMushafSurah(meta.surahNumber);
    }
    setCurrentTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectSurahForReading = (surahNumber: number) => {
    setMushafSurah(surahNumber);
    setCurrentTab('mushaf');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectSurahForPractice = (surahNumber: number, ayahNumber: number) => {
    setPracticeSurah(surahNumber);
    setPracticeAyah(ayahNumber);
    setCurrentTab('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => { setProgress(storageService.getProgress()); }, [currentTab]);

  const refreshProgress = () => {
    setProgress(storageService.getProgress());
  };

  return (
    <div className="min-h-screen flex flex-col justify-between selection:bg-[var(--theme-accent,#C59B4B)]/30 selection:text-gray-900">
      <div className="flex-1 flex flex-col">
        {/* Top App Bar with Palette, Font size, Bookmarks, and Night mode buttons */}
        <TopAppBar
          onOpenDrawer={() => setIsDrawerOpen(true)}
          onGoHome={() => handleNavigate('home')}
          onOpenBookmarks={() => handleNavigate('progress')}
          onOpenSettings={() => handleNavigate('about')}
          onOpenThemeModal={() => setIsThemeModalOpen(true)}
          theme={settings.theme}
          onToggleNightMode={handleToggleNightMode}
          fontSize={settings.fontSize}
          onCycleFontSize={handleCycleFontSize}
        />

        {/* Slide-out Side Drawer with 4-Palette and 4-Lighting Selector */}
        <SideDrawer
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          currentTab={currentTab}
          onSelectTab={(tab) => handleNavigate(tab)}
          palette={settings.palette || 'emerald'}
          onSelectPalette={handlePaletteChange}
          theme={settings.theme}
          onSelectTheme={handleThemeChange}
          onOpenReciters={() => setIsReciterModalOpen(true)}
          onOpenThemeModal={() => setIsThemeModalOpen(true)}
        />

        {/* Main Content Area with generous padding for the floating bottom bar */}
        <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 pt-5 pb-28">
          {currentTab === 'home' && (
            <HomeView
              progress={progress}
              onNavigate={handleNavigate}
              onSelectSurahForPractice={handleSelectSurahForPractice}
            />
          )}

          {currentTab === 'surahs' && (
            <SurahListView
              onSelectSurahForReading={handleSelectSurahForReading}
              onSelectSurahForPractice={handleSelectSurahForPractice}
            />
          )}

          {currentTab === 'mushaf' && (
            <MushafView
              key={mushafSurah}
              initialSurahNumber={mushafSurah}
              fontSize={settings.fontSize}
              onPracticeAyah={handleSelectSurahForPractice}
            />
          )}

          {currentTab === 'practice' && (
            <PracticeStudioView
              key={`${practiceSurah}-${practiceAyah}`}
              initialSurah={practiceSurah}
              initialAyah={practiceAyah}
            />
          )}

          {currentTab === 'tajweed' && (
            <TajweedRulesView />
          )}

          {currentTab === 'progress' && (
            <ProgressView
              progress={progress}
              onRefreshProgress={refreshProgress}
              onNavigateToAyah={(s, a) => {
                setMushafSurah(s);
                setCurrentTab('mushaf');
              }}
            />
          )}

          {currentTab === 'about' && (
            <AboutView />
          )}
        </main>
      </div>

      {/* Floating Bottom Control Bar */}
      <BottomControlBar
        currentTab={currentTab}
        onTabChange={(tab) => handleNavigate(tab)}
      />

      {/* Reciter & Riwayah Selection Modal */}
      <ReciterModal
        isOpen={isReciterModalOpen}
        onClose={() => setIsReciterModalOpen(false)}
        selectedReciterId={settings.selectedReciterId}
        onSelectReciter={handleSelectReciter}
      />

      {/* Theme & Design Palettes Modal */}
      <ThemeModal
        isOpen={isThemeModalOpen}
        onClose={() => setIsThemeModalOpen(false)}
        activePalette={settings.palette || 'emerald'}
        onSelectPalette={handlePaletteChange}
        activeTheme={settings.theme}
        onSelectTheme={handleThemeChange}
        fontSize={settings.fontSize}
        onSelectFontSize={handleFontSizeChange}
        quranFont={settings.quranFont || 'kfgqpc'}
        onSelectQuranFont={handleQuranFontChange}
      />
    </div>
  );
}

export default App;
