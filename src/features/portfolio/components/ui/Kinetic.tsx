import {
  motion,
  type MotionValue,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react';
import { type ReactNode, useRef } from 'react';

import { cn } from '@/lib/utils';

/* ----------------------------------------------------------- Roll text */

/**
 * Hover text roll: the label slides up and an identical copy rolls in from below.
 * Put it inside an element with the `group` class.
 */
export function RollText({ children, className }: { children: string; className?: string }) {
  return (
    <span className={cn('relative inline-flex overflow-hidden', className)}>
      <span className="block transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:-translate-y-full group-focus-visible:-translate-y-full motion-reduce:transition-none">
        {children}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-full block transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:-translate-y-full group-focus-visible:-translate-y-full motion-reduce:transition-none"
      >
        {children}
      </span>
    </span>
  );
}

/* ------------------------------------------------------ Velocity marquee */

function wrap(min: number, max: number, v: number) {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
}

interface VelocityMarqueeProps {
  children: ReactNode;
  /** Base speed in % of the track per second. Negative moves left; scrolling up reverses it. */
  baseVelocity?: number;
  className?: string;
  /** Skew the text with scroll speed. */
  skew?: boolean;
}

/**
 * A marquee that speeds up and reverses with scroll velocity, and leans into the motion.
 * Four copies of the content are rendered; one copy is 25% of the track.
 */
export function VelocityMarquee({
  children,
  baseVelocity = -3,
  className,
  skew = true,
}: VelocityMarqueeProps) {
  const reduce = useReducedMotion();
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 400 });
  const velocityFactor = useTransform(smoothVelocity, [-1000, 0, 1000], [-4, 0, 4], {
    clamp: false,
  });
  const skewX = useTransform(smoothVelocity, [-2500, 0, 2500], [12, 0, -12]);
  const x = useTransform(baseX, (v) => `${wrap(-25, 0, v)}%`);
  const direction = useRef(1);

  useAnimationFrame((_, delta) => {
    if (reduce) return;
    let moveBy = direction.current * baseVelocity * (delta / 1000);
    const factor = velocityFactor.get();
    if (factor < 0) direction.current = -1;
    else if (factor > 0) direction.current = 1;
    moveBy += direction.current * moveBy * factor;
    baseX.set(baseX.get() + moveBy);
  });

  return (
    <div className={cn('flex overflow-hidden whitespace-nowrap', className)}>
      <motion.div
        className="flex w-max flex-nowrap"
        style={{ x, skewX: skew && !reduce ? skewX : 0 }}
      >
        {[0, 1, 2, 3].map((copy) => (
          <div
            key={copy}
            aria-hidden={copy > 0 || undefined}
            className="flex shrink-0 items-center"
          >
            {children}
          </div>
        ))}
      </motion.div>
    </div>
  );
}

/* -------------------------------------------------------- Scroll highlight */

function HighlightWord({
  word,
  range,
  progress,
}: {
  word: string;
  range: [number, number];
  progress: MotionValue<number>;
}) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  const y = useTransform(progress, range, [6, 0]);
  return (
    <span className="relative mr-[0.25em] inline-block">
      <motion.span style={{ opacity, y }} className="inline-block">
        {word}
      </motion.span>
    </span>
  );
}

interface ScrollHighlightProps {
  text: string;
  className?: string;
  /** Words (exact match, punctuation included) rendered with the accent style. */
  accentWords?: string[];
  accentClassName?: string;
}

const NO_WORDS: string[] = [];

/** Paragraph whose words light up one by one as it scrolls through the viewport. */
export function ScrollHighlight({
  text,
  className,
  accentWords = NO_WORDS,
  accentClassName,
}: ScrollHighlightProps) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] });
  const words = text.split(' ');

  return (
    <p ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, i) => {
          const start = i / words.length;
          const end = start + 1 / words.length;
          return (
            <span
              key={`${word}-${i}`}
              className={accentWords.includes(word) ? accentClassName : undefined}
            >
              <HighlightWord word={word} range={[start, end]} progress={scrollYProgress} />
            </span>
          );
        })}
      </span>
    </p>
  );
}

/* ------------------------------------------------------------- Tilt card */

/** Subtle 3D tilt toward the pointer (fine pointers only). */
export function Tilt({
  children,
  className,
  max = 5,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
}) {
  const reduce = useReducedMotion();
  const rx = useSpring(0, { stiffness: 160, damping: 18 });
  const ry = useSpring(0, { stiffness: 160, damping: 18 });

  return (
    <motion.div
      className={cn('[transform-style:preserve-3d]', className)}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 1100 }}
      onPointerMove={(event) => {
        if (reduce || event.pointerType !== 'mouse') return;
        const rect = event.currentTarget.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width - 0.5;
        const py = (event.clientY - rect.top) / rect.height - 0.5;
        ry.set(px * max * 2);
        rx.set(-py * max * 2);
      }}
      onPointerLeave={() => {
        rx.set(0);
        ry.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

/* --------------------------------------------------------- Scroll parallax */

/** Moves its child vertically relative to scroll for depth. */
export function Parallax({
  children,
  className,
  offset = 60,
}: {
  children: ReactNode;
  className?: string;
  offset?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [offset, -offset]);
  return (
    <motion.div ref={ref} className={className} style={{ y }}>
      {children}
    </motion.div>
  );
}
