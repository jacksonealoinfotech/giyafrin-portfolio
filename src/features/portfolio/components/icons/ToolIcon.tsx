import { cn } from '@/lib/utils';

import type { ToolIconName } from '../../types/portfolio.types';

/** Simplified monogram badges referencing each tool's familiar colours. */
const monograms: Record<
  Exclude<ToolIconName, 'figma' | 'canva'>,
  { bg: string; fg: string; label: string }
> = {
  photoshop: { bg: '#001E36', fg: '#31A8FF', label: 'Ps' },
  illustrator: { bg: '#330000', fg: '#FF9A00', label: 'Ai' },
  indesign: { bg: '#49021F', fg: '#FF3366', label: 'Id' },
  aftereffects: { bg: '#00005B', fg: '#9999FF', label: 'Ae' },
};

export function ToolIcon({ name, className }: { name: ToolIconName; className?: string }) {
  if (name === 'figma') {
    return (
      <svg viewBox="0 0 56 56" className={cn('rounded-[14px]', className)} aria-hidden="true">
        <rect width="56" height="56" rx="14" fill="#1E1E1E" />
        <g transform="translate(18 10)">
          <path d="M5 0h5v10H5a5 5 0 0 1 0-10z" fill="#F24E1E" />
          <path d="M10 0h5a5 5 0 0 1 0 10h-5z" fill="#FF7262" />
          <path d="M5 10h5v10H5a5 5 0 0 1 0-10z" fill="#A259FF" />
          <circle cx="15" cy="15" r="5" fill="#1ABCFE" />
          <path d="M5 20h5v5a5 5 0 1 1-5-5z" fill="#0ACF83" />
        </g>
      </svg>
    );
  }
  if (name === 'canva') {
    return (
      <svg viewBox="0 0 56 56" className={cn('rounded-[14px]', className)} aria-hidden="true">
        <defs>
          <linearGradient id="canva-g" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#00C4CC" />
            <stop offset="1" stopColor="#7D2AE8" />
          </linearGradient>
        </defs>
        <rect width="56" height="56" rx="14" fill="url(#canva-g)" />
        <text
          x="28"
          y="37"
          textAnchor="middle"
          fill="#fff"
          fontFamily="var(--font-serif)"
          fontStyle="italic"
          fontSize="28"
        >
          C
        </text>
      </svg>
    );
  }
  const m = monograms[name];
  return (
    <svg viewBox="0 0 56 56" className={cn('rounded-[14px]', className)} aria-hidden="true">
      <rect width="56" height="56" rx="14" fill={m.bg} />
      <rect x="3" y="3" width="50" height="50" rx="11" fill="none" stroke={m.fg} strokeWidth="2" />
      <text
        x="28"
        y="36"
        textAnchor="middle"
        fill={m.fg}
        fontFamily="var(--font-display)"
        fontWeight="700"
        fontSize="22"
      >
        {m.label}
      </text>
    </svg>
  );
}
