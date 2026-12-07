import { Check, Clock } from 'lucide-react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import { useRef, useState } from 'react';

import { cn } from '@/lib/utils';

import { EASE } from '../components/ui/motion';
import { SectionIntro } from '../components/ui/SectionIntro';
import { processSteps } from '../data/content';

/**
 * Interactive step-based process. On large screens the steps are columns that
 * expand when selected; on small screens they stack as an accordion.
 */
export function Process() {
  const [active, setActive] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start 0.7', 'end 0.9'] });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });

  return (
    <section
      ref={sectionRef}
      id="process"
      aria-labelledby="process-title"
      className="section-y relative overflow-hidden"
    >
      <div className="container-x">
        <SectionIntro
          index="04"
          label="Creative process"
          id="process-title"
          title={
            <>
              From first chat to <span className="serif-accent font-normal">final file</span>
            </>
          }
          aside={
            <p className="text-noir/75">
              A clear, collaborative five-step process — so you always know what’s happening and
              what comes next.
            </p>
          }
        />

        {/* Scroll progress rail */}
        <div className="relative mt-16 h-px bg-noir/15 sm:mt-20" aria-hidden="true">
          <motion.div
            className="absolute inset-y-0 left-0 w-full origin-left bg-signal"
            style={{ scaleX: progress }}
          />
        </div>

        <ol className="mt-0 flex flex-col lg:min-h-[30rem] lg:flex-row">
          {processSteps.map((step, i) => {
            const isActive = active === i;
            const panelId = `process-panel-${i}`;
            return (
              <motion.li
                key={step.title}
                layout
                transition={{ layout: { duration: 0.7, ease: EASE } }}
                className={cn(
                  'relative border-b border-noir/15 lg:border-b-0 lg:border-r lg:last:border-r-0',
                  isActive ? 'lg:flex-[3.2]' : 'lg:flex-1',
                )}
              >
                <button
                  type="button"
                  onClick={() => {
                    setActive(i);
                  }}
                  aria-expanded={isActive}
                  aria-controls={panelId}
                  className="group flex w-full items-start gap-5 py-7 text-left lg:flex-col lg:gap-6 lg:px-6 lg:py-10"
                >
                  <motion.span
                    layout="position"
                    className={cn(
                      'font-display text-[clamp(3rem,5vw,5.5rem)] font-extrabold leading-[0.85] tracking-[-0.05em] transition-colors duration-500',
                      isActive
                        ? 'text-signal'
                        : 'text-outline [--outline:rgb(14_14_14/0.4)] group-hover:[--outline:var(--color-noir)]',
                    )}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </motion.span>
                  <motion.span layout="position" className="flex-1 pt-1 lg:pt-0">
                    <span className="block font-display text-2xl font-bold tracking-[-0.02em]">
                      {step.title}
                    </span>
                    <span className="mt-1 block text-sm text-stone">{step.tagline}</span>
                  </motion.span>
                </button>

                <AnimatePresence initial={false}>
                  {isActive ? (
                    <motion.div
                      id={panelId}
                      key="panel"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{
                        opacity: 1,
                        height: 'auto',
                        transition: { duration: 0.6, ease: EASE, opacity: { delay: 0.2 } },
                      }}
                      exit={{ opacity: 0, height: 0, transition: { duration: 0.35 } }}
                      className="overflow-hidden lg:px-6"
                    >
                      <div className="pb-8 lg:max-w-md lg:pb-10">
                        <p className="text-lead text-noir/80">{step.description}</p>
                        <ul className="mt-6 space-y-2">
                          {step.deliverables.map((d) => (
                            <li key={d} className="flex items-center gap-2.5 text-sm font-semibold">
                              <span className="grid size-5 place-items-center rounded-full bg-noir text-paper">
                                <Check className="size-3" aria-hidden="true" />
                              </span>
                              {d}
                            </li>
                          ))}
                        </ul>
                        <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-paper-deep px-3 py-1.5 text-xs font-semibold">
                          <Clock className="size-3.5" aria-hidden="true" />
                          Typical duration: {step.duration}
                        </p>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </motion.li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
