import { AppSettings, UserProgressData, RecitationEvaluationResult } from '../types';

const SETTINGS_KEY = 'jawad_app_settings_v1';
const PROGRESS_KEY = 'jawad_user_progress_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  palette: 'emerald',
  theme: 'cream',
  fontSize: 'large',
  quranFont: 'kfgqpc',
  reduceMotion: false,
  selectedReciterId: 'husary',
  autoPlayNextAyah: false,
  repeatMode: 'none',
  playbackSpeed: 1.0,
  evaluationMode: 'beginner',
  confidenceThreshold: 0.85,
  saveAudioInBrowser: true
};

export const INITIAL_BADGES = [
  {
    id: 'first_recitation',
    title: 'بداية مباركة',
    description: 'إتمام أول تسجيل وتدريب على التلاوة في تطبيق جود.',
    iconName: 'Sparkles',
    isEarned: false
  },
  {
    id: 'fatihah_mastery',
    title: 'إتقان أم الكتاب',
    description: 'قراءة سورة الفاتحة كاملة ومراجعة كافة مواضع التجويد فيها.',
    iconName: 'BookOpen',
    isEarned: false
  },
  {
    id: 'qalqalah_expert',
    title: 'إتقان القلقلة',
    description: 'تطبيق حروف القلقلة (قطب جد) في مراتبها دون شوائب.',
    iconName: 'Award',
    isEarned: false
  },
  {
    id: 'ten_minutes_habit',
    title: 'المثابرة والورد اليومي',
    description: 'التدرب لمدة 10 دقائق فأكثر في جلسة واحدة.',
    iconName: 'Clock',
    isEarned: false
  },
  {
    id: 'ikhfa_ghunnah',
    title: 'رنين الغنة',
    description: 'إتقان زمن الغنة وحكم الإخفاء في سورتي الفلق والناس.',
    iconName: 'CheckCircle2',
    isEarned: false
  }
];

export const DEFAULT_PROGRESS: UserProgressData = {
  totalMinutesPracticed: 18,
  completedAyahsCount: 14,
  totalEvaluationsCount: 5,
  spotsUnderReviewCount: 3,
  masteredSpotsCount: 11,
  lastPracticedSurah: 1,
  lastPracticedAyah: 1,
  history: [],
  savedBookmarks: [
    { surahNumber: 1, ayahNumber: 1, addedAt: new Date().toISOString() },
    { surahNumber: 112, ayahNumber: 1, addedAt: new Date().toISOString() }
  ],
  goals: {
    dailyPracticeMinutes: 15,
    weeklyTargetDays: 5,
    activePlan: 'juz_amma'
  },
  badges: INITIAL_BADGES
};

class StorageService {
  getSettings(): AppSettings {
    try {
      const stored = localStorage.getItem(SETTINGS_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        return {
          ...DEFAULT_SETTINGS,
          ...parsed,
          palette: parsed.palette || 'emerald'
        };
      }
    } catch (e) {
      console.error('Failed to read settings from storage', e);
    }
    return DEFAULT_SETTINGS;
  }

  saveSettings(settings: AppSettings): void {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (e) {
      console.error('Failed to save settings', e);
    }
  }

  getProgress(): UserProgressData {
    try {
      const stored = localStorage.getItem(PROGRESS_KEY);
      if (stored) {
        return { ...DEFAULT_PROGRESS, ...JSON.parse(stored) };
      }
    } catch (e) {
      console.error('Failed to read progress from storage', e);
    }
    return DEFAULT_PROGRESS;
  }

  saveProgress(progress: UserProgressData): void {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    } catch (e) {
      console.error('Failed to save progress', e);
    }
  }

  recordEvaluation(result: RecitationEvaluationResult): UserProgressData {
    const current = this.getProgress();
    const updatedHistory = [result, ...current.history].slice(0, 30); // Keep last 30
    
    // Check and update badges
    const updatedBadges = current.badges.map(b => {
      if (b.id === 'first_recitation' && !b.isEarned) {
        return { ...b, isEarned: true, earnedDate: new Date().toLocaleDateString('ar-SA') };
      }
      if (b.id === 'fatihah_mastery' && result.surahNumber === 1 && result.overallScore >= 85 && !b.isEarned) {
        return { ...b, isEarned: true, earnedDate: new Date().toLocaleDateString('ar-SA') };
      }
      return b;
    });

    const needsReview = result.spots.filter(s => s.status === 'needs_attention').length;
    const correctCount = result.spots.filter(s => s.status === 'correct').length;

    const newProgress: UserProgressData = {
      ...current,
      totalEvaluationsCount: current.totalEvaluationsCount + 1,
      totalMinutesPracticed: current.totalMinutesPracticed + Math.ceil(result.audioDurationSeconds / 60),
      completedAyahsCount: current.completedAyahsCount + 1,
      spotsUnderReviewCount: Math.max(0, current.spotsUnderReviewCount + needsReview - 1),
      masteredSpotsCount: current.masteredSpotsCount + correctCount,
      lastPracticedSurah: result.surahNumber,
      lastPracticedAyah: result.ayahNumber,
      history: updatedHistory,
      badges: updatedBadges
    };

    this.saveProgress(newProgress);
    return newProgress;
  }

  toggleBookmark(surahNumber: number, ayahNumber: number): boolean {
    const current = this.getProgress();
    const exists = current.savedBookmarks.some(
      b => b.surahNumber === surahNumber && b.ayahNumber === ayahNumber
    );

    let updatedBookmarks;
    let isNowBookmarked = false;

    if (exists) {
      updatedBookmarks = current.savedBookmarks.filter(
        b => !(b.surahNumber === surahNumber && b.ayahNumber === ayahNumber)
      );
    } else {
      updatedBookmarks = [
        ...current.savedBookmarks,
        { surahNumber, ayahNumber, addedAt: new Date().toISOString() }
      ];
      isNowBookmarked = true;
    }

    this.saveProgress({ ...current, savedBookmarks: updatedBookmarks });
    return isNowBookmarked;
  }

  isBookmarked(surahNumber: number, ayahNumber: number): boolean {
    const current = this.getProgress();
    return current.savedBookmarks.some(
      b => b.surahNumber === surahNumber && b.ayahNumber === ayahNumber
    );
  }

  wipeAllData(): void {
    try {
      localStorage.removeItem(SETTINGS_KEY);
      localStorage.removeItem(PROGRESS_KEY);
    } catch (e) {
      console.error('Failed to wipe data', e);
    }
  }

  exportDataJson(): string {
    const data = {
      exportedAt: new Date().toISOString(),
      appName: 'جود',
      version: '1.0.0',
      settings: this.getSettings(),
      progress: this.getProgress()
    };
    return JSON.stringify(data, null, 2);
  }
}

export const storageService = new StorageService();
