import { Helmet } from '@dr.pogodin/react-helmet';
import { type ReactElement } from 'react';
import { ScrollRestoration } from 'react-router';

import HomepageSameAsJsonLd from '@/components/HomepageSameAsJsonLd';
import Footer from '@/layouts/parts/Footer';
import Header from '@/layouts/parts/Header';
import Website from '@/layouts/Website';
import { MotionConfig } from 'motion/react';
import SmoothScroll from '@/components/motion/SmoothScroll';
import ScrollProgress from '@/components/motion/ScrollProgress';
import Preloader from '@/components/motion/Preloader';
import PageTransition from '@/components/motion/PageTransition';
import CursorFollower from '@/components/motion/CursorFollower';

/**
 * Root layout component that wraps all pages with consistent header and footer.
 *
 * To customize the header or footer, directly edit the Header.tsx and Footer.tsx
 * files in the layouts/parts directory.
 *
 * Site-wide <title> and <meta> live in the <Helmet> below. Individual pages can
 * override them by rendering their own <Helmet> — last-mounted wins.
 */
interface RootLayoutProps {
  children: ReactElement;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <MotionConfig reducedMotion="user">
    <Website>
      <Helmet>
        <title>Kalki Foundations</title>
        <meta name="description" content="Kalki Foundations" />
      </Helmet>
      <HomepageSameAsJsonLd />
      <ScrollRestoration />
      <SmoothScroll />
      <Preloader />
      <ScrollProgress />
      <CursorFollower />
      <Header />
      <PageTransition>{children}</PageTransition>
      <Footer />
    </Website>
    </MotionConfig>
  );
}

