// Core Data Models for «جود» Quran & Tajweed Application

export type RiwayahName = 
  | 'حفص عن عاصم من طريق الشاطبية'
  | 'ورش عن نافع من طريق الأزرق'
  | 'قالون عن نافع';

export interface Reciter {
  id: string;
  name: string;
  riwayah: RiwayahName;
  style: 'مرتل' | 'مجود' | 'معلم' | 'تعليمي';
  audioIdentifier: string; // e.g. everyAyah identifier or CDN
  sourceName: string;
  sampleAyahUrl?: string;
  bio?: string;
  quranComId?: number; // Quran.com recitation resource ID for gapless Surah streams
}

export interface SurahMeta {
  number: number;
  name: string;
  transliteration: string;
  englishName: string;
  revelationType: 'مكية' | 'مدنية';
  numberOfAyahs: number;
  juzNumber: number;
  pageNumber: number;
  bismillahPre: boolean;
}

export interface AyahTiming {
  wordIndex: number;
  word: string;
  startMs: number;
  endMs: number;
}

export interface Ayah {
  numberInSurah: number;
  surahNumber: number;
  numberInQuran: number;
  textUthmani: string;
  textSimple: string;
  juz: number;
  page: number;
  hizbQuarter: number;
  sajda: boolean;
  audioUrl?: string;
  words?: {
    id: number;
    position: number;
    textUthmani: string;
    textSimple: string;
    tajweedRule?: string;
  }[];
  timings?: AyahTiming[];
}

export type TajweedCategory = 
  | 'noon_sakinah'      // أحكام النون الساكنة والتنوين
  | 'qalqalah'          // أحكام القلقلة ومراتبها
  | 'ghunnah'           // أحكام الغنة ومراتبها
  | 'idgham'            // أحكام الإدغام العام (المتماثلان، المتقاربان، المتجانسان)
  | 'meem_sakinah'      // أحكام الميم الساكنة
  | 'mudood'            // أحكام المدود
  | 'lamat'             // أحكام اللامات السواكن
  | 'tafkheem_tarqeeq'  // التفخيم والترقيق
  | 'makharij_sifat'    // مخارج الحروف وصفاتها
  | 'waqf_ibtida'       // أحكام الوقف والابتداء
  | 'special_words';    // الكلمات القرآنية الخاصة برواية حفص

export interface TajweedRuleItem {
  id: string;
  title: string;
  category: TajweedCategory;
  categoryNameAr: string;
  shortSummary: string;
  fullDescription: string;
  conditions: string[];
  letters: string[];
  levels?: string[];
  examples: {
    ayahText: string;
    surahName: string;
    ayahNumber: number;
    highlightedPart: string;
    ruleDetail: string;
    audioUrl?: string;
  }[];
  howToPractice: string;
  commonMistakes: string;
  confidenceReliability: 'عالية جدًا' | 'عالية' | 'متوسطة (تتطلب معلّمًا)';
}

export type SpotCategory = 'letter_pronunciation' | 'tajweed_attribute';

export interface TajweedEvaluationSpot {
  id: string;
  wordIndex: number;
  wordText: string;
  ruleId: string;
  ruleTitle: string;
  category: SpotCategory;
  categoryTitle: string;
  confidence: number; // 0.00 to 1.00
  status: 'correct' | 'needs_attention' | 'uncertain';
  expectedSound: string;
  observedSound: string;
  pedagogicalNote: string;
  practiceTip: string;
  referenceAudioTimestamp?: { start: number; end: number };
  sampleAudioUrl?: string;
}

export type TasmeeViewMode = 'blind' | 'hint' | 'visible';

export interface TasmeeWordEvaluation {
  wordIndex: number;
  wordText: string;
  memorizationStatus: 'recalled_correct' | 'hesitated' | 'forgotten_skipped';
  tajweedStatus: 'accurate' | 'needs_attention' | 'uncertain';
  feedbackNote?: string;
}

export interface RecitationEvaluationResult {
  id: string;
  timestamp: string;
  surahNumber: number;
  ayahNumber: number;
  surahName: string;
  ayahText: string;
  mode: 'beginner' | 'advanced';
  tasmeeViewMode: TasmeeViewMode;
  audioDurationSeconds: number;
  overallScore: number; // 0 - 100
  memorizationScore: number; // 0 - 100 صحة الحفظ والاستذكار
  accuracyPronunciationScore: number; // صحة مخارج الحروف
  accuracyTajweedScore: number; // أحكام التجويد والصفات
  wordsEvaluation?: TasmeeWordEvaluation[];
  memorizationNote: string;
  spots: TajweedEvaluationSpot[];
  uncertainSpotsCount: number;
  confidenceThreshold: number;
  engineName: string;
  engineVersion: string;
  isSimulatedEngine: boolean;
  userAudioBlobUrl?: string;
  riwayah: RiwayahName;
}

export interface UserLearningGoal {
  dailyPracticeMinutes: number;
  weeklyTargetDays: number;
  activePlan: 'juz_amma' | 'surah_mulk' | 'surah_kahf' | 'custom';
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  iconName: string;
  isEarned: boolean;
  earnedDate?: string;
}

export interface UserProgressData {
  totalMinutesPracticed: number;
  completedAyahsCount: number;
  totalEvaluationsCount: number;
  spotsUnderReviewCount: number;
  masteredSpotsCount: number;
  lastPracticedSurah: number;
  lastPracticedAyah: number;
  history: RecitationEvaluationResult[];
  savedBookmarks: { surahNumber: number; ayahNumber: number; addedAt: string }[];
  goals: UserLearningGoal;
  badges: Badge[];
}

export type AppPalette = 'emerald' | 'gold' | 'navy' | 'modern';
export type ReadingTheme = 'cream' | 'darkSlate' | 'pureBlack' | 'pureWhite';
export type FontSizeLevel = 'normal' | 'large' | 'xlarge';
export type QuranFontFamily = 'kfgqpc' | 'amiri' | 'scheherazade' | 'noto';

export interface AppSettings {
  palette: AppPalette;
  theme: ReadingTheme;
  fontSize: FontSizeLevel;
  quranFont: QuranFontFamily;
  reduceMotion: boolean;
  selectedReciterId: string;
  autoPlayNextAyah: boolean;
  repeatMode: 'none' | 'single' | 'range' | 'three_times';
  playbackSpeed: number; // 0.75, 1.0, 1.25, 1.5
  evaluationMode: 'beginner' | 'advanced';
  confidenceThreshold: number; // e.g. 0.85
  saveAudioInBrowser: boolean;
}
