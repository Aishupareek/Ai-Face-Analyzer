import { FacialRegionKey, FacialRegionInfo } from '../../types/analysis';

/**
 * Key MediaPipe landmark indices for landmark extraction & geometrical ratios.
 * Reference: Canonical 468/478 Face Mesh topology.
 */
export const LANDMARK_INDEX = {
  // Center vertical line
  FOREHEAD_TOP: 10,
  GLABELLA: 9,
  SELLION: 168,
  NOSE_TIP: 1,
  SUB_NASALE: 2,
  UPPER_LIP_TOP: 0,
  CHIN: 152,

  // Outermost cheekbones (Zygomatic arches)
  CHEEKBONE_LEFT: 454,  // User's left cheek (image right)
  CHEEKBONE_RIGHT: 234, // User's right cheek (image left)

  // Temples / Forehead width
  TEMPLE_LEFT: 332,
  TEMPLE_RIGHT: 103,

  // Jaw corners (Gonion)
  JAW_LEFT: 361,
  JAW_RIGHT: 132,
  JAW_MID_LEFT: 397,
  JAW_MID_RIGHT: 172,

  // Eyes
  LEFT_EYE_OUTER: 263,
  LEFT_EYE_INNER: 362,
  RIGHT_EYE_OUTER: 33,
  RIGHT_EYE_INNER: 133,
  LEFT_EYE_TOP: 386,
  LEFT_EYE_BOTTOM: 374,
  RIGHT_EYE_TOP: 159,
  RIGHT_EYE_BOTTOM: 145,

  // Lips
  MOUTH_LEFT: 291,
  MOUTH_RIGHT: 61,
};

/**
 * Facial Regions with representative landmarks and cosmetic context.
 */
export const FACIAL_REGIONS: FacialRegionInfo[] = [
  {
    key: 'forehead',
    label: 'Forehead & Brow',
    description: 'Upper face region bounded by hairline, temples, and supraorbital ridge.',
    landmarkIndices: [10, 67, 109, 297, 338, 9, 107, 336, 103, 332],
    skincareObservation: 'Frequently subject to dynamic expression lines and sebaceous T-zone activity.'
  },
  {
    key: 'nose',
    label: 'Nose & Bridge',
    description: 'Central nasal bridge, tip, and alar lobules.',
    landmarkIndices: [168, 6, 197, 195, 5, 4, 1, 2, 98, 327],
    skincareObservation: 'Highest sebaceous gland density; common area for visible sebaceous filaments and pore congestion.'
  },
  {
    key: 'left_cheek',
    label: 'Left Cheek',
    description: 'Malar and submalar region of the left cheek.',
    landmarkIndices: [454, 425, 280, 371, 361, 411, 427, 434],
    skincareObservation: 'Commonly influenced by pillow contact, phone friction, and localized erythema (redness).'
  },
  {
    key: 'right_cheek',
    label: 'Right Cheek',
    description: 'Malar and submalar region of the right cheek.',
    landmarkIndices: [234, 205, 50, 142, 132, 187, 207, 214],
    skincareObservation: 'Susceptible to external environmental exposure and localized moisture barrier disruption.'
  },
  {
    key: 'under_eye_left',
    label: 'Left Under-Eye',
    description: 'Infraorbital hollow and delicate periorbital zone under left eye.',
    landmarkIndices: [374, 380, 381, 382, 362, 340, 345, 352, 376, 433],
    skincareObservation: 'Thinnest skin on the face (~0.5mm); prone to dehydration lines, microcirculation pooling, and puffiness.'
  },
  {
    key: 'under_eye_right',
    label: 'Right Under-Eye',
    description: 'Infraorbital hollow and delicate periorbital zone under right eye.',
    landmarkIndices: [145, 153, 154, 155, 133, 111, 116, 123, 147, 213],
    skincareObservation: 'Prone to early transepidermal water loss and visible capillary shadows.'
  },
  {
    key: 'chin',
    label: 'Chin & Mandible',
    description: 'Mental prominence and inferior mandibular curve.',
    landmarkIndices: [152, 148, 176, 377, 400, 365, 136, 18, 17],
    skincareObservation: 'Often responsive to hormonal fluctuations and touching/resting chin on hands.'
  }
];

// Simplified contour outline for aesthetic rendering
export const OVAL_CONTOUR_INDICES = [
  10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 
  152, 
  176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109, 10
];

export const LIPS_OUTER_INDICES = [
  61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17, 84, 181, 91, 146, 61
];

export const LEFT_EYE_INDICES = [
  263, 249, 390, 373, 374, 380, 381, 382, 362, 398, 384, 385, 386, 387, 388, 466, 263
];

export const RIGHT_EYE_INDICES = [
  33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246, 33
];

/**
 * MediaPipe canonical eyebrow landmark loops.
 * Form closed counter-clockwise polygons tracing the eyebrow hair ribbon.
 * Right eyebrow (user's right / image left): 70 -> 63 -> 105 -> 66 -> 107 -> 55 -> 65 -> 52 -> 53 -> 46 -> 70
 * Left eyebrow (user's left / image right): 300 -> 293 -> 334 -> 296 -> 336 -> 285 -> 295 -> 282 -> 283 -> 276 -> 300
 */
export const RIGHT_EYEBROW_INDICES = [
  70, 63, 105, 66, 107, 55, 65, 52, 53, 46, 70
];

export const LEFT_EYEBROW_INDICES = [
  300, 293, 334, 296, 336, 285, 295, 282, 283, 276, 300
];
