import { animate, motion, useInView, useReducedMotion } from 'motion/react';
import { type ReactNode, useEffect, useId, useRef, useState } from 'react';

import { cn } from '@/lib/utils';

/* ----------------------------------------------------------------- Marquee */

interface MarqueeProps {
  items: readonly string[];
  className?: string;
  separator?: ReactNode;
  duration?: number;
  reverse?: boolean;
}

/** Infinite horizontal ticker. Duplicated content is hidden from screen readers. */
const defaultSeparator = <Asterisk className="size-[0.6em]" />;

export function Marquee({
  items,
  className,
  separator = defaultSeparator,
  duration = 36,
  reverse,
}: MarqueeProps) {
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {items.map((item, i) => (
        <li key={`${item}-${i}`} className="flex items-center gap-[0.5em] pr-[0.5em]">
          <span className="whitespace-nowrap">{item}</span>
          <span className="text-signal">{separator}</span>
        </li>
      ))}
    </ul>
  );
  return (
    <div className={cn('flex overflow-hidden', className)}>
      <div
        className="flex w-max animate-marquee motion-reduce:animate-none"
        style={{
          ['--marquee-duration' as string]: `${duration}s`,
          animationDirection: reverse ? 'reverse' : undefined,
        }}
      >
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- Asterisk */

export function Asterisk({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn('inline-block', className)}
      aria-hidden="true"
      fill="currentColor"
    >
      <path d="M10.6 0h2.8l-.5 9 7.6-5 1.4 2.4L13.8 10.6 21.9 14.6l-1.4 2.4-7.6-5 .5 9h-2.8l.5-9-7.6 5-1.4-2.4 8.1-4-8.1-4.1L3.5 4l7.6 5z" />
    </svg>
  );
}

/* ----------------------------------------------------------- Rotating badge */

interface RotatingBadgeProps {
  text: string;
  className?: string;
  children?: ReactNode;
}

/** Circular text badge that slowly rotates. */
export function RotatingBadge({ text, className, children }: RotatingBadgeProps) {
  const id = useId().replace(/:/g, '');
  return (
    <div className={cn('relative grid aspect-square place-items-center', className)}>
      <svg
        viewBox="0 0 200 200"
        className="absolute inset-0 size-full animate-spin-slow motion-reduce:animate-none"
        aria-hidden="true"
      >
        <defs>
          <path id={`circle-${id}`} d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
        </defs>
        <text className="fill-current font-display text-[15.5px] font-semibold uppercase tracking-[0.22em]">
          <textPath href={`#circle-${id}`}>{text}</textPath>
        </text>
      </svg>
      <div className="relative">{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ CountUp */

interface CountUpProps {
  value: number;
  suffix?: string;
  className?: string;
}

export function CountUp({ value, suffix = '', className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -15% 0px' });
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(0);
  const shown = reduce ? value : display;

  useEffect(() => {
    if (!inView || reduce) return undefined;
    const controls = animate(0, value, {
      duration: 1.8,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        setDisplay(Math.round(latest));
      },
    });
    return () => {
      controls.stop();
    };
  }, [inView, value, reduce]);

  return (
    <span ref={ref} className={className}>
      <span aria-hidden="true">
        {shown}
        {suffix}
      </span>
      <span className="sr-only">
        {value}
        {suffix}
      </span>
    </span>
  );
}

/* ------------------------------------------------------------- Pen curve */

/** A designer's bezier path with anchor points & handles, drawn on scroll-in. */
export function PenCurve({ className, play = true }: { className?: string; play?: boolean }) {
  const draw = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: {
      pathLength: 1,
      opacity: 1,
      transition: { duration: 1.8, ease: [0.65, 0, 0.35, 1] as const, delay: 0.6 },
    },
  };
  return (
    <motion.svg
      viewBox="0 0 400 220"
      className={className}
      aria-hidden="true"
      initial="hidden"
      animate={play ? 'visible' : 'hidden'}
      fill="none"
    >
      <motion.path
        variants={draw}
        d="M10 180 C 90 20, 190 20, 210 110 S 330 210, 390 40"
        stroke="currentColor"
        strokeWidth="2.5"
      />
      <g stroke="currentColor" strokeWidth="1.2">
        <motion.line variants={draw} x1="10" y1="180" x2="90" y2="20" strokeDasharray="4 4" />
        <motion.line variants={draw} x1="190" y1="20" x2="230" y2="200" strokeDasharray="4 4" />
        <motion.line variants={draw} x1="330" y1="210" x2="390" y2="40" strokeDasharray="4 4" />
      </g>
      {[
        [10, 180],
        [210, 110],
        [390, 40],
      ].map(([cx, cy]) => (
        <motion.rect
          key={`${cx}`}
          variants={{
            hidden: { scale: 0 },
            visible: { scale: 1, transition: { delay: 1.6, type: 'spring' } },
          }}
          x={(cx ?? 0) - 6}
          y={(cy ?? 0) - 6}
          width="12"
          height="12"
          className="fill-paper"
          stroke="currentColor"
          strokeWidth="2"
          style={{ transformOrigin: `${cx}px ${cy}px` }}
        />
      ))}
      {[
        [90, 20],
        [190, 20],
        [230, 200],
        [330, 210],
      ].map(([cx, cy]) => (
        <motion.circle
          key={`${cx}-${cy}`}
          variants={{
            hidden: { scale: 0 },
            visible: { scale: 1, transition: { delay: 1.8, type: 'spring' } },
          }}
          cx={cx}
          cy={cy}
          r="5"
          fill="currentColor"
          style={{ transformOrigin: `${cx}px ${cy}px` }}
        />
      ))}
    </motion.svg>
  );
}
