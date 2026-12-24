import { lazy, Suspense, useEffect, useState } from 'react';
import { Outlet, createBrowserRouter, type RouteObject } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { Analytics } from '@vercel/analytics/react';

import CookieBannerErrorBoundary from '@/components/CookieBannerErrorBoundary';
import RootLayout from './layouts/RootLayout';
import { routes } from './routes';

const CookieBanner = lazy(() =>
  import('@/components/CookieBanner').catch((error) => {
    console.warn('Failed to load CookieBanner:', error);
    return { default: () => null };
  })
);

// The same tree as in entry-server.tsx, so React can take over the HTML written by the build
const rootElement = (
  <RootLayout>
    <Outlet />
  </RootLayout>
);

// Wrap the flat `routes` array in a layout route so ScrollRestoration
// + shared chrome live once above every page.
const routeTree: RouteObject[] = [
  {
    element: rootElement,
    children: routes,
  },
];

const router = createBrowserRouter(routeTree);


export default function App() {
  const [started, setStarted] = useState(false);
  useEffect(() => setStarted(true), []);
  return (
    <>
      <RouterProvider router={router} />
      {/*
        CookieBanner reads document.cookie and subscribes to browser events.
        It is not in the HTML from the build, so it joins once the page has started.
      */}
      {started && <CookieBannerErrorBoundary>
        <Suspense fallback={null}>
          <CookieBanner />
        </Suspense>
      </CookieBannerErrorBoundary>}
      {/* Counts visits without cookies, so it needs no consent; described on the privacy page */}
      <Analytics />
    </>
  );
}

