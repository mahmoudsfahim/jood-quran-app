import React from 'react';

export interface TajweedToken {
  type: 'plain' | 'tajweed';
  text: string;
  ruleCode?: string;
  ruleTitle?: string;
  colorClass?: string;
  hexColor?: string;
  explanation?: string;
}

export interface TajweedRuleInfo {
  code: string;
  title: string;
  category: string;
  colorClass: string;
  hexColor: string;
  explanation: string;
}

export const TAJWEED_RULES_CATALOG: Record<string, TajweedRuleInfo> = {
  // المدود (Madd) - درجات الأحمر والبرتقالي
  m: {
    code: 'm',
    title: 'مد لازم (٦ حركات)',
    category: 'المدود',
    colorClass: 'text-[#DC2626] font-bold drop-shadow-xs',
    hexColor: '#DC2626',
    explanation: 'مد لازم كلمي أو حرفي يُمد بمقدار ٦ حركات وجوباً'
  },
  o: {
    code: 'o',
    title: 'مد واجب متصل / جائز منفصل (٤-٥ حركات)',
    category: 'المدود',
    colorClass: 'text-[#EA580C] font-semibold',
    hexColor: '#EA580C',
    explanation: 'مد متصل أو منفصل يُمد بمقدار ٤ أو ٥ حركات'
  },
  p: {
    code: 'p',
    title: 'مد عارض للسكون (٢-٤-٦ حركات)',
    category: 'المدود',
    colorClass: 'text-[#D97706] font-medium',
    hexColor: '#D97706',
    explanation: 'مد عارض للسكون يمد بمقدار حركتين أو أربع أو ست عند الوقف'
  },
  n: {
    code: 'n',
    title: 'مد طبيعي (حركتان)',
    category: 'المدود',
    colorClass: 'text-[#B45309]',
    hexColor: '#B45309',
    explanation: 'مد طبيعي لا تقوم ذات الحرف إلا به ومقداره حركتان'
  },
  a: {
    code: 'a',
    title: 'مد بدل / صلة (حركتان)',
    category: 'المدود',
    colorClass: 'text-[#E11D48]',
    hexColor: '#E11D48',
    explanation: 'مد بدل أو صلة صغرى'
  },

  // القلقلة (Qalqalah) - الأزرق السماوي
  q: {
    code: 'q',
    title: 'قلقلة (قطب جد)',
    category: 'القلقلة',
    colorClass: 'text-[#0284C7] font-bold',
    hexColor: '#0284C7',
    explanation: 'اضطراب في مخرج الحرف الساكن (ق، ط، ب، ج، د) عند النطق به'
  },

  // الغنن والأحكام (Ghunnah, Ikhfa, Idgham, Iqlab) - الأخضر والتركواز
  g: {
    code: 'g',
    title: 'غنة مشددة (حركتان)',
    category: 'الغنن',
    colorClass: 'text-[#16A34A] font-bold',
    hexColor: '#16A34A',
    explanation: 'غنة في النون أو الميم المشددتين بمقدار حركتين'
  },
  f: {
    code: 'f',
    title: 'إخفاء بغنة (حركتان)',
    category: 'النون والميم',
    colorClass: 'text-[#0D9488] font-medium',
    hexColor: '#0D9488',
    explanation: 'إخفاء النون الساكنة أو التنوين أو الميم الساكنة مع بقاء الغنة'
  },
  u: {
    code: 'u',
    title: 'إقلاب',
    category: 'النون والميم',
    colorClass: 'text-[#2563EB] font-bold',
    hexColor: '#2563EB',
    explanation: 'قلب النون الساكنة أو التنوين ميماً مخفاة بغنة عند الباء'
  },
  d: {
    code: 'd',
    title: 'إدغام بغنة',
    category: 'النون والميم',
    colorClass: 'text-[#059669] font-medium',
    hexColor: '#059669',
    explanation: 'إدغام النون الساكنة أو التنوين في حروف (ينمو) مع الغنة'
  },
  w: {
    code: 'w',
    title: 'إدغام بغير غنة',
    category: 'النون والميم',
    colorClass: 'text-[#64748B]',
    hexColor: '#64748B',
    explanation: 'إدغام النون الساكنة أو التنوين في اللام والراء دون غنة'
  },

  // حروف لا تُلفظ وصلاً (Silent / Hamzat Wasl) - الرمادي الخافت
  h: {
    code: 'h',
    title: 'همزة وصل (تسقط وصلاً)',
    category: 'حروف لا تُلفظ',
    colorClass: 'text-[#94A3B8] opacity-75 font-light',
    hexColor: '#94A3B8',
    explanation: 'همزة وصل تثبت ابتداءً وتسقط في درج الكلام'
  },
  s: {
    code: 's',
    title: 'حرف لا يُلفظ',
    category: 'حروف لا تُلفظ',
    colorClass: 'text-[#94A3B8] opacity-75 font-light',
    hexColor: '#94A3B8',
    explanation: 'حرف مكتوب ولا يُلفظ مثل الألف الفارقة'
  },
  l: {
    code: 'l',
    title: 'لام شمسية (مدغمة)',
    category: 'حروف لا تُلفظ',
    colorClass: 'text-[#94A3B8] opacity-75 font-light',
    hexColor: '#94A3B8',
    explanation: 'لام شمسية تدغم في الحرف الشمسي الذي يليها ولا تُنطق'
  }
};

/**
 * Clean a tajweed-encoded string to standard Uthmani text
 */
export function cleanTajweedString(rawText: string): string {
  if (!rawText) return '';
  return rawText.replace(/\[[a-z]+(?::\d+)?\[([^\]]*)\]/g, '$1');
}

/**
 * Parse a tajweed-encoded string into tokens with formatting metadata
 */
export function parseTajweedTokens(rawText: string): TajweedToken[] {
  if (!rawText) return [];
  const tokens: TajweedToken[] = [];
  const pattern = /\[([a-z]+)(?::\d+)?\[([^\]]*)\]/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(rawText)) !== null) {
    const [fullMatch, ruleCode, content] = match;
    const matchIndex = match.index;

    // Plain text before the tag
    if (matchIndex > lastIndex) {
      tokens.push({
        type: 'plain',
        text: rawText.substring(lastIndex, matchIndex)
      });
    }

    // Tagged Tajweed token
    const ruleInfo = TAJWEED_RULES_CATALOG[ruleCode];
    tokens.push({
      type: 'tajweed',
      text: content,
      ruleCode: ruleCode,
      ruleTitle: ruleInfo ? ruleInfo.title : ruleCode,
      colorClass: ruleInfo ? ruleInfo.colorClass : 'text-inherit',
      hexColor: ruleInfo ? ruleInfo.hexColor : undefined,
      explanation: ruleInfo ? ruleInfo.explanation : undefined
    });

    lastIndex = matchIndex + fullMatch.length;
  }

  // Any remaining plain text at the end
  if (lastIndex < rawText.length) {
    tokens.push({
      type: 'plain',
      text: rawText.substring(lastIndex)
    });
  }

  return tokens;
}

export interface TajweedVerseRendererProps {
  rawText: string;
  enableColor?: boolean;
  className?: string;
  activeWordIndex?: number;
  maskingLevel?: 'none' | 'first_word' | 'all';
  revealedWords?: Set<number>;
  onToggleRevealWord?: (wordIndex: number) => void;
}

/**
 * React Component to render Tajweed colored verse text with word-by-word active sync and memorization masking
 */
export const TajweedVerseRenderer: React.FC<TajweedVerseRendererProps> = ({
  rawText,
  enableColor = true,
  className = '',
  activeWordIndex = -1,
  maskingLevel = 'none',
  revealedWords,
  onToggleRevealWord
}) => {
  if (!rawText) return null;

  // Split raw text into individual words
  const rawWords = rawText.trim().split(/\s+/);

  return (
    <span className={className}>
      {rawWords.map((rawWord, wIdx) => {
        const isMasked =
          maskingLevel === 'all'
            ? !(revealedWords && revealedWords.has(wIdx))
            : maskingLevel === 'first_word'
            ? wIdx > 0 && !(revealedWords && revealedWords.has(wIdx))
            : false;

        const isActiveWord = activeWordIndex === wIdx;

        const tokens = enableColor
          ? parseTajweedTokens(rawWord)
          : [{ type: 'plain' as const, text: cleanTajweedString(rawWord) }];

        const wordContent = tokens.map((token, idx) => {
          if (token.type === 'tajweed' && token.colorClass) {
            return (
              <span
                key={idx}
                className={`${token.colorClass} transition-colors inline`}
                title={token.ruleTitle ? `${token.ruleTitle}: ${token.explanation}` : undefined}
              >
                {token.text}
              </span>
            );
          }
          return <span key={idx}>{token.text}</span>;
        });

        if (isMasked) {
          return (
            <span
              key={wIdx}
              onClick={(e) => {
                e.stopPropagation();
                onToggleRevealWord?.(wIdx);
              }}
              title="انقر لكشف الكلمة المخفية"
              className="inline-block mx-1 px-2 py-0.5 rounded-lg bg-[#DDD1B4]/70 dark:bg-[#3B342B]/70 border border-dashed border-[#85622C]/40 text-transparent select-none cursor-pointer filter blur-[3px] hover:blur-none hover:text-inherit transition-all active:scale-95"
            >
              {wordContent}
            </span>
          );
        }

        return (
          <span
            key={wIdx}
            className={`inline-block mx-0.5 px-0.5 rounded-md transition-all duration-150 ${
              isActiveWord
                ? 'bg-[#C59B4B]/30 dark:bg-[#C59B4B]/40 ring-2 ring-[#C59B4B] shadow-sm scale-105 font-bold'
                : ''
            }`}
          >
            {wordContent}
          </span>
        );
      })}
    </span>
  );
};
