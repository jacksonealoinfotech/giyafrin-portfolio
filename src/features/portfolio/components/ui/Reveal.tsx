import { motion, type Variants } from 'motion/react';
import { type ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { useIntroReady } from '../intro/IntroContext';
import { EASE } from './motion';

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  /** Vertical travel in px. */
  y?: number;
  as?: 'div' | 'li' | 'p' | 'span' | 'figure';
  once?: boolean;
}

/** Fades & lifts its children into view when scrolled to. */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 32,
  as = 'div',
  once = true,
}: RevealProps) {
  const Component = motion[as];
  return (
    <Component
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.9, ease: EASE, delay }}
    >
      {children}
    </Component>
  );
}

const lineVariants: Variants = {
  hidden: { y: '110%', rotate: 4 },
  visible: (delay: number) => ({
    y: '0%',
    rotate: 0,
    transition: { duration: 1.1, ease: EASE, delay },
  }),
};

interface SplitWordsProps {
  text: string;
  className?: string;
  wordClassName?: string;
  /** Delay offset (in stagger steps) for the first word. */
  startIndex?: number;
  /** Animate immediately instead of on scroll. */
  immediate?: boolean;
  /** Seconds between words. */
  step?: number;
}

/**
 * Masked, staggered word-by-word reveal. The full sentence is exposed to assistive tech
 * through a visually hidden copy; the animated spans are hidden from it.
 */
export function SplitWords({
  text,
  className,
  wordClassName,
  startIndex = 0,
  immediate = false,
  step = 0.08,
}: SplitWordsProps) {
  const words = text.split(' ');
  const ready = useIntroReady();
  const trigger = immediate
    ? { initial: 'hidden', animate: ready ? 'visible' : 'hidden' }
    : {
        initial: 'hidden',
        whileInView: 'visible',
        viewport: { once: true, margin: '0px 0px -12% 0px' },
      };

  return (
    <span className={cn('inline', className)}>
      <span className="sr-only">{text}</span>
      {words.map((word, i) => (
        <span
          key={`${word}-${i}`}
          aria-hidden="true"
          className="inline-block overflow-hidden pb-[0.08em] align-bottom"
        >
          <motion.span
            className={cn('inline-block origin-bottom-left', wordClassName)}
            custom={(startIndex + i) * step}
            variants={lineVariants}
            {...trigger}
          >
            {word}
            {i < words.length - 1 ? ' ' : ''}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

interface MaskLineProps {
  children: ReactNode;
  index?: number;
  className?: string;
  immediate?: boolean;
}

/** Reveals a single line (any JSX) from behind a mask. */
export function MaskLine({ children, index = 0, className, immediate = false }: MaskLineProps) {
  const ready = useIntroReady();
  const trigger = immediate
    ? { initial: 'hidden', animate: ready ? 'visible' : 'hidden' }
    : {
        initial: 'hidden',
        whileInView: 'visible',
        viewport: { once: true, margin: '0px 0px -10% 0px' },
      };
  return (
    <span className={cn('block overflow-hidden pb-[0.06em]', className)}>
      <motion.span
        className="block origin-bottom-left"
        custom={index * 0.08}
        variants={lineVariants}
        {...trigger}
      >
        {children}
      </motion.span>
    </span>
  );
}
