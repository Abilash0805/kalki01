import type { RouteObject } from 'react-router';
import HomePage from './pages/index';
import AboutPage from './pages/about';
import ServicesPage from './pages/services';
import ProjectsPage from './pages/projects';
import WhyUsPage from './pages/why-us';
import ContactPage from './pages/contact';
import NotFoundPage from './pages/_404';

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <HomePage />,
  },
  {
    path: '/about',
    element: <AboutPage />,
  },
  {
    path: '/services',
    element: <ServicesPage />,
  },
  {
    path: '/projects',
    element: <ProjectsPage />,
  },
  {
    path: '/why-us',
    element: <WhyUsPage />,
  },
  {
    path: '/contact',
    element: <ContactPage />,
  },
  {
    id: 'not-found',
    path: '*',
    element: <NotFoundPage />,
  },
];

// Types for type-safe navigation
export type Path = '/' | '/about' | '/services' | '/projects' | '/why-us' | '/contact';

export type Params = Record<string, string | undefined>;

