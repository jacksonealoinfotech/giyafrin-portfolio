import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef } from 'react';

import { cn } from '@/lib/utils';

import { navItems, site, socials } from '../../data/site';
import { useSectionNavigation } from '../../hooks/useSectionNavigation';
import type { SectionId } from '../../types/portfolio.types';
import { EASE_IN_OUT } from '../ui/motion';

interface MobileMenuProps {
  open: boolean;
  active: string | null;
  onClose: () => void;
}

export function MobileMenu({ open, active, onClose }: MobileMenuProps) {
  const { goTo } = useSectionNavigation();
  const panelRef = useRef<HTMLDivElement>(null);

  // Lock page scroll, close on Escape and keep focus inside the menu.
  useEffect(() => {
    if (!open) return undefined;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    const firstLink = panelRef.current?.querySelector<HTMLElement>('a, button');
    firstLink?.focus({ preventScroll: true });

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'Tab' && panelRef.current) {
        const focusables = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>('a[href], button'),
        );
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (!first || !last) return;
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const handleNav = (id: SectionId) => (event: React.MouseEvent) => {
    event.preventDefault();
    onClose();
    // Wait a beat so the scroll lock is released before scrolling.
    window.setTimeout(() => {
      goTo(id);
    }, 60);
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          id="mobile-menu"
          ref={panelRef}
          aria-label="Site menu"
          className="fixed inset-0 z-[65] flex flex-col overflow-y-auto bg-noir text-paper lg:hidden"
          initial={{ clipPath: 'circle(0% at calc(100% - 3rem) 2.5rem)' }}
          animate={{ clipPath: 'circle(150% at calc(100% - 3rem) 2.5rem)' }}
          exit={{ clipPath: 'circle(0% at calc(100% - 3rem) 2.5rem)' }}
          transition={{ duration: 0.8, ease: EASE_IN_OUT }}
        >
          <nav
            aria-label="Mobile"
            className="container-x flex flex-1 flex-col justify-between pb-10 pt-28"
          >
            <ul className="space-y-1">
              {navItems.map((item, i) => (
                <li key={item.id} className="overflow-hidden">
                  <motion.a
                    href={item.id === 'home' ? '/' : `/#${item.id}`}
                    onClick={handleNav(item.id)}
                    aria-current={active === item.id ? 'location' : undefined}
                    className={cn(
                      'group flex items-baseline gap-4 py-1 font-display text-[clamp(2.6rem,12vw,5rem)] font-bold leading-[1.05] tracking-[-0.04em]',
                      active === item.id ? 'text-signal' : 'text-paper',
                    )}
                    initial={{ y: '100%' }}
                    animate={{ y: '0%' }}
                    exit={{ y: '100%' }}
                    transition={{ duration: 0.7, ease: EASE_IN_OUT, delay: 0.15 + i * 0.06 }}
                  >
                    <span className="eyebrow text-stone-light">0{i + 1}</span>
                    <span className="transition-transform duration-500 group-hover:translate-x-2">
                      {item.label}
                    </span>
                  </motion.a>
                </li>
              ))}
            </ul>

            <motion.div
              className="mt-12 grid gap-6 border-t border-paper/15 pt-8 text-sm sm:grid-cols-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.5, duration: 0.6 }}
            >
              <div className="space-y-1">
                <p className="eyebrow text-stone-light">Say hello</p>
                <a
                  href={`mailto:${site.email}`}
                  className="block font-display text-lg font-semibold hover:text-signal"
                >
                  {site.email}
                </a>
                <a href={site.phoneHref} className="block text-paper/70 hover:text-signal">
                  {site.phone}
                </a>
              </div>
              <ul className="flex flex-wrap gap-x-5 gap-y-2">
                {socials.map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noreferrer"
                      className="text-paper/80 underline-offset-4 hover:text-signal hover:underline"
                    >
                      {social.label}
                    </a>
                  </li>
                ))}
              </ul>
            </motion.div>
          </nav>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
