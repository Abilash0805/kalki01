import { photoSlot, projectPhotos } from '@/content/project-photos';

/**
 * Image slots -> files in /public/images (formerly served by Airo at /airo-assets/images/<slot>).
 * The original slot registry (with alternatives) is kept in airo-media.json; extra
 * candidate images are in /media-library (repo root, not deployed).
 */
export const mediaSlots: Record<string, string> = {
  'logo/favicon': '/images/logo/favicon.png',
  'logo/horizontal': '/images/logo/horizontal.png',
  'logo/mark-on-dark-small': '/images/logo/mark-on-dark-small.webp',
  'logo/mark-on-light-small': '/images/logo/mark-on-light-small.webp',
  'logo/mark-on-dark': '/images/logo/mark-on-dark.webp',
  'logo/mark-on-light': '/images/logo/mark-on-light.webp',
  'logo/full-on-dark': '/images/logo/full-on-dark.webp',
  'pages/about/team': '/images/pages/about/team.webp',
  'pages/home/hero': '/images/pages/home/hero.webp',
  'pages/home/hero-medium': '/images/pages/home/hero-medium.webp',
  'pages/home/hero-small': '/images/pages/home/hero-small.webp',
  'pages/home/project-1': '/images/pages/home/project-1-wide.webp',
  'pages/home/project-1-square': '/images/pages/home/project-1-square.webp',
  'pages/home/project-2': '/images/pages/home/project-2.webp',
  'pages/home/project-3': '/images/pages/home/project-3.webp',
  'pages/home/project-4': '/images/pages/home/project-4.webp',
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

/** What each service photo shows, for screen readers and image search. */
export const photoAlt: Record<string, string> = {
  'pages/services/residential-plots': 'Entrance arch of a Kalki Foundations plot layout, with a tarred road and marked residential plots beyond',
  'pages/services/approved-plots': 'Kalki Foundations gateway opening onto a street of independent villas at dusk',
  'pages/services/construction': 'Apartment building behind a Kalki Foundations entrance gate',
  'pages/services/land-development': 'Open land being laid out, with painted kerb stones marking the new roads',
  'pages/services/joint-venture': 'Two people shaking hands over house plans',
  'pages/services/consultation': 'Consultant talking a couple through their property options',
};

/** Width and height of the photos shown at their own shape. The rest are 1254px squares. */
const sizes: Record<string, [number, number]> = {
  'pages/about/team': [1400, 933],
  'pages/home/project-1': [1536, 1024],
  'pages/services/consultation': [1400, 934],
  'pages/services/joint-venture': [1400, 933],
  'pages/services/land-development': [1400, 1050],
};

const gallery = new Map(Object.values(projectPhotos).flat().map((p) => [photoSlot(p), p]));

export const mediaSize = (slot: string): [number, number] => sizes[slot] ?? [1254, 1254];

/** Widths of the AVIF copies of a picture, saved beside it as `<name>-<width>.avif`. When a picture is replaced, replace these too. */
const avifWidths: Record<string, number[]> = {
  'logo/mark-on-dark-small': [400],
  'logo/mark-on-light-small': [400],
  'logo/mark-on-dark': [900],
  'logo/full-on-dark': [600],
  'pages/about/team': [700, 1400],
  'pages/home/hero': [800, 1100, 1600, 2000],
  'pages/home/project-1': [768, 1536],
  'pages/home/project-1-square': [640, 1020],
  'pages/home/project-2': [640, 1254],
  'pages/home/project-3': [640, 1254],
  'pages/home/project-4': [640, 1254],
  'pages/services/approved-plots': [640, 1254],
  'pages/services/construction': [640, 1254],
  'pages/services/consultation': [700, 1400],
  'pages/services/joint-venture': [700, 1400],
  'pages/services/land-development': [700, 1400],
  'pages/services/residential-plots': [640, 1254],
  'home3d/still-land': [768, 1152],
  'home3d/still-layout': [768, 1152],
  'home3d/still-foundation': [768, 1152],
  'home3d/still-home': [768, 1152],
  'home3d/still-night': [768, 1152],
};

/** A square version of a poster if it has one, for the row of project cards. */
export const squareSlot = (slot: string) => (mediaSlots[`${slot}-square`] ? `${slot}-square` : slot);

export function mediaUrl(slot: string): string {
  return mediaSlots[slot] ?? `/images/${slot}.webp`;
}

const widths = (slot: string) => {
  const p = gallery.get(slot);
  return p ? [...new Set([160, Math.min(640, p.width), p.width])] : avifWidths[slot];
};

/** The AVIF copies of a picture, for `srcSet`. */
export const avifSet = (slot: string) => widths(slot)?.map((w) => `${mediaUrl(slot).replace(/\.\w+$/, '')}-${w}.avif ${w}w`).join(', ');
