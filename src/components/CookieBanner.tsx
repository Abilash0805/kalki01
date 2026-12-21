import { useEffect, useState } from 'react';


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
    if (typeof window === 'undefined') return;

    const consentData = localStorage.getItem(COOKIE_CONSENT_KEY);

    if (!consentData) {
      setShowBanner(true);
      setIsLoaded(true);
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
      className="fixed bottom-4 left-4 right-4 md:left-auto md:right-6 md:bottom-6 md:max-w-md z-50 bg-[hsl(var(--footer-bg))]/95 backdrop-blur border border-white/10 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.6)]"
      role="alertdialog"
      aria-live="polite"
      aria-label="Cookie consent banner"
      aria-describedby="cookie-banner-description"
    >
      <div className="px-5 py-5 md:px-6">
        <div className="flex flex-col gap-4">
          <div className="flex-1">
            <h3 className="font-heading text-sm font-bold uppercase tracking-widest text-[hsl(var(--primary))] mb-2">Cookie Consent</h3>
            <p id="cookie-banner-description" className="text-xs leading-relaxed text-white/65">
              We serve cookies. We use tools, such as cookies, to enable essential services and functionality on our site and to collect data on how visitors interact with our site, products and services. By clicking Accept, you agree to our use of these tools for advertising, analytics and support.
            </p>
          </div>
          <div className="flex items-center justify-end gap-3">
            <button type="button" onClick={() => saveConsent(false)} className="whitespace-nowrap px-5 py-2.5 border border-white/25 text-white/80 text-[11px] font-bold tracking-widest uppercase hover:border-white hover:text-white transition-colors">Decline</button>
            <button type="button" onClick={() => saveConsent(true)} className="whitespace-nowrap px-5 py-2.5 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] text-[11px] font-bold tracking-widest uppercase hover:bg-[#e8c10d] transition-colors" autoFocus>Accept</button>
          </div>
        </div>
      </div>
    </div>
  );
}

