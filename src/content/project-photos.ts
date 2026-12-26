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
  'kothari-nagar': [
    { file: 'kothari-nagar/approach', alt: 'Road leading to Kothari Nagar, with the project name board beside it', width: 1254, height: 1254 },
    { file: 'kothari-nagar/aerial', alt: 'Kothari Nagar layout seen from above, with its roads and boundary wall and the houses of the neighbourhood around it', width: 1600, height: 900 },
    { file: 'kothari-nagar/main-road', alt: 'Tarred main road through Kothari Nagar, with street lights and green plots on both sides', width: 1075, height: 1463 },
    { file: 'kothari-nagar/plots', alt: 'Green plots at Kothari Nagar beside the compound wall, with neighbouring houses beyond', width: 1600, height: 738 },
    { file: 'kothari-nagar/corner-plot', alt: 'Corner plot number 22 at Kothari Nagar, with red flags and a white canopy', width: 1254, height: 1254 },
    { file: 'kothari-nagar/corner-plot-lights', alt: 'Corner plot number 22 at Kothari Nagar, with a street light and flower pots', width: 1254, height: 1254 },
    { file: 'kothari-nagar/gate', alt: 'Blue entrance gate at Kothari Nagar, with potted plants along the road', width: 1254, height: 1254 },
    { file: 'kothari-nagar/surroundings', alt: 'Neighbouring buildings beside the Kothari Nagar compound wall', width: 1254, height: 1254 },
    { file: 'kothari-nagar/visitor-area', alt: 'Table and chairs for visitors under a canopy at Kothari Nagar', width: 1254, height: 1254 },
    { file: 'kothari-nagar/visitor-table', alt: 'Visitor table on the grass at Kothari Nagar, with the road and street lights behind', width: 1254, height: 1254 },
  ],
  'kalki-avenue-1': [
    { file: 'kalki-avenue-1/internal-road', alt: 'Internal road at Kalki Avenue - 1 in Nedungundram, with green plots on one side and houses on the other', width: 1599, height: 901 },
    { file: 'kalki-avenue-1/plots', alt: 'Plots marked with yellow stones at Kalki Avenue - 1, with neighbouring houses behind', width: 1216, height: 1348 },
  ],
  'kalki-avenue-ii': [
    { file: 'kalki-avenue-ii/name-board', alt: 'Kalki Avenue II name board at the corner of the site, reading DTCP approved plots', width: 1254, height: 1254 },
    { file: 'kalki-avenue-ii/plots', alt: 'Open green plots at Kalki Avenue II beside the road, with yellow plot stones', width: 1600, height: 900 },
    { file: 'kalki-avenue-ii/corner', alt: 'Corner of the Kalki Avenue II site between two roads, with neighbouring houses behind', width: 1600, height: 900 },
  ],
};

export const photoSlot = (p: ProjectPhoto) => `projects/${p.file}`;
