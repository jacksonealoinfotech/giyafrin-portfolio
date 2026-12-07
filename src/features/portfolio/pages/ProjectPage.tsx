import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { Link, useParams } from 'react-router-dom';

import { cn } from '@/lib/utils';

import { ActionButton } from '../components/ui/ActionButton';
import { MediaImage } from '../components/ui/MediaImage';
import { EASE } from '../components/ui/motion';
import { MaskLine, Reveal } from '../components/ui/Reveal';
import { getNextProject, getProjectBySlug } from '../data/projects';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import type { Project } from '../types/portfolio.types';
import { NotFoundPage } from './NotFoundPage';

function Cover({ project }: { project: Project }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const scale = useTransform(scrollYProgress, [0, 1], [1.12, 1]);

  return (
    <motion.div
      ref={ref}
      className="relative overflow-hidden rounded-[6px] bg-paper-deep"
      initial={{ clipPath: 'inset(18% 8% 0% 8%)' }}
      animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      transition={{ duration: 1.4, ease: EASE, delay: 0.35 }}
    >
      <motion.img
        src={project.cover.src}
        alt={project.cover.alt}
        width={project.cover.width}
        height={project.cover.height}
        fetchPriority="high"
        style={{ scale }}
        className={cn(
          'block w-full object-cover',
          project.cover.width > project.cover.height ? 'aspect-[16/11]' : 'aspect-[16/11] object-[center_30%] sm:aspect-[16/9]',
        )}
      />
    </motion.div>
  );
}

function ProjectDetail({ project }: { project: Project }) {
  const next = getNextProject(project.slug);
  useDocumentMeta({ title: project.title, description: project.intro, image: project.cover.src });

  const meta = [
    { label: 'Client', value: project.client },
    { label: 'Category', value: project.category },
    { label: 'Year', value: String(project.year) },
    { label: 'Role', value: project.role.join(', ') },
  ];

  return (
    <article aria-labelledby="project-title" style={{ ['--project-accent' as string]: project.accent }}>
      {/* Header */}
      <header className="container-x pt-32 sm:pt-40">
        <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, ease: EASE, delay: 0.2 }}>
          <Link to="/#work" className="group inline-flex items-center gap-2 font-display text-sm font-semibold">
            <span className="grid size-9 place-items-center rounded-full border border-noir/20 transition-colors group-hover:border-noir group-hover:bg-noir group-hover:text-paper">
              <ArrowLeft className="size-4" aria-hidden="true" />
            </span>
            All works
          </Link>
        </motion.div>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <span className="size-3 rounded-full" style={{ backgroundColor: project.accent }} aria-hidden="true" />
          <p className="eyebrow">
            {project.category} — {project.year}
          </p>
        </div>

        <h1 id="project-title" className="mt-5 font-display text-hero font-bold tracking-[-0.05em]">
          <MaskLine immediate index={1}>
            {project.title}
          </MaskLine>
        </h1>

        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-7" delay={0.3}>
            <p className="font-display text-[clamp(1.3rem,2.1vw,2rem)] font-semibold leading-snug tracking-[-0.02em]">{project.intro}</p>
          </Reveal>
          <Reveal className="lg:col-span-4 lg:col-start-9" delay={0.4}>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-t border-noir pt-5">
              {meta.map((item) => (
                <div key={item.label}>
                  <dt className="eyebrow text-stone">{item.label}</dt>
                  <dd className="mt-1 font-semibold">{item.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </header>

      <div className="container-x mt-14 sm:mt-20">
        <Cover project={project} />
      </div>

      {/* Overview & challenge */}
      <section className="container-x section-y grid gap-14 lg:grid-cols-12" aria-label="Project overview">
        <div className="lg:col-span-4">
          <p className="eyebrow sticky top-28 flex items-center gap-3">
            <span style={{ color: project.accent }}>●</span> Overview
          </p>
        </div>
        <div className="space-y-14 lg:col-span-8">
          <Reveal>
            <h2 className="font-display text-title font-bold tracking-[-0.03em]">The brief</h2>
            <p className="mt-4 text-lead text-noir/80">{project.overview}</p>
          </Reveal>
          <Reveal>
            <h2 className="font-display text-title font-bold tracking-[-0.03em]">The challenge</h2>
            <p className="mt-4 text-lead text-noir/80">{project.challenge}</p>
          </Reveal>
          <Reveal>
            <h2 className="eyebrow mb-4 text-stone">Deliverables</h2>
            <ul className="flex flex-wrap gap-2">
              {project.deliverables.map((d) => (
                <li key={d} className="rounded-full border border-noir/20 px-4 py-2 text-sm font-semibold">
                  {d}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* Process */}
      <section className="bg-noir py-20 text-paper sm:py-28" aria-labelledby="process-heading">
        <div className="container-x">
          <h2 id="process-heading" className="font-display text-display font-bold tracking-[-0.035em]">
            Design <span className="serif-accent font-normal text-signal">process</span>
          </h2>
          <ol className={cn('mt-14 grid gap-px overflow-hidden rounded-md bg-paper/15 sm:grid-cols-2', project.process.length > 3 ? 'lg:grid-cols-4' : 'lg:grid-cols-3')}>
            {project.process.map((step, i) => (
              <Reveal as="li" key={step.title} delay={i * 0.08} className="bg-noir p-7 sm:p-9">
                <span className="font-display text-5xl font-extrabold tracking-[-0.05em] text-outline [--outline:rgb(242_239_232/0.6)]">0{i + 1}</span>
                <h3 className="mt-8 font-display text-xl font-bold">{step.title}</h3>
                <p className="mt-3 text-paper/70">{step.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Gallery */}
      <section className="container-x section-y" aria-label="Project gallery">
        <div className="grid gap-8 md:grid-cols-12 md:gap-10">
          {project.gallery.map((image, i) => {
            const landscape = image.width > image.height;
            const span = landscape ? 'md:col-span-12' : i % 2 === 0 ? 'md:col-span-7' : 'md:col-span-7 md:col-start-6';
            return (
              <figure key={image.src} className={span}>
                <MediaImage image={image} reveal className="rounded-[6px]" />
                {image.caption ? (
                  <figcaption className="mt-3 flex items-center justify-between text-sm text-stone">
                    <span>{image.caption}</span>
                    <span className="font-display font-semibold">
                      {String(i + 1).padStart(2, '0')} / {String(project.gallery.length).padStart(2, '0')}
                    </span>
                  </figcaption>
                ) : null}
              </figure>
            );
          })}
        </div>
      </section>

      {/* Results */}
      <section className="container-x pb-24 sm:pb-32" aria-labelledby="results-heading">
        <h2 id="results-heading" className="eyebrow mb-8 text-stone">
          Final results
        </h2>
        <dl className="grid border-t border-noir sm:grid-cols-3">
          {project.results.map((result, i) => (
            <Reveal key={result.label} delay={i * 0.08} className="flex flex-col border-b border-noir/15 py-8 sm:border-b-0 sm:border-r sm:px-8 sm:first:pl-0 sm:last:border-r-0">
              <dt className="order-2 mt-3 text-stone">{result.label}</dt>
              <dd className="font-display text-[clamp(2.75rem,5.5vw,5rem)] font-bold leading-none tracking-[-0.05em]">{result.value}</dd>
            </Reveal>
          ))}
        </dl>
        <div className="mt-16 flex flex-wrap gap-3">
          <ActionButton to="/#contact" variant="signal" size="lg">
            Start a similar project
          </ActionButton>
          <ActionButton to="/#work" variant="outline" size="lg" icon={<ArrowLeft className="size-5" />}>
            Back to all works
          </ActionButton>
        </div>
      </section>

      {/* Next project */}
      <Link
        to={`/work/${next.slug}`}
        className="group relative block overflow-hidden border-t border-noir/15 bg-paper-deep"
        data-cursor="Next"
        aria-label={`Next project: ${next.title}`}
      >
        <div className="container-x grid items-center gap-8 py-16 sm:py-24 md:grid-cols-12">
          <div className="md:col-span-7">
            <p className="eyebrow text-stone">Next project</p>
            <p className="mt-4 font-display text-mega font-bold tracking-[-0.05em] transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:translate-x-3">
              {next.title}
              <ArrowUpRight className="ml-2 inline size-[0.6em] align-middle text-signal transition-transform duration-500 group-hover:rotate-45" aria-hidden="true" />
            </p>
            <p className="mt-3 text-stone">
              {next.category} — {next.year}
            </p>
          </div>
          <div className="md:col-span-4 md:col-start-9">
            <MediaImage
              image={next.cover}
              aspect="4 / 3"
              className="rounded-[6px]"
              imgClassName="group-hover:scale-105"
            />
          </div>
        </div>
      </Link>
    </article>
  );
}

export function ProjectPage() {
  const { slug } = useParams();
  const project = getProjectBySlug(slug);
  if (!project) return <NotFoundPage />;
  return <ProjectDetail project={project} />;
}
