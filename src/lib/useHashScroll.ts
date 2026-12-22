import { useEffect } from 'react';
import { useLocation } from 'react-router';

/** Arriving on a link to one part of a page: go there once the page has settled. */
export function useHashScroll() {
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const id = window.setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 450);
    return () => window.clearTimeout(id);
  }, [hash]);
}
