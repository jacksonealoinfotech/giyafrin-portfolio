import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { useCallback, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

import { cn } from '@/lib/utils';

import { navItems, site } from '../../data/site';
import { useActiveSection } from '../../hooks/useActiveSection';
import { useSectionNavigation } from '../../hooks/useSectionNavigation';
import { ActionButton } from '../ui/ActionButton';
import { Asterisk } from '../ui/Decor';
import { RollText } from '../ui/Kinetic';
import { MobileMenu } from './MobileMenu';

const NAV_IDS = navItems.map((item) => item.id);

export function Logo({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 font-display text-xl font-extrabold tracking-[-0.04em]',
        className,
      )}
    >
      {site.name}
      <Asterisk className="size-3.5 text-signal transition-transform duration-700 group-hover:rotate-180" />
    </span>
  );
}

export function Navbar() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const active = useActiveSection(NAV_IDS, isHome);
  const { linkProps } = useSectionNavigation();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  // The menu is tied to the path it was opened on, so navigating closes it.
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const menuOpen = menuPath === pathname;
  const toggleRef = useRef<HTMLButtonElement>(null);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const previous = scrollY.getPrevious() ?? 0;
    setScrolled(latest > 24);
    setHidden(latest > 480 && latest > previous + 2);
    if (latest < previous - 2) setHidden(false);
  });

  const closeMenu = useCallback(() => {
    setMenuPath(null);
    toggleRef.current?.focus();
  }, []);

  return (
    <>
      <motion.header
        className={cn(
          'fixed inset-x-0 top-0 transition-[background-color,border-color,backdrop-filter] duration-500',
          // Above the mobile menu (z-65) while it is open so the close button stays reachable.
          menuOpen ? 'z-[70]' : 'z-50',
          scrolled && !menuOpen
            ? 'border-b border-noir/10 bg-paper/85 backdrop-blur-md'
            : 'border-b border-transparent bg-transparent',
        )}
        animate={{ y: hidden && !menuOpen ? '-100%' : '0%' }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      >
        <nav
          aria-label="Primary"
          className="container-x flex h-[4.5rem] items-center justify-between gap-6 md:h-20"
        >
          <a
            {...linkProps('home')}
            className={cn(
              'group relative z-[70] transition-colors duration-500',
              menuOpen ? 'text-paper' : 'text-noir',
            )}
            aria-label={`${site.name} — home`}
          >
            <Logo />
          </a>

          <ul className="hidden items-center gap-1 rounded-full border border-noir/10 bg-paper/60 p-1 lg:flex">
            {navItems.map((item) => {
              const isActive = active === item.id;
              return (
                <li key={item.id} className="relative">
                  <a
                    {...linkProps(item.id)}
                    aria-current={isActive ? 'location' : undefined}
                    className={cn(
                      'group relative z-10 block rounded-full px-4 py-2 text-sm font-semibold transition-colors duration-300',
                      isActive ? 'text-paper' : 'text-noir/70 hover:text-noir',
                    )}
                  >
                    <RollText>{item.label}</RollText>
                  </a>
                  <AnimatePresence>
                    {isActive ? (
                      <motion.span
                        layoutId="nav-indicator"
                        className="absolute inset-0 rounded-full bg-noir"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                      />
                    ) : null}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block">
              <ActionButton {...linkProps('contact')} variant="signal">
                Let’s Talk
              </ActionButton>
            </div>
            <button
              ref={toggleRef}
              type="button"
              onClick={() => {
                setMenuPath(menuOpen ? null : pathname);
              }}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              className={cn(
                'relative z-[70] grid size-12 place-items-center rounded-full transition-colors duration-500 lg:hidden',
                menuOpen ? 'bg-paper text-noir' : 'bg-noir text-paper',
              )}
            >
              <span className="relative block h-3 w-5" aria-hidden="true">
                <motion.span
                  className="absolute left-0 top-0 h-[2px] w-full rounded bg-current"
                  animate={
                    menuOpen
                      ? { top: '50%', rotate: 45, y: '-50%' }
                      : { top: '0%', rotate: 0, y: '0%' }
                  }
                />
                <motion.span
                  className="absolute bottom-0 left-0 h-[2px] w-full rounded bg-current"
                  animate={
                    menuOpen
                      ? { bottom: '50%', rotate: -45, y: '50%' }
                      : { bottom: '0%', rotate: 0, y: '0%' }
                  }
                />
              </span>
            </button>
          </div>
        </nav>
      </motion.header>

      <MobileMenu open={menuOpen} active={active} onClose={closeMenu} />
    </>
  );
}
