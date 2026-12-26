/**
 * What search engines and AI assistants read about the site: titles, descriptions,
 * structured data, robots.txt, sitemap.xml and llms.txt. Nothing here is drawn on the
 * page. Facts come from src/content, so they always match what visitors see.
 */
import { photoSlot, projectPhotos } from '@/content/project-photos';
import sameAs from '@/config/same-as.json';
import { SITE_URL } from '@/config/site-url';
import { home, projects, services, site, whyus } from '@/content';
import { faqs, type Faq } from '@/content/faqs';
import { projectPages } from '@/content/project-pages';
import { mediaUrl } from '@/lib/media';

export const url = (path: string) => `${SITE_URL}${path === '/' ? '/' : path}`;
const imageUrl = (slot: string) => SITE_URL + mediaUrl(slot);
const id = (name: string) => `${SITE_URL}/#${name}`;

export interface PageSeo {
  path: string;
  name: string;
  title: string;
  description: string;
  /** When the page's own content last changed. Change it with the content: it is what the sitemap reports. */
  updated: string;
  /** Set on a project's own page. */
  project?: (typeof projects)['items'][number];
}

export const pages: PageSeo[] = [
  {
    path: '/',
    updated: '2026-12-23',
    name: 'Home',
    title: 'Kalki Foundations | Construction Company in Chennai',
    description: `Real estate and construction company in Chennai: house construction, villas, apartments and CMDA/DTCP approved plots. Call ${site.phone_mobile}.`,
  },
  {
    path: '/about',
    updated: '2026-12-23',
    name: 'About Us',
    title: 'About Kalki Foundations | Builders & Developers in Chennai',
    description: 'Kalki Foundations is a Chennai-based builder and property developer creating residential plots, independent villas, apartments and homes with transparent dealings.',
  },
  {
    path: '/services',
    updated: '2026-12-22',
    name: 'Our Services',
    title: 'House Construction Services in Chennai | Kalki Foundations',
    description: 'House construction from foundation to finishing, CMDA/DTCP approved plots, land development, joint ventures and property advice in Chennai.',
  },
  {
    path: '/projects',
    updated: '2026-12-26',
    name: 'Our Projects',
    title: 'Plots & Villas for Sale in Chennai | Kalki Foundations',
    description: 'Plots and villas in Chennai: Padappai, Hasthinapuram near Chrompet, Puthur in Nedungundram, and Guduvanchery. See CMDA, DTCP and RERA approval details.',
  },
  {
    path: '/why-us',
    updated: '2026-12-22',
    name: 'Why Choose Us',
    title: 'Why Choose Kalki Foundations | Trusted Builders in Chennai',
    description: 'No hidden charges, clear documents, quality construction and guidance from site selection to handover. Why home buyers in Chennai choose Kalki Foundations.',
  },
  {
    path: '/contact',
    updated: '2026-12-23',
    name: 'Contact Us',
    title: 'Contact Kalki Foundations | Builders in Gowrivakkam, Chennai',
    description: `Talk to Kalki Foundations about plots, villas or building a house in Chennai. Call ${site.phone_mobile} or ${site.phone_landline}, WhatsApp us, or visit our Gowrivakkam office.`,
  },
  ...projects.items.map((p) => ({
    path: `/projects/${p.id}`,
    name: p.name,
    title: projectPages[p.id].title,
    description: projectPages[p.id].description,
    updated: projectPhotos[p.id]?.length ? '2026-12-26' : '2026-12-23',
    project: p,
  })),
  {
    path: '/privacy',
    updated: '2026-12-23',
    name: 'Privacy policy',
    title: 'Privacy Policy | Kalki Foundations',
    description: 'How Kalki Foundations uses and protects the details you share through this website, and how to ask us to correct or delete them.',
  },
];

export const notFound: PageSeo = { path: '/404', name: 'Page not found', title: 'Page not found | Kalki Foundations', description: 'This page does not exist.', updated: '' };

export const findPage = (pathname: string) => pages.find((p) => p.path === (pathname.replace(/\/+$/, '') || '/')) ?? notFound;

const areas = ['Chennai', 'Tambaram', 'Gowrivakkam', 'Sembakkam', 'Chrompet', 'Hasthinapuram', 'Padappai', 'Nedungundram', 'Guduvanchery'];
const intl = (phone: string) => `+91${phone.replace(/\D/g, '').replace(/^(91(?=\d{10})|0)/, '')}`;

const business = {
  '@type': ['GeneralContractor', 'RealEstateAgent'],
  '@id': id('business'),
  name: site.name,
  alternateName: 'Kalki Foundations Chennai',
  disambiguatingDescription: 'Real estate and construction company in Gowrivakkam, Chennai, India. Not a charity, trust or spiritual organisation.',
  url: url('/'),
  description: site.about_line,
  slogan: 'Building Trust, Creating Legacy',
  identifier: { '@type': 'PropertyValue', name: 'Udyam registration number', value: site.udyam_number },
  logo: `${SITE_URL}/images/logo/favicon.png`,
  image: `${SITE_URL}/og-image.jpg`,
  telephone: [intl(site.phone_mobile), intl(site.phone_landline)],
  email: site.email,
  address: {
    '@type': 'PostalAddress',
    streetAddress: `${site.address_line1} ${site.address_line2} ${site.address_line3}`.replace(/,\s*$/, ''),
    addressLocality: 'Chennai',
    addressRegion: 'Tamil Nadu',
    postalCode: '600073',
    addressCountry: 'IN',
  },
  geo: { '@type': 'GeoCoordinates', latitude: Number(site.maps_lat), longitude: Number(site.maps_lng) },
  hasMap: site.maps_url,
  areaServed: [...areas.map((name) => ({ '@type': 'Place', name: name === 'Chennai' ? name : `${name}, Chennai` })), { '@type': 'State', name: 'Tamil Nadu' }],
  contactPoint: { '@type': 'ContactPoint', contactType: 'sales', telephone: intl(site.phone_mobile), email: site.email, areaServed: 'IN' },
  makesOffer: services.items.map((s) => ({ '@type': 'Offer', itemOffered: { '@id': `${url('/services')}#${s.id}` } })),
  ...(profiles().length ? { sameAs: profiles() } : {}),
};

/** Our Instagram and Facebook, plus any other social and directory profiles listed in src/config/same-as.json. */
function profiles(): string[] {
  const list = Array.isArray(sameAs) ? sameAs : Object.values(sameAs).flat();
  return [site.instagram_url, site.facebook_url, ...(list as unknown[])].filter((u): u is string => typeof u === 'string' && u.startsWith('http'));
}

const serviceNodes = services.items.map((s) => ({
  '@type': 'Service',
  '@id': `${url('/services')}#${s.id}`,
  name: s.title,
  serviceType: s.title,
  description: s.description,
  url: `${url('/services')}#${s.id}`,
  image: imageUrl(s.image_slot),
  provider: { '@id': id('business') },
  areaServed: { '@type': 'City', name: 'Chennai' },
}));

const projectUrl = (p: (typeof projects)['items'][number]) => url(`/projects/${p.id}`);

const projectNode = (p: (typeof projects)['items'][number]) => ({
  '@type': 'Residence',
  '@id': `${projectUrl(p)}#project`,
  name: p.name,
  description: p.description,
  url: projectUrl(p),
  image: [p.image_slot, ...(projectPhotos[p.id] ?? []).map(photoSlot)].map(imageUrl),
  address: { '@type': 'PostalAddress', addressLocality: p.location.replace(/, Chennai$/, ''), addressRegion: 'Tamil Nadu', addressCountry: 'IN' },
  additionalProperty: factsOf(p).map(([name, value]) => ({ '@type': 'PropertyValue', name, value })),
});

const projectList = {
  '@type': 'ItemList',
  '@id': `${url('/projects')}#list`,
  name: projects.hero.heading,
  itemListElement: projects.items.map((p, i) => ({ '@type': 'ListItem', position: i + 1, item: projectNode(p) })),
};

/** The questions answered on a page, word for word as visitors see them. */
const faqNode = (path: string, list: Faq[]) => ({
  '@type': 'FAQPage',
  '@id': `${url(path)}#faq`,
  inLanguage: 'en-IN',
  isPartOf: { '@id': `${url(path)}#page` },
  mainEntity: list.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});

/** Photos on each page, for image search. */
const pageImages: Record<string, string[]> = {
  '/': ['pages/home/hero'],
  '/about': ['pages/about/team'],
  '/services': services.items.map((s) => s.image_slot),
  '/projects': projects.items.map((p) => p.image_slot),
  ...Object.fromEntries(projects.items.map((p) => [`/projects/${p.id}`, [p.image_slot, ...(projectPhotos[p.id] ?? []).map(photoSlot)]])),
};

/** Schema.org description of a page and the business behind it. */
export function jsonLd(page: PageSeo): object {
  const type = page.path === '/about' ? 'AboutPage' : page.path === '/contact' ? 'ContactPage' : page.path === '/projects' ? 'CollectionPage' : 'WebPage';
  const crumbs = [pages[0], ...(page.project ? pages.filter((p) => p.path === '/projects') : []), page];
  const questions = page.project ? projectPages[page.project.id].questions : faqs[page.path];
  return {
    '@context': 'https://schema.org',
    '@graph': [
      business,
      { '@type': 'WebSite', '@id': id('website'), url: url('/'), name: site.name, alternateName: ['Kalki Foundations Chennai', 'kalkifoundations.co.in'], inLanguage: 'en-IN', publisher: { '@id': id('business') } },
      {
        '@type': type,
        '@id': `${url(page.path)}#page`,
        url: url(page.path),
        name: page.title,
        description: page.description,
        inLanguage: 'en-IN',
        isPartOf: { '@id': id('website') },
        about: { '@id': id('business') },
        dateModified: page.updated,
        ...(page.path === '/projects' ? { mainEntity: { '@id': projectList['@id'] } } : {}),
        ...(page.project ? { mainEntity: { '@id': projectNode(page.project)['@id'] } } : {}),
        ...(page.path === '/' ? {} : { breadcrumb: { '@id': `${url(page.path)}#breadcrumb` } }),
      },
      ...(page.path === '/' ? [] : [{
        '@type': 'BreadcrumbList',
        '@id': `${url(page.path)}#breadcrumb`,
        itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: url(c.path) })),
      }]),
      ...(page.path === '/' || page.path === '/services' ? serviceNodes : []),
      ...(page.path === '/projects' ? [projectList] : []),
      ...(page.project ? [projectNode(page.project)] : []),
      ...(questions ? [faqNode(page.path, questions)] : []),
    ],
  };
}

export const robotsTxt = () => `# Everyone is welcome, including AI assistants (ChatGPT, Claude, Perplexity, Gemini, Copilot).
User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;

export const sitemapXml = () => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${pages.map((p) => `  <url><loc>${url(p.path)}</loc><lastmod>${p.updated}</lastmod>${(pageImages[p.path] ?? []).map((s) => `<image:image><image:loc>${imageUrl(s)}</image:loc></image:image>`).join('')}</url>`).join('\n')}
</urlset>
`;

/** Plain-text summary for AI assistants (https://llmstxt.org). */
export const llmsTxt = () => `# ${site.name}

> ${site.about_line} ${site.name} is a business, and is not connected with charities or spiritual organisations that have Kalki in their name.

## Contact
- Phone: ${site.phone_mobile}, ${site.phone_landline}
- WhatsApp: ${site.whatsapp}
- Email: ${site.email}
- Instagram: ${site.instagram_url}${site.facebook_url ? `\n- Facebook: ${site.facebook_url}` : ''}
- Office: ${site.address_line1} ${site.address_line2} ${site.address_line3} ${site.address_line4}
- Map: ${site.maps_url}
- MSME (Udyam) registration no.: ${site.udyam_number}

## Pages
${pages.map((p) => `- [${p.name}](${url(p.path)}): ${p.description}`).join('\n')}

## Services
${services.items.map((s) => `- ${s.title}: ${s.description}`).join('\n')}

## Homes offered
${home.services.items.map((s) => `- ${s.title}: ${s.description.split('\n').join('; ')}`).join('\n')}

## Current projects
${projects.items.map((p) => `### ${p.name}, ${p.location}
${p.description}
${factsOf(p).map(([k, v]) => `- ${k}: ${v}`).join('\n')}`).join('\n\n')}

Prices and current availability: contact ${site.name} directly.

## Questions and answers
${[...Object.values(faqs), ...Object.values(projectPages).map((p) => p.questions)].flat().map((f) => `### ${f.q}\n${f.a}`).join('\n\n')}

## Why customers choose ${site.name}
${whyus.reasons.map((r) => `- ${r.title}: ${r.detail}`).join('\n')}
`;

/** Status, approval numbers and other listed facts of a project. */
function factsOf(p: (typeof projects)['items'][number]): [string, string][] {
  return [['Type', p.type], ['Status', p.status], ...p.facts.map((f): [string, string] => [f.label, f.value]), ...(p.nearby.length ? [['Nearby', p.nearby.join(', ')] as [string, string]] : [])];
}
