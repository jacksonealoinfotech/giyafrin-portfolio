import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { motion, useScroll, useSpring } from 'motion/react';

import { navItems, site, socials } from '../../data/site';
import { scrollToSection, useSectionNavigation } from '../../hooks/useSectionNavigation';
import { Asterisk } from '../ui/Decor';
import { VelocityMarquee } from '../ui/Kinetic';

const YEAR = new Date().getFullYear();

function BackToTop() {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  return (
    <button
      type="button"
      onClick={() => {
        scrollToSection('home');
        window.history.replaceState(window.history.state, '', window.location.pathname);
      }}
      className="group relative grid size-20 shrink-0 place-items-center rounded-full text-paper transition-colors hover:text-signal sm:size-24"
      aria-label="Back to top"
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle
          cx="50"
          cy="50"
          r="47"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.2"
          strokeWidth="2"
        />
        <motion.circle
          cx="50"
          cy="50"
          r="47"
          fill="none"
          stroke="var(--color-signal)"
          strokeWidth="2.5"
          style={{ pathLength: progress }}
        />
      </svg>
      <ArrowUp
        className="size-6 transition-transform duration-500 group-hover:-translate-y-1.5"
        aria-hidden="true"
      />
    </button>
  );
}

export function Footer() {
  const { linkProps } = useSectionNavigation();

  return (
    <footer className="relative overflow-hidden bg-noir pt-20 text-paper sm:pt-28">
      <div className="container-x">
        <div className="grid gap-12 border-b border-paper/15 pb-16 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-display text-title font-bold tracking-[-0.03em]">
              {site.tagline.split(' ').slice(0, -2).join(' ')}{' '}
              <span className="serif-accent text-signal">
                {site.tagline.split(' ').slice(-2).join(' ')}
              </span>
            </p>
            <a
              href={`mailto:${site.email}`}
              className="group mt-8 inline-flex items-center gap-2 border-b border-paper/30 pb-1 font-display text-lg font-semibold transition-colors hover:border-signal hover:text-signal"
            >
              {site.email}
              <ArrowUpRight
                className="size-5 transition-transform duration-500 group-hover:rotate-45"
                aria-hidden="true"
              />
            </a>
          </div>

          <nav aria-label="Footer" className="md:col-span-2 md:col-start-7">
            <p className="eyebrow mb-5 text-stone-light">Navigate</p>
            <ul className="space-y-2.5">
              {navItems.map((item) => (
                <li key={item.id}>
                  <a
                    {...linkProps(item.id)}
                    className="text-paper/80 transition-colors hover:text-signal"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-2">
            <p className="eyebrow mb-5 text-stone-light">Follow</p>
            <ul className="space-y-2.5">
              {socials.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    className="group inline-flex items-center gap-1 text-paper/80 transition-colors hover:text-signal"
                  >
                    {social.label}
                    <ArrowUpRight
                      className="size-3.5 opacity-0 transition-opacity group-hover:opacity-100"
                      aria-hidden="true"
                    />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex md:col-span-1 md:justify-end">
            <BackToTop />
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="select-none py-6 font-display text-[clamp(4.5rem,19vw,19rem)] font-extrabold leading-[0.9] tracking-[-0.06em] text-paper"
      >
        <VelocityMarquee baseVelocity={-1.5}>
          {[site.name, 'Visual Stories', site.name, 'Bold Ideas'].map((word, i) => (
            <span key={`${word}-${i}`} className="flex items-center pr-[0.2em]">
              {word}
              <Asterisk className="ml-[0.2em] size-[0.45em] text-signal" />
            </span>
          ))}
        </VelocityMarquee>
      </div>

      <div className="container-x flex flex-col gap-3 border-t border-paper/15 py-7 text-sm text-paper/60 sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {YEAR} {site.name}. All rights reserved.
        </p>
        <p>{site.title}</p>
      </div>
    </footer>
  );
}
