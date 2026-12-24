import { type ReactElement } from 'react';
import { ScrollRestoration } from 'react-router';

import Seo from '@/components/Seo';
import Footer from '@/layouts/parts/Footer';
import Header from '@/layouts/parts/Header';
import Website from '@/layouts/Website';
import { domAnimation, LazyMotion, MotionConfig } from 'motion/react';
import PageMusic from '@/components/PageMusic';
import SmoothScroll from '@/components/motion/SmoothScroll';
import ScrollProgress from '@/components/motion/ScrollProgress';
import PageTransition from '@/components/motion/PageTransition';

/**
 * Root layout component that wraps all pages with consistent header and footer.
 *
 * To customize the header or footer, directly edit the Header.tsx and Footer.tsx
 * files in the layouts/parts directory.
 *
 * Titles, descriptions and structured data for every page live in src/lib/seo.ts.
 */
interface RootLayoutProps {
  children: ReactElement;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    // Only the parts of the animation library this site uses: use `m.div`, never `motion.div`
    <LazyMotion features={domAnimation} strict>
    <MotionConfig reducedMotion="user">
    <Website>
      <Seo />
      {/* First loads all share the key 'default', so tell them apart by page */}
      <ScrollRestoration getKey={(l) => (l.key === 'default' ? l.pathname : l.key)} />
      <SmoothScroll />
      <ScrollProgress />
      <Header />
      <PageTransition>{children}</PageTransition>
      <Footer />
      <PageMusic />
    </Website>
    </MotionConfig>
    </LazyMotion>
  );
}

