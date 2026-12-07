import { ArrowUpRight } from 'lucide-react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import { cn } from '@/lib/utils';

import { Tilt } from '../components/ui/Kinetic';
import { MediaImage } from '../components/ui/MediaImage';
import { EASE } from '../components/ui/motion';
import { SectionIntro } from '../components/ui/SectionIntro';
import { projects } from '../data/projects';
import { type Project, PROJECT_CATEGORIES, type ProjectCategory } from '../types/portfolio.types';

type Filter = 'All' | ProjectCategory;

/**
 * Editorial layout: items are paired. A landscape + portrait pair splits 7/5,
 * two landscapes 6/6, two portraits sit 5 + offset 5. The second item of each
 * pair is pushed down on large screens for an asymmetric rhythm.
 */
function layoutFor(items: Project[]): string[] {
  const classes: string[] = [];
  for (let i = 0; i < items.length; i += 2) {
    const a = items[i];
    const b = items[i + 1];
    if (!a) break;
    const aLand = a.cover.width > a.cover.height;
    if (!b) {
      classes.push(
        aLand
          ? 'md:col-span-12 lg:col-span-8 lg:col-start-3'
          : 'md:col-span-8 md:col-start-3 lg:col-span-5 lg:col-start-5',
      );
      break;
    }
    const bLand = b.cover.width > b.cover.height;
    if (aLand && !bLand) classes.push('md:col-span-7', 'md:col-span-5 lg:mt-40');
    else if (!aLand && bLand) classes.push('md:col-span-5', 'md:col-span-7 lg:mt-40');
    else if (aLand && bLand) classes.push('md:col-span-6', 'md:col-span-6 lg:mt-40');
    else
      classes.push(
        'md:col-span-6 lg:col-span-5',
        'md:col-span-6 lg:col-span-5 lg:col-start-8 lg:mt-40',
      );
  }
  return classes;
}

function ProjectCard({
  project,
  index,
  className,
}: {
  project: Project;
  index: number;
  className?: string;
}) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 60 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.3 } }}
      transition={{ duration: 0.8, ease: EASE, layout: { duration: 0.7, ease: EASE } }}
      className={cn('col-span-12', className)}
    >
      <Link
        to={`/work/${project.slug}`}
        className="group block focus-visible:outline-offset-8"
        data-cursor="View"
        aria-label={`${project.title} — ${project.category}, ${project.year}. View project`}
      >
        <Tilt>
          <div className="relative overflow-hidden rounded-[4px]">
            <MediaImage
              image={project.cover}
              reveal
              imgClassName="group-hover:scale-[1.05] group-focus-visible:scale-[1.05]"
            />
            <div className="pointer-events-none absolute inset-0 bg-noir/0 transition-colors duration-500 group-hover:bg-noir/10" />
            <span className="absolute left-4 top-4 rounded-full bg-paper/90 px-3 py-1.5 font-display text-xs font-semibold backdrop-blur-sm">
              {project.category}
            </span>
            <span className="absolute bottom-4 right-4 inline-flex translate-y-3 items-center gap-2 rounded-full bg-signal px-4 py-2.5 font-display text-sm font-semibold text-noir opacity-0 transition-all duration-500 ease-[var(--ease-out-expo)] group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100">
              View Project <ArrowUpRight className="size-4" aria-hidden="true" />
            </span>
          </div>
        </Tilt>

        <div className="mt-5 grid grid-cols-[auto_1fr_auto] items-baseline gap-x-4">
          <span className="font-display text-sm font-semibold text-stone">
            {String(index + 1).padStart(2, '0')}
          </span>
          <h3 className="font-display text-title font-bold tracking-[-0.03em]">
            <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_2px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 group-hover:bg-[length:100%_2px]">
              {project.title}
            </span>
          </h3>
          <span className="font-display text-sm font-semibold">{project.year}</span>
          <p className="col-start-2 col-end-4 mt-2 max-w-md text-noir/70">{project.summary}</p>
        </div>
      </Link>
    </motion.article>
  );
}

export function Works() {
  const [filter, setFilter] = useState<Filter>('All');

  const filters = useMemo(() => {
    const counts = new Map<Filter, number>([['All', projects.length]]);
    for (const category of PROJECT_CATEGORIES) {
      counts.set(category, projects.filter((p) => p.category === category).length);
    }
    return (['All', ...PROJECT_CATEGORIES] as Filter[]).map((name) => ({
      name,
      count: counts.get(name) ?? 0,
    }));
  }, []);

  const visible = useMemo(
    () => (filter === 'All' ? projects : projects.filter((p) => p.category === filter)),
    [filter],
  );
  const layout = useMemo(() => layoutFor(visible), [visible]);

  return (
    <section id="work" aria-labelledby="work-title" className="section-y relative bg-paper">
      <div className="container-x">
        <SectionIntro
          index="02"
          label="Selected works"
          id="work-title"
          titleClassName="text-mega"
          title={
            <>
              Selected <span className="serif-accent font-normal">Works</span>
              <sup className="ml-2 align-super font-display text-[0.25em] font-semibold tracking-normal text-signal">
                ({projects.length})
              </sup>
            </>
          }
          aside={
            <p className="text-noir/75">
              A curated mix of identities, posters, packaging and digital work from the last few
              years. Click any project for the full story — from brief to final results.
            </p>
          }
        />

        <LayoutGroup>
          <div className="no-scrollbar -mx-[clamp(1.25rem,4vw,3.5rem)] mt-14 overflow-x-auto px-[clamp(1.25rem,4vw,3.5rem)] pb-2 sm:mt-16">
            <ul
              className="flex w-max gap-2 lg:w-auto lg:flex-wrap"
              aria-label="Filter projects by category"
            >
              {filters.map(({ name, count }) => {
                const active = filter === name;
                const disabled = count === 0;
                return (
                  <li key={name}>
                    <button
                      type="button"
                      onClick={() => {
                        setFilter(name);
                      }}
                      aria-pressed={active}
                      disabled={disabled}
                      className={cn(
                        'relative whitespace-nowrap rounded-full border px-4 py-2.5 text-sm font-semibold transition-colors duration-300 disabled:opacity-40',
                        active
                          ? 'border-noir text-paper'
                          : 'border-noir/15 text-noir hover:border-noir',
                      )}
                    >
                      {active ? (
                        <motion.span
                          layoutId="filter-pill"
                          className="absolute inset-0 -z-0 rounded-full bg-noir"
                          transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                        />
                      ) : null}
                      <span className="relative">
                        {name}
                        <sup
                          className={cn(
                            'ml-1 text-[0.65rem]',
                            active ? 'text-signal' : 'text-stone',
                          )}
                        >
                          {count}
                        </sup>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <p className="sr-only" aria-live="polite">
            Showing {visible.length} {visible.length === 1 ? 'project' : 'projects'}
            {filter === 'All' ? '' : ` in ${filter}`}
          </p>

          <motion.div
            layout
            className="mt-12 grid grid-cols-12 gap-x-6 gap-y-16 sm:mt-16 lg:gap-x-10 lg:gap-y-24"
          >
            <AnimatePresence mode="popLayout">
              {visible.map((project, i) => (
                <ProjectCard
                  key={project.slug}
                  project={project}
                  index={projects.indexOf(project)}
                  className={layout[i]}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        </LayoutGroup>
      </div>
    </section>
  );
}
