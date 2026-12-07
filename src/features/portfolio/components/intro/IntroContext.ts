import { createContext, useContext } from 'react';

/** `true` once the splash screen has finished (or was skipped), so entrance animations can play. */
export const IntroContext = createContext(true);

export function useIntroReady(): boolean {
  return useContext(IntroContext);
}

const STORAGE_KEY = 'giyafrin:intro-seen';

/**
 * Show the splash once per browser session. Skipped for reduced-motion users.
 * `?intro=1` forces it (handy for previewing), `?intro=0` disables it.
 */
export function shouldShowIntro(): boolean {
  if (typeof window === 'undefined') return false;
  const param = new URLSearchParams(window.location.search).get('intro');
  if (param === '1') return true;
  if (param === '0') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) !== '1';
  } catch {
    return true;
  }
}

export function markIntroSeen(): void {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, '1');
  } catch {
    // Storage may be unavailable (private mode); the intro will simply show again.
  }
}
