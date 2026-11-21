import React from 'react';

interface JoodLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'icon' | 'full' | 'emblem';
  textColor?: 'light' | 'dark' | 'auto';
  className?: string;
  showSubtitle?: boolean;
}

export const JoodLogo: React.FC<JoodLogoProps> = ({
  size = 'md',
  variant = 'full',
  textColor = 'auto',
  className = '',
  showSubtitle = true
}) => {
  // Dimensions map
  const sizeMap = {
    sm: { icon: 34, title: 'text-xl sm:text-2xl', sub: 'text-[9px]' },
    md: { icon: 42, title: 'text-2xl sm:text-3xl', sub: 'text-[10px]' },
    lg: { icon: 54, title: 'text-3xl sm:text-4xl', sub: 'text-xs' },
    xl: { icon: 70, title: 'text-4xl sm:text-5xl', sub: 'text-sm' }
  };

  const currentSize = sizeMap[size];

  // Determine Title & Subtitle Colors based on placement context with guaranteed contrast fallbacks
  let titleClasses = '';
  let subClasses = '';
  let starColor = '';
  let diacriticColor = '';

  if (textColor === 'light') {
    // For Dark backgrounds (TopAppBar, Hero Card)
    titleClasses = 'text-[#F9F7F1] drop-shadow-sm font-bold tracking-tight';
    subClasses = 'text-[#DFCA8E] font-medium opacity-90';
    starColor = 'text-[#DFCA8E]';
    diacriticColor = 'text-[#DFCA8E]';
  } else if (textColor === 'dark') {
    // For Light backgrounds (SideDrawer, Modals, Light cards) - Deep emerald & charcoal for maximum contrast
    titleClasses = 'text-[#0D3B2E] dark:text-[#F4EEDF] font-bold tracking-tight';
    subClasses = 'text-[#5C451D] dark:text-[#DFCA8E] font-bold opacity-85';
    starColor = 'text-[#C59B4B]';
    diacriticColor = 'text-[#C59B4B]';
  } else {
    // Auto: Adapts cleanly to theme light/dark
    titleClasses = 'text-[#1E1912] dark:text-[#FAF6EE] font-bold tracking-tight';
    subClasses = 'text-[#0D3B2E] dark:text-[#DFCA8E] font-medium';
    starColor = 'text-[#C59B4B]';
    diacriticColor = 'text-[#C59B4B]';
  }

  // Pure SVG Emblem:
  // 1. 8-Pointed Rub-el-Hizb Star Frame
  // 2. Open Quran Pages at the base
  // 3. Fluid Calligraphic "ج" flowing with acoustic soundwave arcs
  // 4. Luminous Central Jewel Dot
  const EmblemSvg = (
    <svg
      width={currentSize.icon}
      height={currentSize.icon}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="flex-shrink-0 drop-shadow-sm select-none transition-transform hover:scale-105 duration-200"
    >
      <defs>
        <linearGradient id="joodGoldGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#DFCA8E" />
          <stop offset="50%" stopColor="#C59B4B" />
          <stop offset="100%" stopColor="#85622C" />
        </linearGradient>

        <linearGradient id="quranPageGrad" x1="20" y1="36" x2="44" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FAF8F2" />
          <stop offset="100%" stopColor="#EADDC4" />
        </linearGradient>
      </defs>

      {/* 1. Base Decorative Octagram / Rub-el-Hizb Star Frame */}
      <rect
        x="8"
        y="8"
        width="48"
        height="48"
        rx="14"
        fill="var(--theme-primary, #0D3B2E)"
        stroke="url(#joodGoldGrad)"
        strokeWidth="1.8"
      />
      <rect
        x="8"
        y="8"
        width="48"
        height="48"
        rx="14"
        transform="rotate(45 32 32)"
        stroke="url(#joodGoldGrad)"
        strokeWidth="1.2"
        strokeOpacity="0.5"
      />

      {/* Inner subtle glow ring */}
      <circle cx="32" cy="32" r="23" stroke="url(#joodGoldGrad)" strokeWidth="0.8" strokeDasharray="2 3" opacity="0.6" />

      {/* 2. Open Quran Base Stand */}
      <path
        d="M17 46C22 43 27 44 32 46.5C37 44 42 43 47 46V48C42 45 37 46 32 48.5C27 46 22 45 17 48V46Z"
        fill="url(#joodGoldGrad)"
      />
      <path
        d="M18 43C23 40.5 27 41.5 32 44C37 41.5 41 40.5 46 43V45C41 42.5 37 43.5 32 46C27 43.5 23 42.5 18 45V43Z"
        fill="url(#quranPageGrad)"
        stroke="#C59B4B"
        strokeWidth="0.5"
      />

      {/* 3. Acoustic Soundwave Arcs */}
      <path
        d="M14 26C13 29 13 33 14 36"
        stroke="url(#joodGoldGrad)"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.8"
      />
      <path
        d="M50 26C51 29 51 33 50 36"
        stroke="url(#joodGoldGrad)"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.8"
      />

      {/* 4. Elegant Calligraphic "ج" */}
      <path
        d="M23 20.5C26 18.5 35 18 42 20C38 22 34 22.5 31 22.5C27 22.5 24.5 21.5 23 20.5Z"
        fill="url(#joodGoldGrad)"
      />
      <path
        d="M36 21C33 24 24 26 24 33C24 39.5 31.5 42 38 39.5C41 38.3 43 36 43.5 34C41 35.5 38 36.5 35 36.5C30 36.5 27.5 34 27.5 31.5C27.5 28 32 25.5 36 21Z"
        fill="url(#joodGoldGrad)"
      />

      {/* 5. Luminous Central Islamic Jewel Dot */}
      <polygon
        points="32.5,27.5 34.5,30 32.5,32.5 30.5,30"
        fill="#FFFFFF"
        filter="drop-shadow(0 0 3px #DFCA8E)"
      />
      <circle cx="32.5" cy="30" r="1.2" fill="url(#joodGoldGrad)" />
    </svg>
  );

  if (variant === 'icon') {
    return (
      <div className={`inline-flex items-center justify-center ${className}`}>
        {EmblemSvg}
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-2.5 sm:gap-3 select-none ${className}`}>
      {EmblemSvg}

      <div className="flex flex-col text-right">
        {/* Calligraphic Quranic Title with Authentic Natural Ligature */}
        <div className="flex items-center gap-1.5 leading-none">
          <span className={`font-quran ${currentSize.title} tracking-normal leading-none select-none ${titleClasses}`}>
            جَوْد
          </span>
          <span className={`text-[11px] font-mono select-none ${starColor}`}>
            ۞
          </span>
        </div>

        {/* Platform Purpose Subtitle */}
        {showSubtitle && (
          <p className={`${currentSize.sub} font-sans ${subClasses} mt-0.5 leading-tight tracking-wide hidden xs:block`}>
            منصة إتقان القرآن وأحكام التجويد
          </p>
        )}
      </div>
    </div>
  );
};
