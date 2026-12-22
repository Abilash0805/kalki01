/**
 * Image slots -> files in /public/images (formerly served by Airo at /airo-assets/images/<slot>).
 * The original slot registry (with alternatives) is kept in airo-media.json; extra
 * candidate images are in /media-library (repo root, not deployed).
 */
export const mediaSlots: Record<string, string> = {
  'logo/favicon': '/images/logo/favicon.png',
  'logo/horizontal': '/images/logo/horizontal.png',
  'logo/mark-on-dark': '/images/logo/mark-on-dark.webp',
  'logo/mark-on-light': '/images/logo/mark-on-light.webp',
  'logo/full-on-dark': '/images/logo/full-on-dark.webp',
  'pages/about/team': '/images/pages/about/team.webp',
  'pages/home/hero': '/images/pages/home/hero.webp',
  'pages/home/hero-small': '/images/pages/home/hero-small.webp',
  'pages/home/project-1': '/images/pages/home/project-1.webp',
  'pages/home/project-2': '/images/pages/home/project-2.webp',
  'pages/home/project-3': '/images/pages/home/project-3.webp',
  'pages/home/service-development': '/images/pages/home/service-development.jpg',
  'pages/home/service-renovation': '/images/pages/home/service-renovation.jpg',
  'pages/home/service-residential': '/images/pages/home/service-residential.jpg',
  'pages/services/approved-plots': '/images/pages/services/approved-plots.webp',
  'pages/services/construction': '/images/pages/services/construction.webp',
  'pages/services/consultation': '/images/pages/services/consultation.webp',
  'pages/services/joint-venture': '/images/pages/services/joint-venture.webp',
  'pages/services/land-development': '/images/pages/services/land-development.webp',
  'pages/services/residential-plots': '/images/pages/services/residential-plots.webp',
};

export function mediaUrl(slot: string): string {
  return mediaSlots[slot] ?? `/images/${slot}`;
}
