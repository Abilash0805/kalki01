import { Helmet } from '@dr.pogodin/react-helmet';
import { useLocation } from 'react-router';
import { SITE_URL } from '@/config/site-url';
import { findPage, jsonLd, notFound, url } from '@/lib/seo';

/** Head tags for the current page. Draws nothing. */
export default function Seo() {
  const page = findPage(useLocation().pathname);
  if (page === notFound) {
    return (
      <Helmet htmlAttributes={{ lang: 'en-IN' }}>
        <title>{page.title}</title>
        <meta name="robots" content="noindex" />
      </Helmet>
    );
  }
  const image = `${SITE_URL}/og-image.jpg`;
  return (
    <Helmet htmlAttributes={{ lang: 'en-IN' }}>
      <title>{page.title}</title>
      <meta name="description" content={page.description} />
      <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
      <link rel="canonical" href={url(page.path)} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Kalki Foundations" />
      <meta property="og:locale" content="en_IN" />
      <meta property="og:url" content={url(page.path)} />
      <meta property="og:title" content={page.title} />
      <meta property="og:description" content={page.description} />
      <meta property="og:image" content={image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content="Kalki Foundations, construction and real estate in Chennai" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={page.title} />
      <meta name="twitter:description" content={page.description} />
      <meta name="twitter:image" content={image} />
      <script type="application/ld+json">{JSON.stringify(jsonLd(page)).replace(/</g, '\\u003c')}</script>
    </Helmet>
  );
}
