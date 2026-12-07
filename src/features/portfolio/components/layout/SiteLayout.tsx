import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { NavigationType, useLocation, useNavigationType, useOutlet } from 'react-router-dom';

import { site } from '../../data/site';
import { scrollToSection } from '../../hooks/useSectionNavigation';
import { IntroContext, markIntroSeen, shouldShowIntro } from '../intro/IntroContext';
import { SplashScreen } from '../intro/SplashScreen';
import { Asterisk } from '../ui/Decor';
import { EASE_IN_OUT } from '../ui/motion';
import { CustomCursor } from './CustomCursor';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

const scrollPositions = new Map<string, number>();

/** Freezes the outlet so the exiting page keeps rendering its own content. */
function FrozenOutlet() {
  const outlet = useOutlet();
  const [frozen] = useState(outlet);
  return frozen;
}

/** Layered curtain wipe (accent + ink) with the wordmark between routes. */
function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 0.4, delay: 0.25 } }}
      exit={{ opacity: 1 }}
    >
      {children}

      {/* Enter: curtains lift away (ink first, accent trailing) */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[80] origin-top bg-signal"
        initial={{ scaleY: 1 }}
        animate={{ scaleY: 0, transition: { duration: 0.8, ease: EASE_IN_OUT, delay: 0.18 } }}
        exit={{ scaleY: 0 }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[81] grid origin-top place-items-center bg-noir"
        initial={{ scaleY: 1 }}
        animate={{ scaleY: 0, transition: { duration: 0.75, ease: EASE_IN_OUT, delay: 0.05 } }}
        exit={{ scaleY: 0 }}
      />

      {/* Exit: curtains drop in (accent first, ink on top) with the wordmark */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[80] origin-bottom bg-signal"
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 0 }}
        exit={{ scaleY: 1, transition: { duration: 0.5, ease: EASE_IN_OUT } }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[81] origin-bottom bg-noir"
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 0 }}
        exit={{ scaleY: 1, transition: { duration: 0.5, ease: EASE_IN_OUT, delay: 0.1 } }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[82] grid place-items-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0 }}
        exit={{ opacity: 1, transition: { duration: 0.2, delay: 0.42 } }}
      >
        <span className="flex items-center gap-2 font-display text-[clamp(2rem,6vw,4rem)] font-extrabold tracking-[-0.05em] text-paper">
          {site.name}
          <Asterisk className="size-[0.5em] animate-spin-slow text-signal" />
        </span>
      </motion.div>
    </motion.div>
  );
}

/** Thin accent bar showing reading progress. */
function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.3 });
  return (
    <motion.div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-[75] h-[3px] origin-left bg-signal"
      style={{ scaleX }}
    />
  );
}

/**
 * Runs once when a page mounts: restores the saved position on back/forward,
 * jumps to a #section when present, otherwise starts at the top.
 */
function ScrollOnEnter({ focusTarget }: { focusTarget: React.RefObject<HTMLElement | null> }) {
  const location = useLocation();
  const navigationType = useNavigationType();

  useLayoutEffect(() => {
    const hash = decodeURIComponent(location.hash.replace('#', ''));
    const saved = scrollPositions.get(location.key);
    if (navigationType === NavigationType.Pop && saved !== undefined) {
      window.scrollTo({ top: saved, behavior: 'auto' });
    } else if (hash) {
      window.requestAnimationFrame(() => {
        scrollToSection(hash, 'auto');
      });
    } else if (navigationType !== NavigationType.Pop || !isInitialLoad) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    if (!isInitialLoad) focusTarget.current?.focus({ preventScroll: true });
    isInitialLoad = false;
    // Only on mount of each page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}

let isInitialLoad = true;

export function SiteLayout() {
  const location = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const [showIntro, setShowIntro] = useState(shouldShowIntro);
  const [introReady, setIntroReady] = useState(() => !showIntro);

  const handleReveal = useCallback(() => {
    markIntroSeen();
    // Let the curtain clear the headline before the hero animates in.
    window.setTimeout(() => {
      setIntroReady(true);
    }, 350);
  }, []);
  const handleDone = useCallback(() => {
    setShowIntro(false);
  }, []);

  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
  }, []);

  // Remember the scroll position of every history entry we leave.
  useLayoutEffect(() => {
    const key = location.key;
    return () => {
      scrollPositions.set(key, window.scrollY);
    };
  }, [location.key]);

  return (
    <IntroContext.Provider value={introReady}>
      {showIntro ? <SplashScreen onReveal={handleReveal} onDone={handleDone} /> : null}
      <ScrollProgress />
      <a
        href="#main"
        className="sr-only z-[100] rounded-full bg-signal px-5 py-3 font-semibold text-noir focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Navbar />
      <AnimatePresence mode="wait" initial={false}>
        <PageTransition key={location.pathname}>
          <ScrollOnEnter focusTarget={mainRef} />
          <main id="main" ref={mainRef} tabIndex={-1} className="outline-none">
            <FrozenOutlet />
          </main>
          <Footer />
        </PageTransition>
      </AnimatePresence>
      <CustomCursor />
      <div className="grain" aria-hidden="true" />
    </IntroContext.Provider>
  );
}
