/**
 * Image slots -> files in /public/images (formerly served by Airo at /airo-assets/images/<slot>).
 * The original slot registry (with alternatives) is kept in airo-media.json; extra
 * candidate images are in /media-library (repo root, not deployed).
 */
export const mediaSlots: Record<string, string> = {
  'logo/favicon': '/images/logo/favicon.png',
  'logo/horizontal': '/images/logo/horizontal.png',
  'pages/about/team': '/images/pages/about/team.jpg',
  'pages/home/hero': '/images/pages/home/hero.jpg',
  'pages/home/project-1': '/images/pages/home/project-1.png',
  'pages/home/project-2': '/images/pages/home/project-2.png',
  'pages/home/project-3': '/images/pages/home/project-3.jpg',
  'pages/home/service-development': '/images/pages/home/service-development.jpg',
  'pages/home/service-renovation': '/images/pages/home/service-renovation.jpg',
  'pages/home/service-residential': '/images/pages/home/service-residential.jpg',
  'pages/services/approved-plots': '/images/pages/services/approved-plots.jpg',
  'pages/services/construction': '/images/pages/services/construction.jpg',
  'pages/services/consultation': '/images/pages/services/consultation.jpg',
  'pages/services/joint-venture': '/images/pages/services/joint-venture.jpg',
  'pages/services/land-development': '/images/pages/services/land-development.jpg',
  'pages/services/residential-plots': '/images/pages/services/residential-plots.jpg',
};

export function mediaUrl(slot: string): string {
  return mediaSlots[slot] ?? `/images/${slot}`;
}
