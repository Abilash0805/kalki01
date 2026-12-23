import '@fontsource-variable/archivo/wdth.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HelmetProvider } from '@dr.pogodin/react-helmet';
import App from './App';
import './styles/globals.css';

const rootElement = document.getElementById('app');
if (!rootElement) throw new Error('Root element not found');

const providers = (
  <HelmetProvider>
    <App />
  </HelmetProvider>
);

const tree = <StrictMode>{providers}</StrictMode>;

// The HTML from the build (scripts/prerender.mjs) is for crawlers and the first paint; React replaces it.
createRoot(rootElement).render(tree);
