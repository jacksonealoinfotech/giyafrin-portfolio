import { ArrowRight, Layers, Lock, ShieldCheck, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

import { PageContainer } from '@/components/layout';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ROUTES } from '@/constants/route.constants';
import { useIsAuthenticated } from '@/stores/auth.store';

const PILLARS = [
  {
    title: 'Modular Architecture',
    description:
      'Feature-based isolation with clean separation between UI, API services, state, and schemas.',
    icon: <Layers className="h-5 w-5" aria-hidden="true" />,
  },
  {
    title: 'Type-Safe Networking',
    description:
      'Centralized Axios client with single-flight token refresh, error normalization, and TanStack Query.',
    icon: <Zap className="h-5 w-5" aria-hidden="true" />,
  },
  {
    title: 'Security First',
    description:
      'Cookie-friendly auth abstraction, Zod runtime validation, sanitized HTML, and strict CSP-ready defaults.',
    icon: <ShieldCheck className="h-5 w-5" aria-hidden="true" />,
  },
  {
    title: 'Accessible Design System',
    description:
      'Synchronized Ant Design and Tailwind v4 design tokens with dark mode and WCAG 2.2 AA support.',
    icon: <Lock className="h-5 w-5" aria-hidden="true" />,
  },
];

export function HomePage() {
  const isAuthenticated = useIsAuthenticated();

  return (
    <PageContainer className="py-16 sm:py-24">
      <section className="mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center rounded-full border border-[var(--color-border)] bg-[var(--color-bg-surface)] px-3 py-1 text-xs font-medium text-[var(--color-text-secondary)]">
          Production-Ready React 19 + TypeScript Foundation
        </span>

        <h1 className="mt-6 text-4xl font-bold tracking-tight text-[var(--color-text-primary)] sm:text-5xl">
          Enterprise React Starter Template
        </h1>

        <p className="mt-4 text-base text-[var(--color-text-secondary)] sm:text-lg">
          A reusable, scalable architecture built for SaaS platforms, admin consoles, and modern
          enterprise web applications.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link to={isAuthenticated ? ROUTES.DASHBOARD : ROUTES.LOGIN}>
            <Button
              variant="primary"
              size="large"
              icon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
              iconPlacement="end"
            >
              {isAuthenticated ? 'Open Dashboard' : 'Sign In to Demo'}
            </Button>
          </Link>
          <Link to={ROUTES.PROJECTS}>
            <Button variant="outline" size="large">
              Explore Projects
            </Button>
          </Link>
        </div>
      </section>

      <section
        aria-label="Core capabilities"
        className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
      >
        {PILLARS.map((pillar) => (
          <Card key={pillar.title} className="h-full">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--color-primary-subtle)] text-[var(--color-primary)]">
              {pillar.icon}
            </div>
            <h2 className="text-base font-semibold text-[var(--color-text-primary)]">
              {pillar.title}
            </h2>
            <p className="mt-1.5 text-sm text-[var(--color-text-secondary)]">
              {pillar.description}
            </p>
          </Card>
        ))}
      </section>
    </PageContainer>
  );
}
