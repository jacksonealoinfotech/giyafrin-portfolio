import { ArrowUpRight } from 'lucide-react';
import {
  AnimatePresence,
  motion,
  type MotionValue,
  useMotionValue,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react';
import { useRef, useState } from 'react';

import { ServiceIcon } from '../components/icons/ServiceIcon';
import { EASE } from '../components/ui/motion';
import { SectionIntro } from '../components/ui/SectionIntro';
import { services } from '../data/content';
import { projects } from '../data/projects';
import { useSectionNavigation } from '../hooks/useSectionNavigation';
import type { ServiceIconName } from '../types/portfolio.types';

/** Which project cover previews each service on hover. */
const PREVIEW_SLUG: Record<ServiceIconName, string> = {
  identity: 'kora-coffee-roasters',
  logo: 'northvale-atelier',
  social: 'kinetic-club-social',
  poster: 'nocturne-film-festival',
  packaging: 'verdance-skincare',
  print: 'mono-type-week',
  marketing: 'solenne-summer-campaign',
  illustration: 'wild-hours-illustration',
};

const previews = services.map(
  (service) => projects.find((p) => p.slug === PREVIEW_SLUG[service.icon])?.cover,
);

/**
 * Floating preview that follows the pointer over the service list.
 * Covers are stacked and slide vertically to the hovered row; it tilts with horizontal speed.
 */
function HoverPreview({
  active,
  x,
  y,
}: {
  active: number | null;
  x: MotionValue<number>;
  y: MotionValue<number>;
}) {
  const sx = useSpring(x, { stiffness: 260, damping: 26, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 260, damping: 26, mass: 0.6 });
  const velocity = useVelocity(sx);
  const rotate = useTransform(velocity, [-1500, 0, 1500], [-14, 0, 14], { clamp: true });

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute left-0 top-0 z-20 hidden lg:block [@media(hover:none)]:hidden"
      style={{ x: sx, y: sy, rotate }}
    >
      <AnimatePresence>
        {active !== null ? (
          <motion.div
            className="-translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-md shadow-[0_30px_60px_-20px_rgba(0,0,0,0.5)]"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 24 }}
          >
            <div className="relative h-60 w-48 overflow-hidden xl:h-72 xl:w-56">
              <motion.div
                className="absolute inset-x-0 top-0"
                animate={{ y: `${-active * 100}%` }}
                transition={{ duration: 0.6, ease: EASE }}
                style={{ height: '100%' }}
              >
                {previews.map((cover, i) =>
                  cover ? (
                    <img
                      key={cover.src}
                      src={cover.src}
                      alt=""
                      loading="lazy"
                      className="absolute inset-x-0 h-full w-full object-cover"
                      style={{ top: `${i * 100}%` }}
                    />
                  ) : null,
                )}
              </motion.div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.div>
  );
}

export function Services() {
  const { linkProps } = useSectionNavigation();
  const listRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const px = useMotionValue(0);
  const py = useMotionValue(0);

  const track = (event: React.PointerEvent) => {
    const rect = listRef.current?.getBoundingClientRect();
    if (!rect) return;
    px.set(event.clientX - rect.left);
    py.set(event.clientY - rect.top);
  };

  return (
    <section id="services" aria-labelledby="services-title" className="section-y bg-paper-deep">
      <div className="container-x">
        <SectionIntro
          index="03"
          label="Services"
          id="services-title"
          title={
            <>
              What I can <span className="serif-accent font-normal">design</span> for you
            </>
          }
          aside={
            <p className="text-noir/75">
              Hire me for a single piece or a complete system. Every engagement is shaped around
              your goals, timeline and budget.
            </p>
          }
        />

        <ul ref={listRef} className="relative mt-16 border-t border-noir sm:mt-20">
          <HoverPreview active={active} x={px} y={py} />
          {services.map((service, i) => (
            <motion.li
              key={service.title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '0px 0px -8% 0px' }}
              transition={{ duration: 0.8, ease: EASE, delay: (i % 4) * 0.05 }}
              className="border-b border-noir/20"
            >
              <a
                {...linkProps('contact')}
                onPointerEnter={(event) => {
                  if (event.pointerType !== 'mouse') return;
                  track(event);
                  setActive(i);
                }}
                onPointerMove={track}
                onPointerLeave={() => {
                  setActive(null);
                }}
                className="group relative isolate grid grid-cols-[auto_1fr_auto] items-center gap-x-5 gap-y-3 overflow-hidden py-7 sm:gap-x-8 md:grid-cols-[3rem_4rem_minmax(0,1.1fr)_minmax(0,1fr)_3rem] md:py-9"
                aria-label={`${service.title}: ${service.description} Start a project`}
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 -z-10 origin-bottom scale-y-0 bg-noir transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:scale-y-100 group-focus-visible:scale-y-100"
                />
                <span className="hidden font-display text-sm font-semibold text-stone transition-colors group-hover:text-stone-light md:block md:pl-3">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <ServiceIcon
                  name={service.icon}
                  className="size-12 text-noir transition-[color,transform] duration-500 group-hover:rotate-[-8deg] group-hover:text-paper sm:size-14"
                />
                <h3 className="font-display text-title font-bold tracking-[-0.03em] transition-[color,transform] duration-500 group-hover:translate-x-2 group-hover:text-paper">
                  {service.title}
                </h3>
                <div className="col-span-3 transition-colors duration-500 group-hover:text-paper md:col-span-1">
                  <p className="text-noir/75 transition-colors duration-500 group-hover:text-paper/80">
                    {service.description}
                  </p>
                  <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Typical deliverables">
                    {service.deliverables.map((d) => (
                      <li
                        key={d}
                        className="rounded-full border border-noir/20 px-2.5 py-1 text-xs font-semibold transition-colors duration-500 group-hover:border-paper/25"
                      >
                        {d}
                      </li>
                    ))}
                  </ul>
                </div>
                <span
                  aria-hidden="true"
                  className="col-start-3 row-start-1 grid size-11 place-items-center justify-self-end rounded-full border border-noir/20 transition-all duration-500 group-hover:rotate-45 group-hover:border-signal group-hover:bg-signal md:col-start-5 md:mr-3"
                >
                  <ArrowUpRight className="size-5" />
                </span>
              </a>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
