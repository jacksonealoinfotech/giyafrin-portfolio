import { motion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';

import { Asterisk, CountUp, RotatingBadge } from '../components/ui/Decor';
import { Reveal, SplitWords } from '../components/ui/Reveal';
import { SectionLabel } from '../components/ui/SectionIntro';
import { journey, principles, site, stats } from '../data/site';

export function About() {
  const portraitRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: portraitRef,
    offset: ['start end', 'end start'],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], ['-8%', '8%']);
  const discY = useTransform(scrollYProgress, [0, 1], [60, -60]);

  return (
    <section id="about" aria-labelledby="about-title" className="section-y relative">
      <div className="container-x">
        <div className="grid gap-16 lg:grid-cols-12 lg:gap-12">
          {/* Portrait column */}
          <div className="lg:col-span-5">
            <div
              ref={portraitRef}
              className="relative mx-auto max-w-md lg:sticky lg:top-28 lg:max-w-none"
            >
              <motion.div
                aria-hidden="true"
                style={{ y: discY }}
                className="absolute -left-6 top-10 aspect-square w-1/2 rounded-full border-[1.5px] border-noir sm:-left-10"
              />
              <motion.div
                className="relative overflow-hidden rounded-t-full bg-paper-deep"
                initial={{ clipPath: 'inset(100% 0% 0% 0% round 999px 999px 0 0)' }}
                whileInView={{ clipPath: 'inset(0% 0% 0% 0% round 999px 999px 0 0)' }}
                viewport={{ once: true, margin: '0px 0px -10% 0px' }}
                transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
              >
                <motion.img
                  src="/images/portrait.svg"
                  alt={`Illustrated portrait of ${site.name}`}
                  width={1000}
                  height={1250}
                  loading="lazy"
                  decoding="async"
                  style={{ y: imageY, scale: 1.16 }}
                  className="block aspect-[4/5] w-full object-cover"
                />
              </motion.div>
              <div className="absolute -bottom-8 -right-2 w-32 sm:-right-6 sm:w-36">
                <RotatingBadge
                  text="Graphic designer • since 2017 • "
                  className="rounded-full bg-signal p-1 text-noir"
                >
                  <span className="font-serif text-3xl italic">G.</span>
                </RotatingBadge>
              </div>
              <Reveal
                className="absolute -left-2 bottom-16 -rotate-6 bg-noir px-4 py-3 text-paper shadow-xl sm:-left-8"
                delay={0.4}
                y={20}
              >
                <p className="eyebrow text-signal">Currently</p>
                <p className="font-display text-sm font-semibold">Independent · Worldwide</p>
              </Reveal>
            </div>
          </div>

          {/* Text column */}
          <div className="lg:col-span-7 lg:pl-6">
            <SectionLabel index="01" label="About me" className="mb-8" />
            <h2
              id="about-title"
              className="font-display text-display font-bold tracking-[-0.035em]"
            >
              <SplitWords text="I turn complex ideas into" />{' '}
              <SplitWords
                text="clear, memorable"
                wordClassName="serif-accent font-normal text-signal"
                startIndex={5}
              />{' '}
              <SplitWords text="visual stories." startIndex={7} />
            </h2>

            <Reveal className="mt-10 max-w-2xl space-y-5 text-lead text-noir/80" delay={0.1}>
              <p>
                I’m {site.name}, a graphic designer with nine years of experience helping founders,
                studios and cultural organisations look as good as they are. My work sits where
                strategy meets craft — every logo, layout and label starts with a question:{' '}
                <em className="serif-accent text-noir">what should people feel?</em>
              </p>
              <p>
                I solve visual communication problems by stripping messages back to their essence,
                then building a bold, flexible system around it — one that works as hard on a phone
                screen as on a billboard.
              </p>
            </Reveal>

            <div className="mt-16 grid gap-12 md:grid-cols-2">
              <div>
                <h3 className="eyebrow mb-6 text-stone">The journey</h3>
                <ol className="space-y-0">
                  {journey.map((step, i) => (
                    <Reveal
                      as="li"
                      key={step.year}
                      delay={i * 0.08}
                      className="grid grid-cols-[4.5rem_1fr] gap-4 border-t border-noir/15 py-4"
                    >
                      <span className="font-display text-lg font-bold">{step.year}</span>
                      <span className="text-noir/75">{step.text}</span>
                    </Reveal>
                  ))}
                </ol>
              </div>
              <div>
                <h3 className="eyebrow mb-6 text-stone">Design philosophy</h3>
                <ul className="space-y-6">
                  {principles.map((principle, i) => (
                    <Reveal as="li" key={principle.title} delay={i * 0.08} className="flex gap-4">
                      <Asterisk className="mt-1 size-4 shrink-0 text-signal" />
                      <div>
                        <p className="font-display text-lg font-bold leading-snug">
                          {principle.title}
                        </p>
                        <p className="mt-1 text-noir/75">{principle.text}</p>
                      </div>
                    </Reveal>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <dl className="mt-24 grid grid-cols-2 border-t border-noir lg:mt-32 lg:grid-cols-4">
          {stats.map((stat, i) => (
            <Reveal
              key={stat.label}
              delay={i * 0.08}
              className="flex flex-col border-b border-noir/15 py-8 pr-4 odd:border-r odd:border-r-noir/15 lg:border-b-0 lg:border-r lg:border-r-noir/15 lg:px-8 lg:first:pl-0 lg:last:border-r-0 [&:nth-child(even)]:pl-5 lg:[&:nth-child(even)]:pl-8"
            >
              <dt className="order-2 mt-2 text-sm text-stone sm:text-base">{stat.label}</dt>
              <dd className="font-display text-[clamp(3rem,7vw,6.5rem)] font-bold leading-none tracking-[-0.05em]">
                <CountUp value={stat.value} suffix={stat.suffix} />
              </dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  );
}
