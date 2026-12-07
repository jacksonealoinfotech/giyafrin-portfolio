import { cn } from '@/lib/utils';

import type { ServiceIconName } from '../../types/portfolio.types';

/**
 * Custom geometric service icons. `currentColor` draws the lines,
 * `.accent` shapes pick up the signal colour.
 */
const paths: Record<ServiceIconName, React.ReactNode> = {
  identity: (
    <>
      <circle cx="20" cy="24" r="12" className="accent" />
      <rect x="22" y="14" width="20" height="20" />
      <path d="M8 42h32" />
    </>
  ),
  logo: (
    <>
      <path d="M8 38 C 14 10, 34 10, 40 38" />
      <path d="M8 38 L 16 12" strokeDasharray="3 3" />
      <path d="M40 38 L 32 12" strokeDasharray="3 3" />
      <rect x="5" y="35" width="6" height="6" className="accent" />
      <rect x="37" y="35" width="6" height="6" className="accent" />
      <circle cx="16" cy="12" r="2.5" />
      <circle cx="32" cy="12" r="2.5" />
    </>
  ),
  social: (
    <>
      <rect x="6" y="6" width="16" height="16" />
      <rect x="26" y="6" width="16" height="16" className="accent" />
      <rect x="6" y="26" width="16" height="16" />
      <path d="M34 40 l-6 -6 a3.6 3.6 0 0 1 6 -4 a3.6 3.6 0 0 1 6 4z" />
    </>
  ),
  poster: (
    <>
      <rect x="10" y="4" width="28" height="40" />
      <circle cx="28" cy="16" r="7" className="accent" />
      <path d="M15 28h18M15 33h18M15 38h10" />
    </>
  ),
  packaging: (
    <>
      <path d="M24 6 L42 14 V34 L24 42 L6 34 V14 Z" />
      <path d="M6 14 L24 22 L42 14 M24 22 V42" />
      <path d="M15 10 L33 18 V24" className="accent-stroke" />
    </>
  ),
  print: (
    <>
      <circle cx="18" cy="18" r="10" />
      <circle cx="30" cy="18" r="10" className="accent" />
      <circle cx="24" cy="29" r="10" />
      <path d="M8 44h32" />
    </>
  ),
  marketing: (
    <>
      <path d="M8 20 v10 h6 l16 9 V11 l-16 9z" />
      <path d="M14 30 l3 10 h5 l-3 -10" />
      <path d="M36 18 c3 2 3 10 0 12" className="accent-stroke" />
      <path d="M40 14 c6 5 6 15 0 20" className="accent-stroke" />
    </>
  ),
  illustration: (
    <>
      <path d="M34 6 l8 8 L18 38 l-10 2 2 -10z" />
      <path d="M30 10 l8 8" />
      <path d="M6 44 c6 -4 10 2 16 -2 s8 -4 14 0" className="accent-stroke" />
    </>
  ),
};

export function ServiceIcon({ name, className }: { name: ServiceIconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn(
        '[&_.accent]:fill-signal [&_.accent]:stroke-none [&_.accent-stroke]:stroke-signal',
        className,
      )}
    >
      {paths[name]}
    </svg>
  );
}
