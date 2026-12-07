import { MotionConfig } from 'motion/react';

import { SiteErrorBoundary } from '@/features/portfolio/components/layout/SiteErrorBoundary';
import { PortfolioRouter } from '@/features/portfolio/router';

/**
 * The portfolio is the application. The original starter's auth/dashboard
 * routes and providers (src/app/router, src/app/providers) are kept in the
 * repository but no longer mounted.
 */
export function App() {
  return (
    <SiteErrorBoundary>
      <MotionConfig reducedMotion="user">
        <PortfolioRouter />
      </MotionConfig>
    </SiteErrorBoundary>
  );
}
