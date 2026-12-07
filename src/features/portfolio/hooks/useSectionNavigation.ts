import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import type { SectionId } from '../types/portfolio.types';

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function scrollToSection(id: string, behavior?: ScrollBehavior): boolean {
  const element = id === 'home' ? document.body : document.getElementById(id);
  if (!element) return false;
  const top = id === 'home' ? 0 : element.getBoundingClientRect().top + window.scrollY - 72;
  window.scrollTo({ top, behavior: behavior ?? (prefersReducedMotion() ? 'auto' : 'smooth') });
  return true;
}

/**
 * Returns a click handler factory for in-page section links.
 * On the home page it scrolls smoothly; elsewhere it routes to `/#section`.
 */
export function useSectionNavigation() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const goTo = useCallback(
    (id: SectionId) => {
      if (pathname === '/') {
        scrollToSection(id);
        window.history.replaceState(window.history.state, '', id === 'home' ? '/' : `/#${id}`);
        return;
      }
      void navigate(id === 'home' ? '/' : `/#${id}`);
    },
    [navigate, pathname],
  );

  const linkProps = useCallback(
    (id: SectionId) => ({
      href: id === 'home' ? '/' : `/#${id}`,
      onClick: (event: React.MouseEvent<HTMLAnchorElement>) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
        event.preventDefault();
        goTo(id);
      },
    }),
    [goTo],
  );

  return { goTo, linkProps };
}
