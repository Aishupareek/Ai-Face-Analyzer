import { LandmarkPoint, FacialRegionKey } from '../../types/analysis';
import { LANDMARK_INDEX, FACIAL_REGIONS } from '../face-analysis/landmarks';

export interface FacialZoneResult {
  zoneKey: FacialRegionKey | 'left_temple' | 'right_temple' | 'jawline' | 'general_face';
  zoneName: string;
  zoneDescription: string;
  zoneObservation: string;
}

/**
 * Maps a normalized bounding box [xMin, yMin, xMax, yMax] to an anatomical facial zone
 * using the 478 MediaPipe 3D facial landmarks.
 */
export function mapDetectionToFacialZone(
  box: { xMin: number; yMin: number; xMax: number; yMax: number },
  landmarks?: LandmarkPoint[]
): FacialZoneResult {
  const cx = (box.xMin + box.xMax) / 2;
  const cy = (box.yMin + box.yMax) / 2;

  // Fallback if landmarks are unavailable (using proportional face quadrants)
  if (!landmarks || landmarks.length < 200) {
    if (cy < 0.35) {
      return {
        zoneKey: 'forehead',
        zoneName: 'Forehead (T-Zone)',
        zoneDescription: 'Upper facial third',
        zoneObservation: 'Commonly influenced by sebum production, hair contact, and dynamic expression lines.'
      };
    }
    if (cy < 0.65) {
      if (cx < 0.40) {
        return {
          zoneKey: 'right_cheek',
          zoneName: 'Right Cheek',
          zoneDescription: 'Mid-face malar region',
          zoneObservation: 'Subject to pillow contact, phone friction, and localized environmental exposure.'
        };
      }
      if (cx > 0.60) {
        return {
          zoneKey: 'left_cheek',
          zoneName: 'Left Cheek',
          zoneDescription: 'Mid-face malar region',
          zoneObservation: 'Subject to pillow contact, phone friction, and localized environmental exposure.'
        };
      }
      return {
        zoneKey: 'nose',
        zoneName: 'Nose & Central T-Zone',
        zoneDescription: 'Central nasal prominence',
        zoneObservation: 'Highest sebaceous pore density; prone to open comedones and surface oxidation.'
      };
    }
    return {
      zoneKey: 'chin',
      zoneName: 'Chin & Jawline',
      zoneDescription: 'Lower facial third',
      zoneObservation: 'Frequently responsive to hormonal shifts and involuntary hand-to-face contact.'
    };
  }

  // Precise anatomical mapping using MediaPipe key reference points
  const foreheadTop = landmarks[LANDMARK_INDEX.FOREHEAD_TOP] || { x: 0.5, y: 0.15 };
  const glabella = landmarks[LANDMARK_INDEX.GLABELLA] || { x: 0.5, y: 0.28 };
  const sellion = landmarks[LANDMARK_INDEX.SELLION] || { x: 0.5, y: 0.32 };
  const noseTip = landmarks[LANDMARK_INDEX.NOSE_TIP] || { x: 0.5, y: 0.50 };
  const subNasale = landmarks[LANDMARK_INDEX.SUB_NASALE] || { x: 0.5, y: 0.58 };
  const upperLip = landmarks[LANDMARK_INDEX.UPPER_LIP_TOP] || { x: 0.5, y: 0.64 };
  const chin = landmarks[LANDMARK_INDEX.CHIN] || { x: 0.5, y: 0.88 };

  const rightCheekbone = landmarks[LANDMARK_INDEX.CHEEKBONE_RIGHT] || { x: 0.22, y: 0.50 };
  const leftCheekbone = landmarks[LANDMARK_INDEX.CHEEKBONE_LEFT] || { x: 0.78, y: 0.50 };
  const templeRight = landmarks[LANDMARK_INDEX.TEMPLE_RIGHT] || { x: 0.32, y: 0.22 };
  const templeLeft = landmarks[LANDMARK_INDEX.TEMPLE_LEFT] || { x: 0.68, y: 0.22 };

  const rightEyeInner = landmarks[LANDMARK_INDEX.RIGHT_EYE_INNER] || { x: 0.42, y: 0.36 };
  const leftEyeInner = landmarks[LANDMARK_INDEX.LEFT_EYE_INNER] || { x: 0.58, y: 0.36 };
  const rightEyeOuter = landmarks[LANDMARK_INDEX.RIGHT_EYE_OUTER] || { x: 0.28, y: 0.36 };
  const leftEyeOuter = landmarks[LANDMARK_INDEX.LEFT_EYE_OUTER] || { x: 0.72, y: 0.36 };
  const rightEyeBottom = landmarks[LANDMARK_INDEX.RIGHT_EYE_BOTTOM] || { x: 0.35, y: 0.40 };
  const leftEyeBottom = landmarks[LANDMARK_INDEX.LEFT_EYE_BOTTOM] || { x: 0.65, y: 0.40 };

  // 1. Forehead & Temples check (Above glabella / sellion)
  if (cy < sellion.y) {
    // Lateral temporal fossa (at or beyond temple boundary landmarks)
    if (cx <= templeRight.x + 0.01) {
      return {
        zoneKey: 'right_temple',
        zoneName: 'Right Temple',
        zoneDescription: 'Right temporal region',
        zoneObservation: 'Subject to spectacle arm pressure, hair styling residue, and perspiration accumulation.'
      };
    }
    if (cx >= templeLeft.x - 0.01) {
      return {
        zoneKey: 'left_temple',
        zoneName: 'Left Temple',
        zoneDescription: 'Left temporal region',
        zoneObservation: 'Subject to spectacle arm pressure, hair styling residue, and perspiration accumulation.'
      };
    }

    // Upper hairline / forehead vs Mid forehead
    const isHairline = cy < foreheadTop.y + 0.01;
    if (cx < rightEyeInner.x) {
      return {
        zoneKey: 'forehead',
        zoneName: isHairline ? 'Right Forehead (Hairline)' : 'Right Forehead',
        zoneDescription: 'Right upper quadrant',
        zoneObservation: 'Often responsive to hair styling products, sweat accumulation, or hairline friction.'
      };
    }
    if (cx > leftEyeInner.x) {
      return {
        zoneKey: 'forehead',
        zoneName: isHairline ? 'Left Forehead (Hairline)' : 'Left Forehead',
        zoneDescription: 'Left upper quadrant',
        zoneObservation: 'Often responsive to hair styling products, sweat accumulation, or hairline friction.'
      };
    }
    return {
      zoneKey: 'forehead',
      zoneName: isHairline ? 'Upper Forehead (Hairline)' : 'Forehead (Central T-Zone)',
      zoneDescription: 'Mid-frontal prominence',
      zoneObservation: 'Prominent sebaceous gland concentration prone to micro-comedones and excess sebum.'
    };
  }

  // 2. Nose & Bridge check
  const nasalWidthMargin = Math.abs(leftEyeInner.x - rightEyeInner.x) * 0.45;
  const nasalCenterX = (sellion.x + noseTip.x) / 2;
  const isInsideNasalX = Math.abs(cx - nasalCenterX) < nasalWidthMargin;

  if (cy >= sellion.y && cy <= subNasale.y && isInsideNasalX) {
    if (cy < noseTip.y - 0.03) {
      return {
        zoneKey: 'nose',
        zoneName: 'Nose Bridge',
        zoneDescription: 'Central dorsal nasal bone',
        zoneObservation: 'Subject to spectacle/sunglass pressure points and natural sebaceous filament clustering.'
      };
    }
    return {
      zoneKey: 'nose',
      zoneName: 'Nose Tip & Ala',
      zoneDescription: 'Lower nasal lobule',
      zoneObservation: 'Highest concentration of sebaceous pores; common site for visible blackheads and surface congestion.'
    };
  }

  // 3. Under-Eye check
  if (cy >= rightEyeBottom.y && cy <= noseTip.y - 0.02) {
    if (cx >= rightEyeOuter.x && cx <= rightEyeInner.x + 0.02) {
      return {
        zoneKey: 'under_eye_right',
        zoneName: 'Right Under-Eye',
        zoneDescription: 'Right infraorbital hollow',
        zoneObservation: 'Ultra-thin skin barrier prone to milia, surface dryness, and capillary transparency.'
      };
    }
    if (cx >= leftEyeInner.x - 0.02 && cx <= leftEyeOuter.x) {
      return {
        zoneKey: 'under_eye_left',
        zoneName: 'Left Under-Eye',
        zoneDescription: 'Left infraorbital hollow',
        zoneObservation: 'Ultra-thin skin barrier prone to milia, surface dryness, and capillary transparency.'
      };
    }
  }

  // 4. Cheeks check
  if (cy >= sellion.y && cy <= upperLip.y) {
    if (cx < nasalCenterX) {
      return {
        zoneKey: 'right_cheek',
        zoneName: 'Right Cheek',
        zoneDescription: 'Right malar & buccal zone',
        zoneObservation: 'Frequently influenced by sleep posture, sun exposure, and localized redness or regional pigmentation.'
      };
    } else {
      return {
        zoneKey: 'left_cheek',
        zoneName: 'Left Cheek',
        zoneDescription: 'Left malar & buccal zone',
        zoneObservation: 'Frequently influenced by sleep posture, sun exposure, and localized redness or regional pigmentation.'
      };
    }
  }

  // 5. Chin & Jawline check (Below upper lip)
  if (cy > upperLip.y) {
    if (cy > chin.y + 0.05) {
      return {
        zoneKey: 'general_face',
        zoneName: 'Lower Facial Boundary',
        zoneDescription: 'Sub-mandibular periphery',
        zoneObservation: 'Bordering the inferior mandibular contour.'
      };
    }
    if (cx < rightCheekbone.x + 0.05) {
      return {
        zoneKey: 'chin',
        zoneName: 'Right Jawline',
        zoneDescription: 'Right mandibular angle',
        zoneObservation: 'Commonly linked with resting chin on hands, collar rubbing, or hormonal fluctuations.'
      };
    }
    if (cx > leftCheekbone.x - 0.05) {
      return {
        zoneKey: 'chin',
        zoneName: 'Left Jawline',
        zoneDescription: 'Left mandibular angle',
        zoneObservation: 'Commonly linked with resting chin on hands, collar rubbing, or hormonal fluctuations.'
      };
    }
    return {
      zoneKey: 'chin',
      zoneName: 'Chin (Mental Zone)',
      zoneDescription: 'Lower mental prominence',
      zoneObservation: 'Highly sensitive to hormonal androgen fluctuations, moisture barrier fatigue, and touch.'
    };
  }

  return {
    zoneKey: 'general_face',
    zoneName: 'Facial Zone',
    zoneDescription: 'Facial surface',
    zoneObservation: 'Visible cutaneous cosmetic variation detected by model.'
  };
}
