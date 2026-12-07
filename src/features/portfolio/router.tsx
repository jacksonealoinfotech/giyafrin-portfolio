import { createBrowserRouter, RouterProvider } from 'react-router-dom';

import { portfolioRoutes } from './routes';

const router = createBrowserRouter(portfolioRoutes);

export function PortfolioRouter() {
  return <RouterProvider router={router} />;
}
