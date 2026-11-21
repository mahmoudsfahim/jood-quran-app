import React, { useState, useMemo } from 'react';
import { TAJWEED_RULES_CATALOG } from '../data/tajweedRulesData';
import { TajweedRuleItem, TajweedCategory } from '../types';
import {
  GraduationCap,
  BookOpen,
  Volume2,
  Play,
  Pause,
  CheckCircle,
  AlertTriangle,
  Lightbulb,
  ShieldCheck,
  Search,
  X,
  Sparkles,
  Layers,
  Check
} from 'lucide-react';

export const TajweedRulesView: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [expandedRuleId, setExpandedRuleId] = useState<string>(TAJWEED_RULES_CATALOG[0].id);
  const [playingAudioUrl, setPlayingAudioUrl] = useState<string | null>(null);

  const categories: { id: string; label: string; icon?: string }[] = [
    { id: 'all', label: 'كافة الأحكام' },
    { id: 'qalqalah', label: 'أحكام القلقلة' },
    { id: 'ghunnah', label: 'أحكام الغنة ومراتبها' },
    { id: 'idgham', label: 'الإدغام العام بكافة أقسامه' },
    { id: 'noon_sakinah', label: 'النون الساكنة والتنوين' },
    { id: 'meem_sakinah', label: 'الميم الساكنة' },
    { id: 'mudood', label: 'أحكام المدود' },
    { id: 'tafkheem_tarqeeq', label: 'التفخيم والترقيق' },
    { id: 'lamat', label: 'اللامات السواكن' },
    { id: 'makharij_sifat', label: 'مخارج الحروف وصفاتها' },
    { id: 'waqf_ibtida', label: 'الوقف والابتداء والسكت' },
    { id: 'special_words', label: 'الكلمات الخاصة بحفص' }
  ];

  // Quick search presets
  const quickTags = [
    { label: 'القلقلة', query: 'قلقلة', cat: 'qalqalah' },
    { label: 'الغنة', query: 'غنة', cat: 'ghunnah' },
    { label: 'الإدغام', query: 'إدغام', cat: 'idgham' },
    { label: 'الإخفاء', query: 'إخفاء', cat: 'noon_sakinah' },
    { label: 'الإقلاب', query: 'إقلاب', cat: 'noon_sakinah' },
    { label: 'المد اللازم', query: 'لازم', cat: 'mudood' },
    { label: 'السكت', query: 'سكت', cat: 'waqf_ibtida' },
    { label: 'التسهيل والإمالة', query: 'تسهيل', cat: 'special_words' }
  ];

  const filteredRules = useMemo(() => {
    let list = TAJWEED_RULES_CATALOG;

    if (selectedCategory !== 'all') {
      list = list.filter(r => r.category === selectedCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(r =>
        r.title.toLowerCase().includes(q) ||
        r.shortSummary.toLowerCase().includes(q) ||
        r.fullDescription.toLowerCase().includes(q) ||
        r.categoryNameAr.toLowerCase().includes(q) ||
        (r.letters && r.letters.some(l => l.includes(q)))
      );
    }

    return list;
  }, [selectedCategory, searchQuery]);

  const playRuleAudio = (url?: string) => {
    if (!url) return;
    if (playingAudioUrl === url) {
      setPlayingAudioUrl(null);
      return;
    }
    const audio = new Audio(url);
    setPlayingAudioUrl(url);
    audio.play().catch(() => setPlayingAudioUrl(null));
    audio.onended = () => setPlayingAudioUrl(null);
    audio.onerror = () => setPlayingAudioUrl(null);
  };

  return (
    <div className="space-y-6 animate-fadeIn max-w-4xl mx-auto pb-28">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--theme-badge-bg,#E7F3EE)] text-[var(--theme-primary,#0D3B2E)] dark:text-[var(--theme-accent-light,#DFCA8E)] text-xs font-bold border border-[var(--theme-primary,#0D3B2E)]/20 shadow-xs">
          <GraduationCap className="w-4 h-4" />
          مكتبة «جود» التعليمية الشاملة للتجويد
        </div>
        <h1 className="text-2xl sm:text-3xl font-quran font-bold text-[#2A241A] dark:text-[#F4EEDF]">
          موسوعة أحكام التجويد ومخارج الحروف
        </h1>
        <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 max-w-xl mx-auto leading-relaxed">
          مرجع شامل وكامل لأحكام التلاوة والتجويد برواية حفص عن عاصم من طريق الشاطبية، مع الأمثلة الصوتية ونماذج التلاوة الصحيحة وأزمنة الغنن والقلقلة والمدود.
        </p>
      </div>

      {/* Search and Quick Filters */}
      <div className="p-4 rounded-3xl bg-[#FAF8F2] dark:bg-[#1E2923] border border-[#DDD1B4] dark:border-[#2C3E36] shadow-xs space-y-3">
        {/* Search Input Bar */}
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث عن أي حكم تجويدي (مثل: قلقلة، غنة، إدغام، إخفاء، مد، تفخيم، راء...)"
            className="w-full pr-10 pl-10 py-2.5 rounded-2xl bg-white dark:bg-[#141E1A] border border-[#DDD1B4] dark:border-[#2C3E36] text-xs sm:text-sm text-[#2A241A] dark:text-[#F4EEDF] placeholder-gray-400 focus:outline-hidden focus:ring-2 focus:ring-[var(--theme-accent,#C59B4B)]"
          />
          <Search className="w-4 h-4 text-gray-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="p-1 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 absolute left-3 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Quick shortcut tags */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[11px] font-bold text-gray-500 dark:text-gray-400 ml-1">
            وصول سريع:
          </span>
          {quickTags.map((tag, idx) => (
            <button
              key={idx}
              onClick={() => {
                setSelectedCategory(tag.cat);
                setSearchQuery('');
              }}
              className="px-2.5 py-1 rounded-xl bg-white dark:bg-[#141E1A] border border-[#DDD1B4] dark:border-[#2C3E36] hover:border-[var(--theme-accent,#C59B4B)] text-[11px] font-semibold text-gray-700 dark:text-gray-200 transition-all hover:scale-105 cursor-pointer shadow-2xs"
            >
              {tag.label}
            </button>
          ))}
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center justify-center gap-2 p-2 rounded-2xl bg-[#FAF8F2] dark:bg-[#1E2923] border border-[#DDD1B4] dark:border-[#2C3E36]">
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat.id;
          const count = cat.id === 'all'
            ? TAJWEED_RULES_CATALOG.length
            : TAJWEED_RULES_CATALOG.filter(r => r.category === cat.id).length;

          return (
            <button
              key={cat.id}
              onClick={() => {
                setSelectedCategory(cat.id);
                setSearchQuery('');
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                isSelected
                  ? 'bg-[var(--theme-primary,#0D3B2E)] text-white shadow-xs scale-[1.02]'
                  : 'text-[#2A241A] dark:text-[#F4EEDF] hover:bg-black/5 dark:hover:bg-white/5'
              }`}
            >
              <span>{cat.label}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                isSelected
                  ? 'bg-[var(--theme-accent,#C59B4B)] text-gray-900 font-bold'
                  : 'bg-black/10 dark:bg-white/10 text-gray-600 dark:text-gray-300'
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Results Count Header */}
      <div className="flex items-center justify-between px-1 text-xs text-gray-500 dark:text-gray-400">
        <span>الأحكام المعروضة: <strong>{filteredRules.length}</strong> حكم تجويدي</span>
        {searchQuery && (
          <span>نتائج البحث عن: «{searchQuery}»</span>
        )}
      </div>

      {/* Empty State */}
      {filteredRules.length === 0 && (
        <div className="text-center py-12 p-6 rounded-3xl bg-[#FAF8F2] dark:bg-[#1E2923] border border-[#DDD1B4] dark:border-[#2C3E36] space-y-3">
          <BookOpen className="w-10 h-10 mx-auto text-gray-400" />
          <h3 className="font-bold text-base text-[#2A241A] dark:text-[#F4EEDF]">
            لم نجد أحكاماً مطابقة لبحثك
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            جرّب البحث بكلمة أخرى مثل «قلقلة»، «غنة»، «إدغام»، أو اضغط على «كافة الأحكام».
          </p>
          <button
            onClick={() => {
              setSelectedCategory('all');
              setSearchQuery('');
            }}
            className="px-4 py-2 rounded-xl bg-[var(--theme-primary,#0D3B2E)] text-white text-xs font-bold cursor-pointer"
          >
            عرض كافة الأحكام
          </button>
        </div>
      )}

      {/* Rules List Cards */}
      <div className="space-y-4">
        {filteredRules.map((rule) => {
          const isExpanded = expandedRuleId === rule.id;

          return (
            <div
              key={rule.id}
              className={`rounded-3xl border transition-all duration-200 overflow-hidden ${
                isExpanded
                  ? 'border-[var(--theme-primary,#0D3B2E)] bg-[#FAF8F2] dark:bg-[#1E2923] shadow-md'
                  : 'border-[#DDD1B4] dark:border-[#2C3E36] bg-[#FAF8F2] dark:bg-[#1E2923] hover:border-[var(--theme-primary,#0D3B2E)]/60'
              }`}
            >
              {/* Rule Card Header */}
              <div
                onClick={() => setExpandedRuleId(isExpanded ? '' : rule.id)}
                className="p-5 cursor-pointer flex flex-wrap items-center justify-between gap-3 select-none"
              >
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-[var(--theme-badge-bg,#E7F3EE)] text-[var(--theme-primary,#0D3B2E)] dark:text-[var(--theme-accent-light,#DFCA8E)] flex items-center justify-center border border-[var(--theme-primary,#0D3B2E)]/20 shadow-xs flex-shrink-0">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-[#2A241A] dark:text-[#F4EEDF]">
                      {rule.title}
                    </h3>
                    <p className="text-xs text-[var(--theme-primary,#0D3B2E)] dark:text-[var(--theme-accent-light,#DFCA8E)] font-semibold mt-0.5">
                      {rule.categoryNameAr} • موثوقية التقييم الآلي: {rule.confidenceReliability}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-[var(--theme-primary,#0D3B2E)] dark:text-[var(--theme-accent-light,#DFCA8E)] font-bold px-3 py-1.5 rounded-xl bg-white/70 dark:bg-[#141E1A] border border-[#DDD1B4] dark:border-[#2C3E36]">
                    {isExpanded ? 'طيّ الشرح ▲' : 'عرض التفاصيل والأمثلة ▼'}
                  </span>
                </div>
              </div>

              {/* Short summary always previewed if closed */}
              {!isExpanded && (
                <div className="px-5 pb-4 text-xs text-gray-600 dark:text-gray-300 leading-relaxed -mt-1">
                  {rule.shortSummary}
                </div>
              )}

              {/* Expanded Rule Details */}
              {isExpanded && (
                <div className="px-5 pb-6 pt-3 border-t border-[#DDD1B4]/60 dark:border-[#2C3E36] space-y-4 animate-fadeIn">
                  {/* Detailed Description */}
                  <div className="p-4 rounded-2xl bg-white/80 dark:bg-[#141E1A] border border-[#DDD1B4] dark:border-[#2C3E36] text-xs sm:text-sm text-[#2A241A] dark:text-[#F4EEDF] leading-relaxed shadow-2xs">
                    {rule.fullDescription}
                  </div>

                  {/* Levels / Degrees if available */}
                  {rule.levels && rule.levels.length > 0 && (
                    <div className="p-4 rounded-2xl bg-[var(--theme-badge-bg,#E7F3EE)]/50 dark:bg-[#16241F] border border-[var(--theme-primary,#0D3B2E)]/20 space-y-2">
                      <span className="text-xs font-bold text-[var(--theme-primary,#0D3B2E)] dark:text-[var(--theme-accent-light,#DFCA8E)] flex items-center gap-1.5">
                        <Layers className="w-4 h-4" />
                        مراتب ودرجات الحكم:
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {rule.levels.map((lvl, lIdx) => (
                          <div
                            key={lIdx}
                            className="text-xs p-2.5 rounded-xl bg-white/90 dark:bg-[#141E1A] border border-[#DDD1B4] dark:border-[#2C3E36] text-gray-800 dark:text-gray-200"
                          >
                            • {lvl}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Letters and Conditions Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {/* Letters */}
                    {rule.letters && rule.letters.length > 0 && (
                      <div className="p-4 rounded-2xl bg-white/80 dark:bg-[#141E1A] border border-[#DDD1B4] dark:border-[#2C3E36]">
                        <span className="text-xs font-bold text-[#2A241A] dark:text-[#F4EEDF] block mb-2">
                          حروف الحكم ({rule.letters.length}):
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {rule.letters.map((ltr, lIdx) => (
                            <span
                              key={lIdx}
                              className="px-2.5 py-1 rounded-xl bg-[#FAF8F2] dark:bg-[#1E2923] border border-[#DDD1B4] dark:border-[#2C3E36] text-[var(--theme-primary,#0D3B2E)] dark:text-[var(--theme-accent-light,#DFCA8E)] font-quran text-lg font-bold shadow-xs"
                            >
                              {ltr}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Conditions */}
                    <div className="p-4 rounded-2xl bg-white/80 dark:bg-[#141E1A] border border-[#DDD1B4] dark:border-[#2C3E36]">
                      <span className="text-xs font-bold text-[#2A241A] dark:text-[#F4EEDF] block mb-2">
                        شروط وضوابط التطبيق:
                      </span>
                      <ul className="text-xs text-gray-600 dark:text-gray-300 space-y-1.5 leading-relaxed">
                        {Array.isArray(rule.conditions) ? (
                          rule.conditions.map((cond, cIdx) => (
                            <li key={cIdx} className="flex items-start gap-1.5">
                              <Check className="w-3.5 h-3.5 text-[var(--theme-primary,#0D3B2E)] dark:text-[var(--theme-accent,#C59B4B)] flex-shrink-0 mt-0.5" />
                              <span>{cond}</span>
                            </li>
                          ))
                        ) : (
                          <li>{rule.conditions}</li>
                        )}
                      </ul>
                    </div>
                  </div>

                  {/* Practical Examples with Quranic Audio */}
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-[#2A241A] dark:text-[#F4EEDF] block">
                      أمثلة قرآنية تطبيقية بصوت كبار القراء:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {rule.examples.map((ex, eIdx) => {
                        const isThisPlaying = playingAudioUrl === ex.audioUrl;
                        return (
                          <div
                            key={eIdx}
                            className="p-3.5 rounded-2xl bg-white dark:bg-[#141E1A] border border-[#DDD1B4] dark:border-[#2C3E36] flex items-center justify-between gap-3 shadow-2xs"
                          >
                            <div>
                              <span className="font-quran text-lg text-[#2A241A] dark:text-[#F4EEDF] block">
                                {ex.highlightedPart || ex.ayahText}
                              </span>
                              <span className="text-[10px] text-gray-500 dark:text-gray-400 block mt-0.5">
                                سورة {ex.surahName} (آية {ex.ayahNumber}) • {ex.ruleDetail}
                              </span>
                            </div>

                            {ex.audioUrl && (
                              <button
                                onClick={() => playRuleAudio(ex.audioUrl)}
                                className={`w-9 h-9 rounded-full flex items-center justify-center transition-all cursor-pointer flex-shrink-0 ${
                                  isThisPlaying
                                    ? 'bg-[var(--theme-accent,#C59B4B)] text-gray-900 shadow-md scale-105'
                                    : 'bg-[var(--theme-primary,#0D3B2E)] text-white hover:bg-[var(--theme-primary-light,#165643)]'
                                }`}
                                title={isThisPlaying ? "إيقاف الاستماع" : "استمع للأداء النموذجي المرتل بصوت الشيخ الحصري"}
                              >
                                {isThisPlaying ? (
                                  <Pause className="w-4 h-4 fill-current animate-pulse" />
                                ) : (
                                  <Volume2 className="w-4 h-4" />
                                )}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* How to Practice */}
                  {rule.howToPractice && (
                    <div className="p-3.5 rounded-2xl bg-white/70 dark:bg-[#141E1A] border border-[#DDD1B4] dark:border-[#2C3E36] text-xs text-gray-700 dark:text-gray-300">
                      <strong className="text-[#2A241A] dark:text-[#F4EEDF] block mb-1">
                        🎯 كيفية التدريب العملي السليم:
                      </strong>
                      {rule.howToPractice}
                    </div>
                  )}

                  {/* Common Pitfalls / Mistakes */}
                  {rule.commonMistakes && (
                    <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 space-y-1">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 dark:text-amber-300">
                        <AlertTriangle className="w-4 h-4" />
                        تنبيهات للأخطاء الشائعة أثناء التسميع والتلاوة:
                      </div>
                      <p className="text-xs text-amber-800 dark:text-amber-200 pr-5 leading-relaxed">
                        {rule.commonMistakes}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
