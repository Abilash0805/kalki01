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
  'sri-ram-garden': [
    { file: 'sri-ram-garden/entrance', alt: 'Entrance of Sri Ram Garden in Padappai, with its name board, gate and compound wall', width: 1448, height: 1086 },
    { file: 'sri-ram-garden/main-road', alt: 'Main road through Sri Ram Garden, with numbered plot stones, street lights and trees on both sides', width: 1448, height: 1086 },
    { file: 'sri-ram-garden/avenue', alt: 'Road and green plots inside Sri Ram Garden, with flowering plants and palm trees beyond', width: 1448, height: 1086 },
    { file: 'sri-ram-garden/visitor-area', alt: 'Shaded seating for visitors beside the road at Sri Ram Garden', width: 1448, height: 1086 },
  ],
  'kothari-nagar': [],
  'kalki-avenue-1': [],
  'kalki-avenue-ii': [],
};

export const photoSlot = (p: ProjectPhoto) => `projects/${p.file}`;
