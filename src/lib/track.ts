import { site } from '@/content';

/**
 * Counts enquiries in Google Analytics 4. Does nothing until `ga4_id` is filled in
 * (src/content/index.ts), and loads nothing until the visitor accepts the cookie message.
 */
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

type Lead = 'call_click' | 'whatsapp_click' | 'email_click' | 'generate_lead';

export const track = (event: Lead, details: Record<string, string> = {}) => {
  if (window._allowCT) window.gtag?.('event', event, { page_path: window.location.pathname, ...details });
};

function load() {
  if (window.gtag || !window._allowCT) return;
  window.dataLayer = [];
  // Google's script reads the arguments object itself, not an array
  window.gtag = function gtag() { window.dataLayer?.push(arguments); }; // eslint-disable-line prefer-rest-params
  window.gtag('js', new Date());
  window.gtag('config', site.ga4_id);
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(site.ga4_id)}`;
  document.head.append(s);
}

/** Call once the cookie choice is known. */
export function startTracking() {
  if (!site.ga4_id) return;
  load();
  window.addEventListener('cookie-consent-changed', load);
  document.addEventListener('click', (e) => {
    const href = (e.target as Element).closest?.('a')?.getAttribute('href') ?? '';
    if (href.startsWith('tel:')) track('call_click');
    else if (href.startsWith('https://wa.me/')) track('whatsapp_click');
    else if (href.startsWith('mailto:')) track('email_click');
  }, true);
}
