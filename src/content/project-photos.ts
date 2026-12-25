/**
 * Photos of each project, shown after its poster on /projects and /projects/<id>, in this order. With none, the poster stands alone.
 * Files: /images/projects/<file>.webp, with AVIF copies <file>-160.avif, <file>-640.avif and <file>-<width>.avif.
 * Remove the camera's location data before adding a photo.
 */
export interface ProjectPhoto {
  /** Path under /images/projects without an ending, such as 'kothari-nagar/entrance'. */
  file: string;
  /** What the photo shows, for screen readers and image search. */
  alt: string;
  width: number;
  height: number;
}

export const projectPhotos: Record<string, ProjectPhoto[]> = {
  'sri-ram-garden': [],
  'kothari-nagar': [],
  'kalki-avenue-1': [],
  'kalki-avenue-ii': [],
};

export const photoSlot = (p: ProjectPhoto) => `projects/${p.file}`;
