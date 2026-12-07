import { ShieldCheck } from 'lucide-react';
import { Link, Outlet } from 'react-router-dom';

import { BrandMark } from '@/assets/icons/BrandMark';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { appConfig } from '@/config/app.config';
import { ROUTES } from '@/constants/route.constants';

const CURRENT_YEAR = new Date().getFullYear();

export function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg-canvas)] text-[var(--color-text-primary)]">
      <a href="#main-content" className="skip-to-content">
        Skip to main content
      </a>

      <header className="flex h-16 items-center justify-between px-4 sm:px-8">
        <Link to={ROUTES.HOME} className="flex items-center gap-2.5 no-underline">
          <BrandMark size={30} />
          <span className="text-base font-semibold tracking-tight text-[var(--color-text-primary)]">
            {appConfig.name}
          </span>
        </Link>
        <ThemeToggle />
      </header>

      <main
        id="main-content"
        className="flex flex-1 flex-col items-center justify-center px-4 py-8 sm:px-6"
      >
        <div className="w-full max-w-md rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-6 shadow-[var(--shadow-md)] sm:p-8">
          <Outlet />
        </div>

        <div className="mt-6 flex items-center gap-2 text-xs text-[var(--color-text-muted)]">
          <ShieldCheck className="h-4 w-4 text-[var(--color-success)]" aria-hidden="true" />
          <span>Protected by enterprise session security &amp; strict validation</span>
        </div>
      </main>

      <footer className="py-4 text-center text-xs text-[var(--color-text-muted)]">
        &copy; {CURRENT_YEAR} {appConfig.name}. All rights reserved.
      </footer>
    </div>
  );
}
