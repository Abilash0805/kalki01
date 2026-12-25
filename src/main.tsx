import './styles/fonts.css';
import { startTransition, StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { HelmetProvider } from '@dr.pogodin/react-helmet';
import App from './App';
import { supports3D } from './lib/webgl';
import './styles/globals.css';

const rootElement = document.getElementById('app');
if (!rootElement) throw new Error('Root element not found');

const tree = (
  <StrictMode>
    <HelmetProvider>
      <App />
    </HelmetProvider>
  </StrictMode>
);

// The build (scripts/prerender.mjs) has already written the page's HTML, for a visitor with 3D and full motion.
// For them React takes over what is on screen; for anyone else, or while developing, it draws the page anew.
const page = rootElement.dataset.page;
const here = window.location.pathname.replace(/(.)\/$/, '$1');
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if ((page === here || page === '404') && !calm && supports3D()) {
  startTransition(() => { hydrateRoot(rootElement, tree); }); // in small steps, so taps and scrolling are not held up
} else {
  const html = document.documentElement;
  if (page) html.dataset.entered = '';
  createRoot(rootElement).render(tree);
  window.setTimeout(() => delete html.dataset.entered, 1500);
}
