import { useEffect, useState } from 'react';
import { site } from '@/content';
import { startTracking } from '@/lib/track';


const COOKIE_CONSENT_KEY = 'c2_analytics_consent';
const COOKIE_CONSENT_EXPIRES_DAYS = 365;

interface CookieConsent {
  analytics: boolean;
  timestamp: number;
}

declare global {
  interface Window {
    _allowCT?: boolean;
    revokeAnalyticsConsent?: () => void;
  }
}

/**
 * Cookie consent banner.
 *
 * Stores the visitor's choice in localStorage and exposes it as window._allowCT
 * plus a 'cookie-consent-changed' event, so any analytics you add later can
 * respect it. (The GoDaddy SCC/C2 tracking script the Airo version loaded has
 * been removed.)
 */
export default function CookieBanner() {
  const [showBanner, setShowBanner] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(function checkConsent() {
    // Nothing here needs consent until Google Analytics is switched on (ga4_id in src/content/index.ts)
    if (typeof window === 'undefined' || !site.ga4_id) return;

    const consentData = localStorage.getItem(COOKIE_CONSENT_KEY);

    if (!consentData) {
      setShowBanner(true);
      setIsLoaded(true);
      startTracking();
      return;
    }

    try {
      const consent: CookieConsent = JSON.parse(consentData);
      const daysSinceConsent = (Date.now() - consent.timestamp) / (1000 * 60 * 60 * 24);

      if (daysSinceConsent > COOKIE_CONSENT_EXPIRES_DAYS) {
        localStorage.removeItem(COOKIE_CONSENT_KEY);
        setShowBanner(true);
      } else {
        window._allowCT = consent.analytics;
      }
    } catch {
      localStorage.removeItem(COOKIE_CONSENT_KEY);
      setShowBanner(true);
    }

    setIsLoaded(true);
    startTracking();
  }, []);

  function saveConsent(analytics: boolean) {
    localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify({ analytics, timestamp: Date.now() }));
    window._allowCT = analytics;
    window.dispatchEvent(new CustomEvent('cookie-consent-changed', { detail: { consented: analytics } }));
    setShowBanner(false);
  }

  function revokeConsent() {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(COOKIE_CONSENT_KEY);
    window._allowCT = false;
    window.dispatchEvent(new CustomEvent('cookie-consent-changed', { detail: { consented: false } }));
    setShowBanner(true);
  }

  useEffect(function exposeRevokeFunction() {
    if (typeof window === 'undefined') return;
    window.revokeAnalyticsConsent = revokeConsent;
    return () => { delete window.revokeAnalyticsConsent; };
  }, []);

  if (!isLoaded || !showBanner) return null;

  return (
    <div
      className="fixed bottom-4 left-4 right-4 md:left-auto md:right-6 md:bottom-6 md:max-w-md z-50 bg-umber rounded-3xl shadow-[0_20px_60px_-20px_rgba(0,0,0,0.6)]"
      role="alertdialog"
      aria-live="polite"
      aria-label="Cookie consent banner"
      aria-describedby="cookie-banner-description"
    >
      <div className="px-5 py-5 md:px-6">
        <div className="flex flex-col gap-4">
          <div className="flex-1">
            <h3 className="font-semibold text-white mb-2">Cookie consent</h3>
            <p id="cookie-banner-description" className="text-sm leading-relaxed text-white/75">
              May we use Google Analytics cookies to count visits and enquiries? We do not use them for advertising. The site works the same either way.
            </p>
          </div>
          <div className="flex items-center justify-end gap-3">
            <button type="button" onClick={() => saveConsent(false)} className="kf-btn kf-btn-line-light !min-h-[2.75rem]">Decline</button>
            <button type="button" onClick={() => saveConsent(true)} className="kf-btn kf-btn-gold !min-h-[2.75rem]">Accept</button>
          </div>
        </div>
      </div>
    </div>
  );
}

