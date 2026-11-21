import React from 'react';

interface IslamicStarBadgeProps {
  number: number | string;
  size?: 'sm' | 'md' | 'lg';
  active?: boolean;
}

export const IslamicStarBadge: React.FC<IslamicStarBadgeProps> = ({
  number,
  size = 'md',
  active = false
}) => {
  const dimensions = {
    sm: { width: 32, height: 32, font: 'text-[11px]' },
    md: { width: 40, height: 40, font: 'text-xs' },
    lg: { width: 48, height: 48, font: 'text-sm' },
  }[size];

  return (
    <div
      className={`relative inline-flex items-center justify-center font-mono font-bold select-none transition-transform ${dimensions.font}`}
      style={{ width: dimensions.width, height: dimensions.height }}
    >
      <svg
        viewBox="0 0 48 48"
        className="absolute inset-0 w-full h-full drop-shadow-xs"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* First square */}
        <rect
          x="8"
          y="8"
          width="32"
          height="32"
          rx="3"
          className={active ? 'fill-[#85622C] stroke-[#C59B4B]' : 'fill-[#FAF8F2] dark:fill-[#25211B] stroke-[#DDD1B4] dark:stroke-[#3B342B]'}
          strokeWidth="1.5"
        />
        {/* Second square rotated 45 degrees */}
        <rect
          x="8"
          y="8"
          width="32"
          height="32"
          rx="3"
          transform="rotate(45 24 24)"
          className={active ? 'fill-[#85622C] stroke-[#C59B4B]' : 'fill-[#FAF8F2] dark:fill-[#25211B] stroke-[#DDD1B4] dark:stroke-[#3B342B]'}
          strokeWidth="1.5"
        />
        {/* Inner subtle circle */}
        <circle
          cx="24"
          cy="24"
          r="14"
          className={active ? 'stroke-[#C59B4B]/40' : 'stroke-[#DDD1B4]/60 dark:stroke-[#3B342B]'}
          strokeWidth="1"
          strokeDasharray="2 2"
        />
      </svg>
      <span
        className={`relative z-10 font-bold ${
          active
            ? 'text-white'
            : 'text-[#85622C] dark:text-[#DFCA8E]'
        }`}
      >
        {number}
      </span>
    </div>
  );
};
