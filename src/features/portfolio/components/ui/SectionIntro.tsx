import { motion } from 'motion/react';
import { type ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { EASE } from './motion';
import { MaskLine, Reveal } from './Reveal';

interface SectionLabelProps {
  index: string;
  label: string;
  className?: string;
}

/** Editorial section marker, e.g. "(02) — Selected Works". */
export function SectionLabel({ index, label, className }: SectionLabelProps) {
  return (
    <Reveal className={cn('eyebrow flex items-center gap-3', className)} y={12}>
      <span className="text-signal">({index})</span>
      <motion.span
        aria-hidden="true"
        className="h-px w-10 origin-left bg-current opacity-40"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.2 }}
      />
      <span>{label}</span>
    </Reveal>
  );
}

interface SectionIntroProps {
  index: string;
  label: string;
  title: ReactNode;
  aside?: ReactNode;
  id?: string;
  className?: string;
  titleClassName?: string;
}

export function SectionIntro({
  index,
  label,
  title,
  aside,
  id,
  className,
  titleClassName,
}: SectionIntroProps) {
  return (
    <div className={cn('grid gap-8 lg:grid-cols-12 lg:items-end', className)}>
      <div className="lg:col-span-8">
        <SectionLabel index={index} label={label} className="mb-6" />
        <h2
          id={id}
          className={cn('font-display text-display font-bold tracking-[-0.03em]', titleClassName)}
        >
          <MaskLine>{title}</MaskLine>
        </h2>
      </div>
      {aside ? (
        <Reveal className="text-lead max-w-md lg:col-span-4 lg:justify-self-end" delay={0.15}>
          {aside}
        </Reveal>
      ) : null}
    </div>
  );
}
