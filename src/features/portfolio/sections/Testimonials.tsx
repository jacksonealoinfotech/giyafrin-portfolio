import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import { AnimatePresence, motion, type PanInfo, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { cn } from '@/lib/utils';

import { EASE } from '../components/ui/motion';
import { SplitWords } from '../components/ui/Reveal';
import { SectionLabel } from '../components/ui/SectionIntro';
import { testimonials } from '../data/content';
import type { Testimonial } from '../types/portfolio.types';

const AUTOPLAY_MS = 8000;
function Avatar({ person, className }: { person: Testimonial; className?: string }) {
  const initials = person.name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2);
  if (person.avatar) {
    return (
      <img
        src={person.avatar}
        alt=""
        className={cn('rounded-full object-cover', className)}
        loading="lazy"
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid place-items-center rounded-full font-display font-bold text-paper',
        className,
      )}
      style={{ backgroundColor: person.avatarColor }}
    >
      {initials}
    </span>
  );
}

export function Testimonials() {
  const [[index, direction], setState] = useState<[number, number]>([0, 1]);
  const [playing, setPlaying] = useState(true);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const regionRef = useRef<HTMLElement>(null);
  const total = testimonials.length;
  const current = testimonials[index];

  const go = useCallback(
    (delta: number) => {
      setState(([i]) => [(i + delta + total) % total, delta]);
    },
    [total],
  );

  const autoplay = playing && !paused && !reduce;

  // Pause while the pointer is over the carousel or focus is inside it (WCAG 2.2.2).
  useEffect(() => {
    const region = regionRef.current;
    if (!region) return undefined;
    const pause = () => {
      setPaused(true);
    };
    const resume = () => {
      setPaused(false);
    };
    const onFocusOut = (event: FocusEvent) => {
      if (!(event.relatedTarget instanceof Node) || !region.contains(event.relatedTarget)) resume();
    };
    region.addEventListener('pointerenter', pause);
    region.addEventListener('pointerleave', resume);
    region.addEventListener('focusin', pause);
    region.addEventListener('focusout', onFocusOut);
    return () => {
      region.removeEventListener('pointerenter', pause);
      region.removeEventListener('pointerleave', resume);
      region.removeEventListener('focusin', pause);
      region.removeEventListener('focusout', onFocusOut);
    };
  }, []);

  useEffect(() => {
    if (!autoplay) return undefined;
    const timer = window.setTimeout(() => {
      go(1);
    }, AUTOPLAY_MS);
    return () => {
      window.clearTimeout(timer);
    };
  }, [autoplay, index, go]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60 || info.velocity.x < -400) go(1);
    else if (info.offset.x > 60 || info.velocity.x > 400) go(-1);
  };

  if (!current) return null;

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-title"
      className="section-y relative overflow-hidden"
    >
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <SectionLabel index="06" label="Kind words" className="mb-6" />
            <h2
              id="testimonials-title"
              className="font-display text-display font-bold tracking-[-0.035em]"
            >
              Clients <span className="serif-accent font-normal">say</span>
            </h2>
          </div>
          <p className="eyebrow text-stone" aria-hidden="true">
            <span className="text-noir">{String(index + 1).padStart(2, '0')}</span> /{' '}
            {String(total).padStart(2, '0')}
          </p>
        </div>

        <section
          ref={regionRef}
          aria-roledescription="carousel"
          aria-label="Client testimonials"
          className="relative mt-12 sm:mt-16"
        >
          <div className="grid gap-10 lg:grid-cols-12">
            <span
              aria-hidden="true"
              className="pointer-events-none -mb-16 select-none font-serif text-[10rem] leading-[0.7] text-signal lg:col-span-1 lg:mb-0 lg:text-[12rem]"
            >
              “
            </span>
            <div className="relative min-h-[22rem] sm:min-h-[19rem] lg:col-span-11 lg:min-h-[21rem]">
              <AnimatePresence mode="popLayout" initial={false} custom={direction}>
                <motion.figure
                  key={index}
                  custom={direction}
                  variants={{
                    enter: (d: number) => ({ opacity: 0, x: d * 80 }),
                    center: { opacity: 1, x: 0 },
                    exit: (d: number) => ({ opacity: 0, x: d * -80 }),
                  }}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.7, ease: EASE }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.18}
                  onDragEnd={onDragEnd}
                  className="cursor-grab active:cursor-grabbing"
                  data-cursor="Drag"
                  aria-roledescription="slide"
                  aria-label={`${index + 1} of ${total}`}
                >
                  <blockquote className="max-w-5xl font-serif text-[clamp(1.6rem,3.3vw,3.25rem)] leading-[1.15] tracking-[-0.01em]">
                    <p>
                      <SplitWords text={current.quote} immediate step={0.025} />
                    </p>
                  </blockquote>
                  <figcaption className="mt-10 flex items-center gap-4">
                    <Avatar person={current} className="size-14 text-lg" />
                    <span>
                      <span className="block font-display text-lg font-bold">{current.name}</span>
                      <span className="block text-sm text-stone">
                        {current.role}, {current.company}
                      </span>
                    </span>
                  </figcaption>
                </motion.figure>
              </AnimatePresence>
            </div>
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-6 border-t border-noir/15 pt-8 lg:ml-[calc(100%/12)]">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  go(-1);
                }}
                className="grid size-14 place-items-center rounded-full border border-noir/20 transition-colors hover:border-noir hover:bg-noir hover:text-paper"
                aria-label="Previous testimonial"
              >
                <ArrowLeft className="size-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  go(1);
                }}
                className="grid size-14 place-items-center rounded-full bg-noir text-paper transition-colors hover:bg-signal hover:text-noir"
                aria-label="Next testimonial"
              >
                <ArrowRight className="size-5" aria-hidden="true" />
              </button>
            </div>

            <ul className="flex flex-1 items-center gap-2" aria-label="Choose testimonial">
              {testimonials.map((t, i) => (
                <li key={t.name} className="flex-1">
                  <button
                    type="button"
                    onClick={() => {
                      setState([i, i > index ? 1 : -1]);
                    }}
                    aria-label={`Show testimonial from ${t.name}`}
                    aria-current={i === index ? 'true' : undefined}
                    className="group block w-full py-3"
                  >
                    <span className="relative block h-[3px] overflow-hidden rounded-full bg-noir/15">
                      {i === index ? (
                        <motion.span
                          key={`${index}-${autoplay ? 'play' : 'stop'}`}
                          className="absolute inset-y-0 left-0 bg-signal"
                          initial={{ width: autoplay ? '0%' : '100%' }}
                          animate={{ width: '100%' }}
                          transition={{
                            duration: autoplay ? AUTOPLAY_MS / 1000 : 0,
                            ease: 'linear',
                          }}
                        />
                      ) : (
                        <span className="absolute inset-0 bg-noir/0 transition-colors group-hover:bg-noir/30" />
                      )}
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => {
                setPlaying((p) => !p);
              }}
              className="grid size-10 place-items-center rounded-full border border-noir/20 transition-colors hover:border-noir"
              aria-label={playing ? 'Pause autoplay' : 'Start autoplay'}
            >
              {playing ? (
                <Pause className="size-4" aria-hidden="true" />
              ) : (
                <Play className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>

          <p className="sr-only" aria-live={autoplay ? 'off' : 'polite'}>
            Testimonial {index + 1} of {total}: {current.name}, {current.company}
          </p>
        </section>
      </div>
    </section>
  );
}
