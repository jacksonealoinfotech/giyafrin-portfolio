import { motion } from 'motion/react';

import { ToolIcon } from '../components/icons/ToolIcon';
import { Asterisk } from '../components/ui/Decor';
import { EASE } from '../components/ui/motion';
import { Reveal, SplitWords } from '../components/ui/Reveal';
import { SectionLabel } from '../components/ui/SectionIntro';
import { expertise, tools } from '../data/content';

export function Tools() {
  return (
    <section
      id="tools"
      aria-labelledby="tools-title"
      className="section-y relative overflow-hidden bg-noir text-paper"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-40 size-[34rem] rounded-full border border-paper/10 lg:size-[48rem]"
      />
      <div className="container-x relative grid gap-16 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <SectionLabel index="05" label="Tools & expertise" className="mb-8 text-paper" />
          <h2 id="tools-title" className="font-display text-display font-bold tracking-[-0.035em]">
            <SplitWords text="The toolkit behind" />{' '}
            <SplitWords
              text="the craft."
              startIndex={3}
              wordClassName="serif-accent font-normal text-signal"
            />
          </h2>
          <Reveal className="mt-8 max-w-md text-lead text-paper/70" delay={0.1}>
            <p>
              Industry-standard software, used daily for nine years — plus the softer skills that
              actually make projects work.
            </p>
          </Reveal>

          <div className="mt-14 space-y-8">
            {expertise.map((group, gi) => (
              <Reveal key={group.title} delay={gi * 0.08}>
                <h3 className="eyebrow mb-3 flex items-center gap-2 text-stone-light">
                  <Asterisk className="size-3 text-signal" />
                  {group.title}
                </h3>
                <ul className="flex flex-wrap gap-2">
                  {group.skills.map((skill) => (
                    <li
                      key={skill}
                      className="rounded-full border border-paper/20 px-3.5 py-1.5 text-sm transition-colors hover:border-signal hover:text-signal"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
        </div>

        <ul className="lg:col-span-7 lg:pl-8" aria-label="Software proficiency">
          {tools.map((tool, i) => (
            <motion.li
              key={tool.name}
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '0px 0px -10% 0px' }}
              transition={{ duration: 0.8, ease: EASE, delay: i * 0.06 }}
              className="group grid grid-cols-[3.5rem_1fr] items-center gap-x-5 border-b border-paper/15 py-6 first:border-t sm:grid-cols-[4rem_1fr_auto]"
            >
              <ToolIcon
                name={tool.icon}
                className="size-14 transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-105 sm:size-16"
              />
              <div className="min-w-0">
                <p className="font-display text-xl font-bold tracking-[-0.02em] sm:text-2xl">
                  {tool.name}
                </p>
                <p className="text-sm text-paper/60">{tool.usage}</p>
                <div className="mt-3 flex items-center gap-3">
                  <div
                    className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-paper/10"
                    aria-hidden="true"
                  >
                    <motion.div
                      className="absolute inset-y-0 left-0 rounded-full bg-signal"
                      initial={{ width: '0%' }}
                      whileInView={{ width: `${tool.proficiency}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.4, ease: EASE, delay: 0.2 + i * 0.06 }}
                    />
                  </div>
                  <span className="w-10 text-right font-display text-sm font-semibold tabular-nums">
                    {tool.proficiency}%<span className="sr-only"> proficiency</span>
                  </span>
                </div>
              </div>
              <p className="col-start-2 mt-2 text-xs font-semibold uppercase tracking-[0.12em] text-paper/50 sm:col-start-3 sm:mt-0 sm:pl-6 sm:text-right">
                {tool.years} yrs<span className="sr-only"> of experience</span>
              </p>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
