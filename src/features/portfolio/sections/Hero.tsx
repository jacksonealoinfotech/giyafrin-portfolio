import { ArrowDownRight } from 'lucide-react';
import {
  motion,
  type MotionValue,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';

import { useIntroReady } from '../components/intro/IntroContext';
import { ActionButton } from '../components/ui/ActionButton';
import { Asterisk, PenCurve, RotatingBadge } from '../components/ui/Decor';
import { VelocityMarquee } from '../components/ui/Kinetic';
import { EASE } from '../components/ui/motion';
import { MaskLine } from '../components/ui/Reveal';
import { projects } from '../data/projects';
import { disciplines, site, stats } from '../data/site';
import { useSectionNavigation } from '../hooks/useSectionNavigation';

function pick(slug: string) {
  const project = projects.find((p) => p.slug === slug) ?? projects[0];
  if (!project) throw new Error('No projects configured');
  return project;
}

const CURRENT_YEAR = new Date().getFullYear();

/** Maps a normalised pointer position to a parallax offset (px). */
function useDepth(mx: MotionValue<number>, my: MotionValue<number>, factor: number) {
  return {
    x: useTransform(mx, (v) => v * factor),
    y: useTransform(my, (v) => v * factor),
  };
}

/** Gentle idle bobbing so the collage feels alive. */
function Float({
  children,
  amp = 10,
  duration = 6,
  delay = 0,
}: {
  children: React.ReactNode;
  amp?: number;
  duration?: number;
  delay?: number;
}) {
  return (
    <motion.div
      animate={{ y: [0, -amp, 0], rotate: [0, amp / 12, 0] }}
      transition={{ duration, ease: 'easeInOut', repeat: Infinity, delay }}
    >
      {children}
    </motion.div>
  );
}

/** Layered artwork collage that responds to the pointer and to scroll. */
function HeroComposition() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const ready = useIntroReady();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 80, damping: 20 });
  const smy = useSpring(my, { stiffness: 80, damping: 20 });
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const scrollShift = useTransform(scrollYProgress, [0, 1], [0, 70]);

  const back = useDepth(smx, smy, -14);
  const mid = useDepth(smx, smy, 22);
  const front = useDepth(smx, smy, 36);
  const floaty = useDepth(smx, smy, -30);

  const onMove = (event: React.PointerEvent) => {
    if (reduce || event.pointerType !== 'mouse' || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    mx.set((event.clientX - rect.left) / rect.width - 0.5);
    my.set((event.clientY - rect.top) / rect.height - 0.5);
  };

  const poster = pick('nocturne-film-festival');
  const identity = pick('kora-coffee-roasters');
  const swiss = pick('mono-type-week');

  const card = (delay: number, rotate: number) => ({
    initial: { opacity: 0, y: 80, rotate: rotate * 2, scale: 0.92 },
    animate: ready ? { opacity: 1, y: 0, rotate, scale: 1 } : undefined,
    transition: { duration: 1.3, ease: EASE, delay },
  });

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
      className="relative mx-auto aspect-[1/0.95] w-full max-w-[44rem] sm:aspect-[1.25/1] lg:aspect-[1.08/1]"
      aria-hidden="true"
    >
      <motion.div className="absolute inset-0" style={{ y: scrollShift }}>
        {/* Big accent disc */}
        <motion.div
          className="absolute left-[18%] top-[6%] aspect-square w-[62%] rounded-full bg-signal"
          initial={{ scale: 0 }}
          animate={ready ? { scale: 1 } : undefined}
          transition={{ duration: 1.4, ease: EASE, delay: 0.3 }}
          style={back}
        />

        {/* Poster (back) */}
        <motion.div style={mid} className="absolute left-[4%] top-[4%] w-[38%]">
          <motion.div {...card(0.45, -7)}>
            <Float amp={8} duration={7}>
              <img
                src={poster.cover.src}
                alt=""
                width={poster.cover.width}
                height={poster.cover.height}
                className="block w-full shadow-[0_30px_60px_-20px_rgba(0,0,0,0.45)]"
                fetchPriority="high"
              />
            </Float>
          </motion.div>
        </motion.div>

        {/* Identity flat-lay (middle) */}
        <motion.div style={front} className="absolute bottom-[6%] left-[14%] w-[62%]">
          <motion.div {...card(0.6, 3)} className="shadow-[0_40px_80px_-24px_rgba(0,0,0,0.5)]">
            <img
              src={identity.cover.src}
              alt=""
              width={identity.cover.width}
              height={identity.cover.height}
              className="block w-full"
              fetchPriority="high"
            />
          </motion.div>
        </motion.div>

        {/* Swiss poster (front right) */}
        <motion.div style={mid} className="absolute right-[2%] top-[14%] w-[34%]">
          <motion.div {...card(0.75, 6)}>
            <Float amp={10} duration={6} delay={0.8}>
              <img
                src={swiss.cover.src}
                alt=""
                width={swiss.cover.width}
                height={swiss.cover.height}
                className="block w-full shadow-[0_30px_60px_-20px_rgba(0,0,0,0.45)]"
              />
            </Float>
          </motion.div>
        </motion.div>

        {/* Colour swatch card */}
        <motion.div
          style={floaty}
          className="absolute bottom-[2%] right-[3%] w-[30%] min-w-[8.5rem]"
        >
          <motion.div
            initial={{ opacity: 0, y: 40, rotate: 10 }}
            animate={ready ? { opacity: 1, y: 0, rotate: -4 } : undefined}
            transition={{ duration: 1.1, ease: EASE, delay: 1 }}
          >
            <Float amp={12} duration={5} delay={0.4}>
              <div className="bg-paper p-2.5 shadow-[0_24px_50px_-20px_rgba(0,0,0,0.5)] sm:p-3">
                <div className="grid grid-cols-3 gap-1">
                  <span className="aspect-[3/4] bg-signal" />
                  <span className="aspect-[3/4] bg-noir" />
                  <span className="aspect-[3/4] bg-paper-deep" />
                </div>
                <p className="mt-2 font-display text-[0.62rem] font-bold uppercase tracking-[0.14em] sm:text-[0.7rem]">
                  Signal 172 C
                </p>
                <p className="text-[0.6rem] text-stone sm:text-[0.68rem]">#FF4A1C · Primary</p>
              </div>
            </Float>
          </motion.div>
        </motion.div>

        {/* Bezier pen path */}
        <motion.div style={floaty} className="absolute left-[-4%] top-[44%] w-[52%] text-noir">
          <PenCurve className="w-full" play={ready} />
        </motion.div>

        {/* Rotating badge */}
        <motion.div
          className="absolute -top-2 right-[30%] w-[22%] min-w-[5.5rem] max-w-[8.5rem] sm:right-[34%]"
          initial={{ opacity: 0, scale: 0.5 }}
          animate={ready ? { opacity: 1, scale: 1 } : undefined}
          transition={{ duration: 1, ease: EASE, delay: 1.1 }}
          style={back}
        >
          <RotatingBadge
            text="Available for projects • 2026 • "
            className="rounded-full bg-noir p-1 text-paper"
          >
            <Asterisk className="size-7 text-signal sm:size-9" />
          </RotatingBadge>
        </motion.div>
      </motion.div>
    </div>
  );
}

export function Hero() {
  const { linkProps } = useSectionNavigation();
  const ready = useIntroReady();

  return (
    <section
      id="home"
      aria-labelledby="hero-title"
      className="relative overflow-hidden pt-28 sm:pt-32 lg:pt-36"
    >
      <div className="container-x">
        {/* Meta row */}
        <motion.div
          className="mb-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 sm:mb-12"
          initial={{ opacity: 0, y: 16 }}
          animate={ready ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.8, ease: EASE, delay: 0.1 }}
        >
          <p className="eyebrow flex items-center gap-3">
            <span className="relative flex size-2.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-signal opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex size-2.5 rounded-full bg-signal" />
            </span>
            {site.name} — {site.title}
          </p>
          <p className="eyebrow hidden text-stone sm:block">
            Portfolio © {site.startYear} — {CURRENT_YEAR}
          </p>
        </motion.div>

        <h1 id="hero-title" className="font-display text-hero font-bold tracking-[-0.045em]">
          <span className="sr-only">
            Visual Stories. Bold Ideas. Creative Impact. — {site.name}, {site.role}
          </span>
          <span aria-hidden="true">
            <MaskLine index={0} immediate>
              Visual Stories<span className="text-signal">.</span>
            </MaskLine>
            <MaskLine index={1} immediate className="sm:pl-[8vw]">
              <span>
                <span className="serif-accent font-normal">Bold</span> Ideas
                <span className="text-signal">.</span>
                <Link
                  to="/work/kora-coffee-roasters"
                  tabIndex={-1}
                  className="ml-[0.12em] hidden h-[0.72em] w-[1.45em] overflow-hidden rounded-full align-middle md:inline-block"
                  data-cursor="View"
                >
                  <img
                    src="/work/kora-logo.svg"
                    alt=""
                    className="size-full scale-125 object-cover transition-transform duration-700 hover:scale-150"
                  />
                </Link>
              </span>
            </MaskLine>
            <MaskLine index={2} immediate>
              Creative <span className="text-outline">Impact</span>
              <span className="text-signal">.</span>
            </MaskLine>
          </span>
        </h1>

        <div className="mt-12 grid items-center gap-14 lg:mt-16 lg:grid-cols-12 lg:gap-10">
          <motion.div
            className="lg:col-span-5"
            initial={{ opacity: 0, y: 30 }}
            animate={ready ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 1, ease: EASE, delay: 0.55 }}
          >
            <p className="text-lead max-w-md text-noir/80">
              Hi, I’m <strong className="font-bold text-noir">{site.name}</strong>. {site.intro}
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <ActionButton
                {...linkProps('work')}
                size="lg"
                variant="noir"
                icon={<ArrowDownRight className="size-5" />}
              >
                Explore My Work
              </ActionButton>
              <ActionButton {...linkProps('contact')} size="lg" variant="outline">
                Let’s Collaborate
              </ActionButton>
            </div>
            <dl className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-noir/15 pt-6">
              <div>
                <dt className="eyebrow text-stone">Experience</dt>
                <dd className="mt-1 font-display text-2xl font-bold">{stats[0]?.value} yrs</dd>
              </div>
              <div>
                <dt className="eyebrow text-stone">Projects</dt>
                <dd className="mt-1 font-display text-2xl font-bold">
                  {stats[1]?.value}
                  {stats[1]?.suffix}
                </dd>
              </div>
              <div>
                <dt className="eyebrow text-stone">Based</dt>
                <dd className="mt-1 font-display text-2xl font-bold">{site.timezone}</dd>
              </div>
            </dl>
          </motion.div>

          <div className="lg:col-span-7">
            <HeroComposition />
          </div>
        </div>
      </div>

      {/* Crossed "tape" bands that react to scroll speed */}
      <motion.div
        className="relative mt-16 py-6 sm:mt-24 sm:py-10"
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : undefined}
        transition={{ duration: 1, delay: 1.2 }}
      >
        <div className="absolute inset-x-[-4%] top-1/2 -translate-y-1/2 rotate-[2.5deg] bg-signal py-2.5 text-noir sm:py-3.5">
          <VelocityMarquee
            baseVelocity={2}
            className="font-display text-[clamp(0.9rem,1.8vw,1.4rem)] font-bold uppercase tracking-[0.08em]"
          >
            {disciplines.map((d) => (
              <span key={d} className="flex items-center gap-4 pr-4">
                {d}
                <span>✦</span>
              </span>
            ))}
          </VelocityMarquee>
        </div>
        <div className="relative -mx-[4%] -rotate-2 bg-noir py-4 text-paper sm:py-6">
          <VelocityMarquee
            baseVelocity={-3}
            className="font-display text-[clamp(1.5rem,3.6vw,3rem)] font-bold uppercase tracking-[-0.02em]"
          >
            {disciplines.map((d) => (
              <span key={d} className="flex items-center gap-[0.5em] pr-[0.5em]">
                {d}
                <Asterisk className="size-[0.6em] text-signal" />
              </span>
            ))}
          </VelocityMarquee>
        </div>
      </motion.div>
    </section>
  );
}
