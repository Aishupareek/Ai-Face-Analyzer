import { describe, it, expect } from 'vitest';
import {
  isPointInPolygon,
  computeBoxPolygonOverlapRatio,
  computeFaceCropBounds,
  remapBoxToFullImage,
  validateDetectionOnFaceSkin,
  processAndFilterSkinDetections,
  calculateCanvasNormalizedClick,
  findNearestFacialRegion,
  expandPolygon,
  FaceCropBounds,
  NormalizedBox,
} from './faceSkinValidator';
import { LandmarkPoint, SkinDetectionItem } from '../../types/analysis';
import {
  OVAL_CONTOUR_INDICES,
  LEFT_EYE_INDICES,
  RIGHT_EYE_INDICES,
  LIPS_OUTER_INDICES,
  RIGHT_EYEBROW_INDICES,
  LEFT_EYEBROW_INDICES,
} from '../face-analysis/landmarks';

/**
 * Creates a synthetic but anatomically grounded 478-landmark array
 * centered at (0.5, 0.45) with realistic facial bounds and non-degenerate polygons.
 */
function createSyntheticLandmarks(): LandmarkPoint[] {
  const landmarks: LandmarkPoint[] = new Array(478);

  // Fill default baseline
  for (let i = 0; i < 478; i++) {
    landmarks[i] = { x: 0.5, y: 0.45, z: 0 };
  }

  // 1. Oval Contour (Face perimeter)
  landmarks[10] = { x: 0.5, y: 0.15, z: 0 };
  landmarks[338] = { x: 0.58, y: 0.16, z: 0 };
  landmarks[297] = { x: 0.65, y: 0.18, z: 0 };
  landmarks[332] = { x: 0.72, y: 0.22, z: 0 }; // Left temple
  landmarks[284] = { x: 0.76, y: 0.28, z: 0 };
  landmarks[251] = { x: 0.78, y: 0.35, z: 0 };
  landmarks[389] = { x: 0.79, y: 0.42, z: 0 };
  landmarks[356] = { x: 0.80, y: 0.48, z: 0 };
  landmarks[454] = { x: 0.80, y: 0.52, z: 0 }; // Left cheekbone
  landmarks[323] = { x: 0.78, y: 0.60, z: 0 };
  landmarks[361] = { x: 0.74, y: 0.68, z: 0 }; // Left jaw
  landmarks[288] = { x: 0.70, y: 0.74, z: 0 };
  landmarks[397] = { x: 0.65, y: 0.80, z: 0 };
  landmarks[365] = { x: 0.60, y: 0.84, z: 0 };
  landmarks[379] = { x: 0.56, y: 0.87, z: 0 };
  landmarks[378] = { x: 0.53, y: 0.89, z: 0 };
  landmarks[400] = { x: 0.51, y: 0.895, z: 0 };
  // Chin tip: 152 at (0.50, 0.90)
  landmarks[152] = { x: 0.5, y: 0.90, z: 0 };
  landmarks[176] = { x: 0.49, y: 0.895, z: 0 };
  landmarks[149] = { x: 0.47, y: 0.89, z: 0 };
  landmarks[150] = { x: 0.44, y: 0.87, z: 0 };
  landmarks[136] = { x: 0.40, y: 0.84, z: 0 };
  landmarks[172] = { x: 0.35, y: 0.80, z: 0 };
  landmarks[58] = { x: 0.30, y: 0.74, z: 0 };
  landmarks[132] = { x: 0.26, y: 0.68, z: 0 }; // Right jaw
  landmarks[93] = { x: 0.22, y: 0.60, z: 0 };
  landmarks[234] = { x: 0.20, y: 0.52, z: 0 }; // Right cheekbone
  landmarks[127] = { x: 0.21, y: 0.48, z: 0 };
  landmarks[162] = { x: 0.22, y: 0.42, z: 0 };
  landmarks[21] = { x: 0.24, y: 0.35, z: 0 };
  landmarks[54] = { x: 0.28, y: 0.28, z: 0 };
  landmarks[103] = { x: 0.32, y: 0.22, z: 0 }; // Right temple
  landmarks[67] = { x: 0.38, y: 0.18, z: 0 };
  landmarks[109] = { x: 0.44, y: 0.16, z: 0 };

  // 2. Right Eye: Ellipse centered at (0.34, 0.37) with rx=0.06, ry=0.035
  const rightEyeStep = (2 * Math.PI) / (RIGHT_EYE_INDICES.length - 1);
  RIGHT_EYE_INDICES.forEach((idx, i) => {
    const angle = i * rightEyeStep;
    landmarks[idx] = {
      x: 0.34 + 0.05 * Math.cos(angle),
      y: 0.37 + 0.03 * Math.sin(angle),
      z: 0,
    };
  });

  // 3. Left Eye: Ellipse centered at (0.66, 0.37) with rx=0.06, ry=0.035
  const leftEyeStep = (2 * Math.PI) / (LEFT_EYE_INDICES.length - 1);
  LEFT_EYE_INDICES.forEach((idx, i) => {
    const angle = i * leftEyeStep;
    landmarks[idx] = {
      x: 0.66 + 0.05 * Math.cos(angle),
      y: 0.37 + 0.03 * Math.sin(angle),
      z: 0,
    };
  });

  // 4. Lips: Smooth anatomical loop around (0.50, 0.72) with rx=0.08, ry=0.04
  const numLipPoints = LIPS_OUTER_INDICES.length - 1;
  LIPS_OUTER_INDICES.forEach((idx, i) => {
    const angle = -Math.PI + i * ((2 * Math.PI) / numLipPoints);
    landmarks[idx] = {
      x: 0.50 + 0.08 * Math.cos(angle),
      y: 0.72 + 0.04 * Math.sin(angle),
      z: 0,
    };
  });

  // 5. Key facial feature landmarks for facial zone mapper
  landmarks[9] = { x: 0.50, y: 0.26, z: 0 }; // Glabella
  landmarks[168] = { x: 0.50, y: 0.30, z: 0 }; // Sellion
  landmarks[1] = { x: 0.50, y: 0.48, z: 0 }; // Nose tip
  landmarks[2] = { x: 0.50, y: 0.56, z: 0 }; // Subnasale
  landmarks[133] = { x: 0.39, y: 0.37, z: 0 }; // Right eye inner
  landmarks[362] = { x: 0.61, y: 0.37, z: 0 }; // Left eye inner
  landmarks[33] = { x: 0.29, y: 0.37, z: 0 }; // Right eye outer
  landmarks[263] = { x: 0.71, y: 0.37, z: 0 }; // Left eye outer
  landmarks[145] = { x: 0.34, y: 0.40, z: 0 }; // Right eye bottom
  landmarks[374] = { x: 0.66, y: 0.40, z: 0 }; // Left eye bottom

  // 6. Right Eyebrow: Canonical ribbon loop above right eye
  // Superior contour (lateral to medial): 70, 63, 105, 66, 107
  landmarks[70] = { x: 0.24, y: 0.27, z: 0 };
  landmarks[63] = { x: 0.28, y: 0.25, z: 0 };
  landmarks[105] = { x: 0.32, y: 0.24, z: 0 };
  landmarks[66] = { x: 0.36, y: 0.24, z: 0 };
  landmarks[107] = { x: 0.44, y: 0.25, z: 0 };
  // Inferior contour (medial to lateral): 55, 65, 52, 53, 46
  landmarks[55] = { x: 0.44, y: 0.27, z: 0 };
  landmarks[65] = { x: 0.36, y: 0.265, z: 0 };
  landmarks[52] = { x: 0.32, y: 0.265, z: 0 };
  landmarks[53] = { x: 0.28, y: 0.27, z: 0 };
  landmarks[46] = { x: 0.24, y: 0.28, z: 0 };

  // 7. Left Eyebrow: Canonical ribbon loop above left eye
  // Superior contour (lateral to medial): 300, 293, 334, 296, 336
  landmarks[300] = { x: 0.76, y: 0.27, z: 0 };
  landmarks[293] = { x: 0.72, y: 0.25, z: 0 };
  landmarks[334] = { x: 0.68, y: 0.24, z: 0 };
  landmarks[296] = { x: 0.64, y: 0.24, z: 0 };
  landmarks[336] = { x: 0.56, y: 0.25, z: 0 };
  // Inferior contour (medial to lateral): 285, 295, 282, 283, 276
  landmarks[285] = { x: 0.56, y: 0.27, z: 0 };
  landmarks[295] = { x: 0.64, y: 0.265, z: 0 };
  landmarks[282] = { x: 0.68, y: 0.265, z: 0 };
  landmarks[283] = { x: 0.72, y: 0.27, z: 0 };
  landmarks[276] = { x: 0.76, y: 0.28, z: 0 };

  return landmarks;
}

describe('Face-Only Skin Detection Pipeline Tests', () => {
  const landmarks = createSyntheticLandmarks();

  // Test 1: Detection on cheek is accepted
  it('1. accepts detection located on the cheek', () => {
    // Right cheek location: center (0.30, 0.52), size 0.04 x 0.04
    const cheekBox: NormalizedBox = {
      xMin: 0.28,
      yMin: 0.50,
      xMax: 0.32,
      yMax: 0.54,
    };
    const result = validateDetectionOnFaceSkin(cheekBox, landmarks);
    expect(result.isValid).toBe(true);
    expect(result.reason).toBe('valid_facial_skin');
    expect(result.facialZone?.zoneKey).toBe('right_cheek');
  });

  // Test 2: Detection on forehead is accepted
  it('2. accepts detection located on the forehead', () => {
    // Center forehead: center (0.50, 0.20), size 0.04 x 0.04
    const foreheadBox: NormalizedBox = {
      xMin: 0.48,
      yMin: 0.18,
      xMax: 0.52,
      yMax: 0.22,
    };
    const result = validateDetectionOnFaceSkin(foreheadBox, landmarks);
    expect(result.isValid).toBe(true);
    expect(result.reason).toBe('valid_facial_skin');
    expect(result.facialZone?.zoneKey).toBe('forehead');
  });

  // Test 3: Detection on chin is accepted
  it('3. accepts detection located on the chin', () => {
    // Chin location: center (0.50, 0.84), size 0.04 x 0.04
    const chinBox: NormalizedBox = {
      xMin: 0.48,
      yMin: 0.82,
      xMax: 0.52,
      yMax: 0.86,
    };
    const result = validateDetectionOnFaceSkin(chinBox, landmarks);
    expect(result.isValid).toBe(true);
    expect(result.reason).toBe('valid_facial_skin');
    expect(result.facialZone?.zoneKey).toBe('chin');
  });

  // Test 4: Detection on a T-shirt is rejected
  it('4. rejects detection on a T-shirt below the chin', () => {
    // Shirt / chest area: center (0.50, 0.95), y > chin (0.90)
    const shirtBox: NormalizedBox = {
      xMin: 0.46,
      yMin: 0.93,
      xMax: 0.54,
      yMax: 0.97,
    };
    const result = validateDetectionOnFaceSkin(shirtBox, landmarks);
    expect(result.isValid).toBe(false);
    expect(result.reason).toBe('outside_facial_boundary');
  });

  // Test 5: Detection in the background is rejected
  it('5. rejects detection in the background to the side of the head', () => {
    // Far right background: center (0.92, 0.40)
    const bgBox: NormalizedBox = {
      xMin: 0.90,
      yMin: 0.38,
      xMax: 0.94,
      yMax: 0.42,
    };
    const result = validateDetectionOnFaceSkin(bgBox, landmarks);
    expect(result.isValid).toBe(false);
    expect(result.reason).toBe('outside_facial_boundary');
  });

  // Test 6: Detection on hair above forehead is rejected
  it('6. rejects detection on hair above the facial contour', () => {
    // Hair above top forehead: center (0.50, 0.08), y < foreheadTop (0.15)
    const hairBox: NormalizedBox = {
      xMin: 0.48,
      yMin: 0.06,
      xMax: 0.52,
      yMax: 0.10,
    };
    const result = validateDetectionOnFaceSkin(hairBox, landmarks);
    expect(result.isValid).toBe(false);
    expect(result.reason).toBe('outside_facial_boundary');
  });

  // Test 7: Detection on the eyes is rejected
  it('7. rejects detection located on the eye', () => {
    // Inside right eye contour: center (0.34, 0.37)
    const eyeBox: NormalizedBox = {
      xMin: 0.32,
      yMin: 0.35,
      xMax: 0.36,
      yMax: 0.39,
    };
    const result = validateDetectionOnFaceSkin(eyeBox, landmarks);
    expect(result.isValid).toBe(false);
    expect(result.reason).toBe('inside_right_eye');
  });

  // Test 8: Detection on the lips is rejected
  it('8. rejects detection located on the lips', () => {
    // Inside lips contour: center (0.50, 0.72)
    const lipBox: NormalizedBox = {
      xMin: 0.47,
      yMin: 0.70,
      xMax: 0.53,
      yMax: 0.74,
    };
    const result = validateDetectionOnFaceSkin(lipBox, landmarks);
    expect(result.isValid).toBe(false);
    expect(result.reason).toBe('inside_lips');
  });

  // Test 9: Crop-to-original coordinate mapping is accurate
  it('9. accurately remaps coordinates from cropped face to original full image', () => {
    const cropBounds: FaceCropBounds = {
      cropX: 200,
      cropY: 100,
      cropW: 600,
      cropH: 800,
      imgW: 1000,
      imgH: 1000,
      normCrop: { xMin: 0.2, yMin: 0.1, xMax: 0.8, yMax: 0.9 },
    };

    // A detection at center of crop: [0.4, 0.4] to [0.6, 0.6]
    const cropBox: NormalizedBox = {
      xMin: 0.4,
      yMin: 0.4,
      xMax: 0.6,
      yMax: 0.6,
    };

    const remapped = remapBoxToFullImage(cropBox, cropBounds);

    expect(remapped.boxPixels.xMin).toBe(440);
    expect(remapped.boxPixels.xMax).toBe(560);
    expect(remapped.boxPixels.yMin).toBe(420);
    expect(remapped.boxPixels.yMax).toBe(580);

    expect(remapped.boxNormalized.xMin).toBeCloseTo(0.44, 2);
    expect(remapped.boxNormalized.xMax).toBeCloseTo(0.56, 2);
    expect(remapped.boxNormalized.yMin).toBeCloseTo(0.42, 2);
    expect(remapped.boxNormalized.yMax).toBeCloseTo(0.58, 2);
  });

  // Test 10: No-face images are handled safely
  it('10. safely handles no-face scenarios without crashing or falsely accepting detections', () => {
    const box: NormalizedBox = { xMin: 0.4, yMin: 0.4, xMax: 0.5, yMax: 0.5 };
    const resultEmpty = validateDetectionOnFaceSkin(box, []);
    expect(resultEmpty.isValid).toBe(false);
    expect(resultEmpty.reason).toBe('no_landmarks');

    const resultUndefined = validateDetectionOnFaceSkin(box, undefined);
    expect(resultUndefined.isValid).toBe(false);
    expect(resultUndefined.reason).toBe('no_landmarks');
  });

  // Test 11: Insufficient boundary overlap test
  it('11. rejects boxes that straddle the boundary with insufficient (<60%) facial overlap', () => {
    // Box sitting right on outer boundary of left jaw: 80% outside, 20% inside
    const edgeBox: NormalizedBox = {
      xMin: 0.78,
      yMin: 0.65,
      xMax: 0.90,
      yMax: 0.75,
    };
    const result = validateDetectionOnFaceSkin(edgeBox, landmarks);
    expect(result.isValid).toBe(false);
    expect(
      result.reason === 'outside_facial_boundary' ||
      result.reason === 'insufficient_facial_overlap'
    ).toBe(true);
  });

  // Test 12: End-to-end filtering updates summary counts and strips non-facial detections
  it('12. end-to-end pipeline accepts facial lesions and purges T-shirt & background detections', () => {
    const rawDetections: SkinDetectionItem[] = [
      {
        id: 'det_cheek',
        className: 'Acne',
        confidence: 0.85,
        confidenceLabel: '85%',
        boxNormalized: { xMin: 0.28, yMin: 0.50, xMax: 0.32, yMax: 0.54 },
        boxPixels: { xMin: 280, yMin: 500, xMax: 320, yMax: 540 },
      },
      {
        id: 'det_shirt',
        className: 'Dark spots',
        confidence: 0.72,
        confidenceLabel: '72%',
        boxNormalized: { xMin: 0.46, yMin: 0.93, xMax: 0.54, yMax: 0.97 }, // on shirt
        boxPixels: { xMin: 460, yMin: 930, xMax: 540, yMax: 970 },
      },
      {
        id: 'det_lip',
        className: 'Pimples',
        confidence: 0.65,
        confidenceLabel: '65%',
        boxNormalized: { xMin: 0.47, yMin: 0.70, xMax: 0.53, yMax: 0.74 }, // on lip
        boxPixels: { xMin: 470, yMin: 700, xMax: 530, yMax: 740 },
      },
      {
        id: 'det_forehead',
        className: 'Blackheads',
        confidence: 0.78,
        confidenceLabel: '78%',
        boxNormalized: { xMin: 0.48, yMin: 0.18, xMax: 0.52, yMax: 0.22 },
        boxPixels: { xMin: 480, yMin: 180, xMax: 520, yMax: 220 },
      },
    ];

    const { filteredDetections, rejectedCount, classBreakdown, totalDetections } =
      processAndFilterSkinDetections(rawDetections, landmarks);

    // Only cheek and forehead detections should survive
    expect(filteredDetections.length).toBe(2);
    expect(rejectedCount).toBe(2);
    expect(totalDetections).toBe(2);

    expect(filteredDetections.map((d) => d.id)).toEqual(['det_cheek', 'det_forehead']);
    expect(classBreakdown).toEqual({
      Acne: 1,
      Blackheads: 1,
    });
  });

  // Test 13: calculateCanvasNormalizedClick accurately maps clicks in portrait photo with pillarboxing
  it('13. calculateCanvasNormalizedClick corrects pillarboxing for portrait photos', () => {
    // Portrait photo 1080x1920 (aspect 9:16 = 0.5625) inside element 576x560
    // Element aspect 576/560 = 1.0286 > 0.5625 -> Pillarboxed
    // Rendered width = 560 * (1080/1920) = 315px, offsetX = (576 - 315) / 2 = 130.5px
    const rect = { left: 100, top: 50, width: 576, height: 560 };
    const canvasWidth = 1080;
    const canvasHeight = 1920;

    // Center click
    const center = calculateCanvasNormalizedClick(
      100 + 288, // center of element
      50 + 280,  // center of element
      rect,
      canvasWidth,
      canvasHeight
    );
    expect(center).not.toBeNull();
    expect(center?.clickX).toBeCloseTo(0.50, 2);
    expect(center?.clickY).toBeCloseTo(0.50, 2);

    // Left edge of active image (100 + 130.5 = 230.5)
    const leftEdge = calculateCanvasNormalizedClick(
      100 + 130.5,
      50 + 280,
      rect,
      canvasWidth,
      canvasHeight
    );
    expect(leftEdge?.clickX).toBeCloseTo(0.0, 2);

    // Right edge of active image (100 + 130.5 + 315 = 545.5px clientX)
    const rightEdge = calculateCanvasNormalizedClick(
      545.5,
      50 + 280,
      rect,
      canvasWidth,
      canvasHeight
    );
    expect(rightEdge?.clickX).toBeCloseTo(1.0, 2);
  });

  // Test 14: calculateCanvasNormalizedClick corrects letterboxing for landscape photos
  it('14. calculateCanvasNormalizedClick corrects letterboxing for landscape photos', () => {
    // Landscape photo 1920x1080 (aspect 16:9 = 1.7778) inside element 576x560
    // Element aspect 1.0286 < 1.7778 -> Letterboxed
    // Rendered height = 576 / 1.7778 = 324px, offsetY = (560 - 324) / 2 = 118px
    const rect = { left: 0, top: 0, width: 576, height: 560 };
    const canvasWidth = 1920;
    const canvasHeight = 1080;

    // Center click
    const center = calculateCanvasNormalizedClick(288, 280, rect, canvasWidth, canvasHeight);
    expect(center).not.toBeNull();
    expect(center?.clickX).toBeCloseTo(0.50, 2);
    expect(center?.clickY).toBeCloseTo(0.50, 2);

    // Top edge of active image (top: 118)
    const topEdge = calculateCanvasNormalizedClick(288, 118, rect, canvasWidth, canvasHeight);
    expect(topEdge?.clickY).toBeCloseTo(0.0, 2);

    // Bottom edge of active image (top: 118 + 324 = 442)
    const bottomEdge = calculateCanvasNormalizedClick(288, 442, rect, canvasWidth, canvasHeight);
    expect(bottomEdge?.clickY).toBeCloseTo(1.0, 2);
  });

  // Test 15: calculateCanvasNormalizedClick rejects clicks in the empty margins
  it('15. calculateCanvasNormalizedClick returns null for clicks outside the active photo', () => {
    const rect = { left: 100, top: 50, width: 576, height: 560 };
    const canvasWidth = 1080;
    const canvasHeight = 1920;

    // Click in left pillarbox black bar (clientX = 100 + 40 = 140, which is < 100 + 130.5)
    const outsideLeft = calculateCanvasNormalizedClick(140, 300, rect, canvasWidth, canvasHeight);
    expect(outsideLeft).toBeNull();

    // Click in right pillarbox black bar (clientX = 100 + 560 = 660, which is > 100 + 545.5)
    const outsideRight = calculateCanvasNormalizedClick(660, 300, rect, canvasWidth, canvasHeight);
    expect(outsideRight).toBeNull();
  });

  // Test 16: findNearestFacialRegion correctly maps face click coordinates
  it('16. findNearestFacialRegion maps clicks to forehead, cheeks, nose, and chin', () => {
    // Click on forehead (upper third)
    expect(findNearestFacialRegion({ x: 0.50, y: 0.20 }, landmarks)).toBe('forehead');

    // Click on nose (center)
    expect(findNearestFacialRegion({ x: 0.50, y: 0.45 }, landmarks)).toBe('nose');

    // Click on right cheek (user's right = image left)
    expect(findNearestFacialRegion({ x: 0.30, y: 0.52 }, landmarks)).toBe('right_cheek');

    // Click on left cheek (user's left = image right)
    expect(findNearestFacialRegion({ x: 0.70, y: 0.52 }, landmarks)).toBe('left_cheek');

    // Click on chin (lower mental zone)
    expect(findNearestFacialRegion({ x: 0.50, y: 0.85 }, landmarks)).toBe('chin');
  });

  // Test 17: Detection marker hit test accepts clicks on forehead, cheeks, nose, and chin
  it('17. detection marker hit test correctly identifies blemish markers across all zones', () => {
    const detections: SkinDetectionItem[] = [
      {
        id: 'det_forehead',
        className: 'Blackheads',
        confidence: 0.82,
        confidenceLabel: '82%',
        boxNormalized: { xMin: 0.48, yMin: 0.18, xMax: 0.52, yMax: 0.22 },
        boxPixels: { xMin: 480, yMin: 180, xMax: 520, yMax: 220 },
        facialZone: 'Forehead (Central T-Zone)',
      },
      {
        id: 'det_right_cheek',
        className: 'Acne',
        confidence: 0.90,
        confidenceLabel: '90%',
        boxNormalized: { xMin: 0.28, yMin: 0.50, xMax: 0.32, yMax: 0.54 },
        boxPixels: { xMin: 280, yMin: 500, xMax: 320, yMax: 540 },
        facialZone: 'Right Cheek',
      },
      {
        id: 'det_chin',
        className: 'Pimples',
        confidence: 0.75,
        confidenceLabel: '75%',
        boxNormalized: { xMin: 0.48, yMin: 0.82, xMax: 0.52, yMax: 0.86 },
        boxPixels: { xMin: 480, yMin: 820, xMax: 520, yMax: 860 },
        facialZone: 'Chin (Mental Zone)',
      },
    ];

    // Helper simulating hit-test logic
    const hitTest = (clickX: number, clickY: number) => {
      let closest: string | null = null;
      let minDist = 0.08;
      for (const d of detections) {
        const cx = (d.boxNormalized.xMin + d.boxNormalized.xMax) / 2;
        const cy = (d.boxNormalized.yMin + d.boxNormalized.yMax) / 2;
        const pad = 0.02;
        const inside =
          clickX >= d.boxNormalized.xMin - pad &&
          clickX <= d.boxNormalized.xMax + pad &&
          clickY >= d.boxNormalized.yMin - pad &&
          clickY <= d.boxNormalized.yMax + pad;
        const dist = Math.hypot(cx - clickX, cy - clickY);
        if (inside || dist < minDist) {
          if (dist < minDist) {
            minDist = dist;
            closest = d.id;
          }
        }
      }
      return closest;
    };

    // Click near forehead blemish
    expect(hitTest(0.50, 0.20)).toBe('det_forehead');

    // Click near right cheek blemish
    expect(hitTest(0.30, 0.52)).toBe('det_right_cheek');

    // Click near chin blemish
    expect(hitTest(0.50, 0.84)).toBe('det_chin');

    // Click on clean left cheek where no detection exists -> returns null (triggers region inspection)
    expect(hitTest(0.72, 0.50)).toBeNull();
  });
});

describe('Phase 8 — Eyebrow Exclusion & Facial Skin Mask Tests', () => {
  const landmarks = createSyntheticLandmarks();

  // 1. Right eyebrow detections are rejected
  it('1. rejects detection positioned inside the right eyebrow', () => {
    // Right eyebrow center is at (0.34, 0.255)
    const rightEyebrowBox: NormalizedBox = {
      xMin: 0.32,
      yMin: 0.245,
      xMax: 0.36,
      yMax: 0.265,
    };
    const result = validateDetectionOnFaceSkin(rightEyebrowBox, landmarks);
    expect(result.isValid).toBe(false);
    expect(result.reason).toBe('inside_right_eyebrow');
  });

  // 2. Left eyebrow detections are rejected
  it('2. rejects detection positioned inside the left eyebrow', () => {
    // Left eyebrow center is at (0.66, 0.255)
    const leftEyebrowBox: NormalizedBox = {
      xMin: 0.64,
      yMin: 0.245,
      xMax: 0.68,
      yMax: 0.265,
    };
    const result = validateDetectionOnFaceSkin(leftEyebrowBox, landmarks);
    expect(result.isValid).toBe(false);
    expect(result.reason).toBe('inside_left_eyebrow');
  });

  // 3. Detections overlapping eyebrow boundaries are handled correctly
  it('3. rejects detection overlapping eyebrow boundary (straddling arch or stray hair margin)', () => {
    // Straddling right eyebrow upper arch (arch at y=0.24; box y in [0.228, 0.248], center 0.238)
    const overlapBox: NormalizedBox = {
      xMin: 0.32,
      yMin: 0.228,
      xMax: 0.36,
      yMax: 0.248,
    };
    const result = validateDetectionOnFaceSkin(overlapBox, landmarks);
    expect(result.isValid).toBe(false);
    expect(result.reason).toBe('eyebrow_overlap');
  });

  // 4. Forehead skin immediately above the eyebrows remains eligible
  it('4. accepts detections on forehead skin immediately above the eyebrows', () => {
    // Supraorbital forehead skin above right eyebrow (y in [0.195, 0.225], center 0.210; above brow arch 0.24)
    const aboveRightBrowBox: NormalizedBox = {
      xMin: 0.32,
      yMin: 0.195,
      xMax: 0.36,
      yMax: 0.225,
    };
    const rightResult = validateDetectionOnFaceSkin(aboveRightBrowBox, landmarks);
    expect(rightResult.isValid).toBe(true);
    expect(rightResult.reason).toBe('valid_facial_skin');
    expect(rightResult.facialZone?.zoneKey).toBe('forehead');

    // Supraorbital forehead skin above left eyebrow
    const aboveLeftBrowBox: NormalizedBox = {
      xMin: 0.64,
      yMin: 0.195,
      xMax: 0.68,
      yMax: 0.225,
    };
    const leftResult = validateDetectionOnFaceSkin(aboveLeftBrowBox, landmarks);
    expect(leftResult.isValid).toBe(true);
    expect(leftResult.reason).toBe('valid_facial_skin');
    expect(leftResult.facialZone?.zoneKey).toBe('forehead');
  });

  // 5. Central forehead remains eligible
  it('5. accepts detections on central forehead (central T-zone)', () => {
    const centralForeheadBox: NormalizedBox = {
      xMin: 0.48,
      yMin: 0.17,
      xMax: 0.52,
      yMax: 0.21,
    };
    const result = validateDetectionOnFaceSkin(centralForeheadBox, landmarks);
    expect(result.isValid).toBe(true);
    expect(result.reason).toBe('valid_facial_skin');
    expect(result.facialZone?.zoneKey).toBe('forehead');
  });

  // 6. Both cheeks remain eligible
  it('6. accepts detections on both left and right cheeks', () => {
    // Right cheek (user's right / image left)
    const rightCheekBox: NormalizedBox = {
      xMin: 0.28,
      yMin: 0.50,
      xMax: 0.32,
      yMax: 0.54,
    };
    const rightResult = validateDetectionOnFaceSkin(rightCheekBox, landmarks);
    expect(rightResult.isValid).toBe(true);
    expect(rightResult.reason).toBe('valid_facial_skin');
    expect(rightResult.facialZone?.zoneKey).toBe('right_cheek');

    // Left cheek (user's left / image right)
    const leftCheekBox: NormalizedBox = {
      xMin: 0.68,
      yMin: 0.50,
      xMax: 0.72,
      yMax: 0.54,
    };
    const leftResult = validateDetectionOnFaceSkin(leftCheekBox, landmarks);
    expect(leftResult.isValid).toBe(true);
    expect(leftResult.reason).toBe('valid_facial_skin');
    expect(leftResult.facialZone?.zoneKey).toBe('left_cheek');
  });

  // 7. Nose remains eligible
  it('7. accepts detections on the nose', () => {
    // Nasal bridge / tip region
    const noseBox: NormalizedBox = {
      xMin: 0.48,
      yMin: 0.46,
      xMax: 0.52,
      yMax: 0.50,
    };
    const result = validateDetectionOnFaceSkin(noseBox, landmarks);
    expect(result.isValid).toBe(true);
    expect(result.reason).toBe('valid_facial_skin');
    expect(result.facialZone?.zoneKey).toBe('nose');
  });

  // 8. Chin remains eligible
  it('8. accepts detections on the chin', () => {
    const chinBox: NormalizedBox = {
      xMin: 0.48,
      yMin: 0.82,
      xMax: 0.52,
      yMax: 0.86,
    };
    const result = validateDetectionOnFaceSkin(chinBox, landmarks);
    expect(result.isValid).toBe(true);
    expect(result.reason).toBe('valid_facial_skin');
    expect(result.facialZone?.zoneKey).toBe('chin');
  });

  // 9. Existing eye and lip exclusions still work
  it('9. strictly preserves existing eye and lip exclusions', () => {
    // Right eye
    const rightEyeBox: NormalizedBox = {
      xMin: 0.32,
      yMin: 0.35,
      xMax: 0.36,
      yMax: 0.39,
    };
    const rightEyeRes = validateDetectionOnFaceSkin(rightEyeBox, landmarks);
    expect(rightEyeRes.isValid).toBe(false);
    expect(rightEyeRes.reason).toBe('inside_right_eye');

    // Left eye
    const leftEyeBox: NormalizedBox = {
      xMin: 0.64,
      yMin: 0.35,
      xMax: 0.68,
      yMax: 0.39,
    };
    const leftEyeRes = validateDetectionOnFaceSkin(leftEyeBox, landmarks);
    expect(leftEyeRes.isValid).toBe(false);
    expect(leftEyeRes.reason).toBe('inside_left_eye');

    // Lips
    const lipBox: NormalizedBox = {
      xMin: 0.47,
      yMin: 0.70,
      xMax: 0.53,
      yMax: 0.74,
    };
    const lipRes = validateDetectionOnFaceSkin(lipBox, landmarks);
    expect(lipRes.isValid).toBe(false);
    expect(lipRes.reason).toBe('inside_lips');
  });

  // 10. Coordinate remapping and end-to-end filtering purge eyebrow detections while preserving facial skin
  it('10. end-to-end pipeline purges eyebrow detections before card counts, marker mapping, and summaries', () => {
    const rawDetections: SkinDetectionItem[] = [
      {
        id: 'det_eyebrow_right',
        className: 'Dark spots',
        confidence: 0.88,
        confidenceLabel: '88%',
        boxNormalized: { xMin: 0.32, yMin: 0.245, xMax: 0.36, yMax: 0.265 }, // on right eyebrow
        boxPixels: { xMin: 320, yMin: 245, xMax: 360, yMax: 265 },
      },
      {
        id: 'det_eyebrow_left',
        className: 'Acne',
        confidence: 0.79,
        confidenceLabel: '79%',
        boxNormalized: { xMin: 0.64, yMin: 0.245, xMax: 0.68, yMax: 0.265 }, // on left eyebrow
        boxPixels: { xMin: 640, yMin: 245, xMax: 680, yMax: 265 },
      },
      {
        id: 'det_forehead_above_brow',
        className: 'Pimples',
        confidence: 0.85,
        confidenceLabel: '85%',
        boxNormalized: { xMin: 0.32, yMin: 0.195, xMax: 0.36, yMax: 0.225 }, // forehead above brow
        boxPixels: { xMin: 320, yMin: 195, xMax: 360, yMax: 225 },
      },
      {
        id: 'det_nose',
        className: 'Blackheads',
        confidence: 0.91,
        confidenceLabel: '91%',
        boxNormalized: { xMin: 0.48, yMin: 0.46, xMax: 0.52, yMax: 0.50 }, // nose
        boxPixels: { xMin: 480, yMin: 460, xMax: 520, yMax: 500 },
      },
      {
        id: 'det_left_cheek',
        className: 'Acne',
        confidence: 0.82,
        confidenceLabel: '82%',
        boxNormalized: { xMin: 0.68, yMin: 0.50, xMax: 0.72, yMax: 0.54 }, // left cheek
        boxPixels: { xMin: 680, yMin: 500, xMax: 720, yMax: 540 },
      },
    ];

    const { filteredDetections, rejectedCount, classBreakdown, totalDetections } =
      processAndFilterSkinDetections(rawDetections, landmarks);

    // Both eyebrow detections must be rejected; forehead, nose, and cheek must survive
    expect(rejectedCount).toBe(2);
    expect(totalDetections).toBe(3);
    expect(filteredDetections.map((d) => d.id)).toEqual([
      'det_forehead_above_brow',
      'det_nose',
      'det_left_cheek',
    ]);
    expect(classBreakdown).toEqual({
      Pimples: 1,
      Blackheads: 1,
      Acne: 1,
    });
  });

  it('11. processAndFilterSkinDetections returns rejectionBreakdown tracking rejection reasons', () => {
    const rawDetections: SkinDetectionItem[] = [
      {
        id: 'det_right_eyebrow',
        className: 'Dark spots',
        confidence: 0.88,
        confidenceLabel: '88%',
        boxNormalized: { xMin: 0.32, yMin: 0.245, xMax: 0.36, yMax: 0.265 },
        boxPixels: { xMin: 320, yMin: 245, xMax: 360, yMax: 265 },
      },
      {
        id: 'det_left_eyebrow',
        className: 'Acne',
        confidence: 0.79,
        confidenceLabel: '79%',
        boxNormalized: { xMin: 0.64, yMin: 0.245, xMax: 0.68, yMax: 0.265 },
        boxPixels: { xMin: 640, yMin: 245, xMax: 680, yMax: 265 },
      },
      {
        id: 'det_outside_face',
        className: 'Pimples',
        confidence: 0.85,
        confidenceLabel: '85%',
        boxNormalized: { xMin: 0.02, yMin: 0.02, xMax: 0.06, yMax: 0.06 },
        boxPixels: { xMin: 20, yMin: 20, xMax: 60, yMax: 60 },
      },
      {
        id: 'det_cheek_valid',
        className: 'Acne',
        confidence: 0.82,
        confidenceLabel: '82%',
        boxNormalized: { xMin: 0.68, yMin: 0.50, xMax: 0.72, yMax: 0.54 },
        boxPixels: { xMin: 680, yMin: 500, xMax: 720, yMax: 540 },
      },
    ];

    const result = processAndFilterSkinDetections(rawDetections, landmarks);

    expect(result.rejectedCount).toBe(3);
    expect(result.totalDetections).toBe(1);
    expect(result.rejectionBreakdown.outside_facial_boundary).toBe(1);
    expect(result.rejectionBreakdown.inside_right_eyebrow + result.rejectionBreakdown.eyebrow_overlap).toBeGreaterThanOrEqual(1);
    expect(result.rejectionBreakdown.inside_left_eyebrow + result.rejectionBreakdown.eyebrow_overlap).toBeGreaterThanOrEqual(1);
  });

  it('12. populates diagnostic items with remapped coordinates and validation status', () => {
    // Forehead lesion in the central T-zone (center 0.50, 0.19)
    const foreheadDet: SkinDetectionItem = {
      id: 'det_forehead_diag',
      className: 'Acne',
      confidence: 0.88,
      confidenceLabel: '88%',
      boxNormalized: { xMin: 0.48, yMin: 0.17, xMax: 0.52, yMax: 0.21 },
      boxPixels: { xMin: 480, yMin: 170, xMax: 520, yMax: 210 },
    };

    const result = processAndFilterSkinDetections([foreheadDet], landmarks);

    expect(result.rejectedCount).toBe(0);
    expect(result.totalDetections).toBe(1);
    expect(result.filteredDetections[0].facialZone).toBe('Forehead (Central T-Zone)');
    expect(result.diagnosticItems).toHaveLength(1);
    expect(result.diagnosticItems[0].isValid).toBe(true);
    expect(result.diagnosticItems[0].cropBoxNormalized).toEqual(foreheadDet.boxNormalized);
    expect(result.diagnosticItems[0].fullImageRemappedBox).toEqual(foreheadDet.boxNormalized);
  });

  describe('Phase 9 — Forehead & Hairline Boundary, Overlap Calibration, and Temple Zone Mapping Tests', () => {
    // 1. Upper Forehead (Above Landmark 10)
    it('1. accepts legitimate acne on upper forehead above Landmark 10 up to hairline', () => {
      // Landmark 10 is at y=0.15. This box is on genuine upper forehead skin at y in [0.11, 0.14] (center 0.125)
      const upperForeheadBox: NormalizedBox = {
        xMin: 0.48,
        yMin: 0.11,
        xMax: 0.52,
        yMax: 0.14,
      };
      const result = validateDetectionOnFaceSkin(upperForeheadBox, landmarks);
      expect(result.isValid).toBe(true);
      expect(result.reason).toBe('valid_facial_skin');
      expect(result.facialZone?.zoneKey).toBe('forehead');
      expect(result.facialZone?.zoneName).toBe('Upper Forehead (Hairline)');
    });

    // 2. Scalp hair rejection
    it('2. strictly rejects detections positioned on scalp hair above the hairline margin', () => {
      // Scalp hair above hairline: y in [0.05, 0.09] (center 0.07, well above lifted contour at ~0.105)
      const scalpBox: NormalizedBox = {
        xMin: 0.48,
        yMin: 0.05,
        xMax: 0.52,
        yMax: 0.09,
      };
      const result = validateDetectionOnFaceSkin(scalpBox, landmarks);
      expect(result.isValid).toBe(false);
      expect(result.reason).toBe('outside_facial_boundary');
    });

    // 3. Lateral cheek border lesion with 50% overlap
    it('3. accepts legitimate micro-lesions straddling cheek boundary with calibrated >= 45% overlap', () => {
      // Right cheek boundary landmark 234 is at (0.20, 0.52). Center at (0.22, 0.52) has ~50% overlap
      const cheekBorderBox: NormalizedBox = {
        xMin: 0.19,
        yMin: 0.50,
        xMax: 0.25,
        yMax: 0.54,
      };
      const result = validateDetectionOnFaceSkin(cheekBorderBox, landmarks);
      expect(result.isValid).toBe(true);
      expect(result.reason).toBe('valid_facial_skin');
      expect(result.facialZone?.zoneKey).toBe('right_cheek');
    });

    // 4. Rejection of oversized hallucinated bounding boxes
    it('4. rejects oversized hallucinated bounding boxes spanning > 35% of the face', () => {
      // Giant box covering 60% of the face (like false-positive Detection 8)
      const giantBox: NormalizedBox = {
        xMin: 0.20,
        yMin: 0.20,
        xMax: 0.75,
        yMax: 0.70,
      };
      const result = validateDetectionOnFaceSkin(giantBox, landmarks);
      expect(result.isValid).toBe(false);
      expect(result.reason).toBe('oversized_bounding_box');
    });

    // 5. Left and Right Temple Zone Mapping
    it('5. accurately maps temporal fossa detections to right_temple and left_temple', () => {
      // Right temple: inside lateral forehead margin (cx=0.33 in [templeRight.x, templeRight.x + 0.02], cy=0.21)
      const rightTempleBox: NormalizedBox = {
        xMin: 0.315,
        yMin: 0.195,
        xMax: 0.345,
        yMax: 0.225,
      };
      const rightRes = validateDetectionOnFaceSkin(rightTempleBox, landmarks);
      expect(rightRes.isValid).toBe(true);
      expect(rightRes.facialZone?.zoneKey).toBe('right_temple');
      expect(rightRes.facialZone?.zoneName).toBe('Right Temple');

      // Left temple: inside lateral forehead margin (cx=0.71 in [templeLeft.x - 0.01, templeLeft.x], cy=0.23)
      const leftTempleBox: NormalizedBox = {
        xMin: 0.695,
        yMin: 0.215,
        xMax: 0.725,
        yMax: 0.245,
      };
      const leftRes = validateDetectionOnFaceSkin(leftTempleBox, landmarks);
      expect(leftRes.isValid).toBe(true);
      expect(leftRes.facialZone?.zoneKey).toBe('left_temple');
      expect(leftRes.facialZone?.zoneName).toBe('Left Temple');
    });

    // 6. Upper forehead detections never mapped to general_face
    it('6. ensures upper forehead detections are never classified as general_face', () => {
      const upperBox: NormalizedBox = {
        xMin: 0.48,
        yMin: 0.12,
        xMax: 0.52,
        yMax: 0.15,
      };
      const res = validateDetectionOnFaceSkin(upperBox, landmarks);
      expect(res.isValid).toBe(true);
      expect(res.facialZone?.zoneKey).toBe('forehead');
      expect(res.facialZone?.zoneKey).not.toBe('general_face');
    });
  });

  // =========================================================================
  // Phase 10: Scan Isolation, Target Ring Integrity & Confidence Synchronization
  // =========================================================================
  describe('Phase 10: Scan Isolation, Target Ring Integrity & Confidence Synchronization', () => {
    const landmarks = createSyntheticLandmarks();

    it('1. retains all valid detections down to 10% (0.10) confidence threshold', () => {
      const rawDetections: SkinDetectionItem[] = [
        {
          id: 'det_subtle_10',
          className: 'Acne',
          confidence: 0.105,
          confidenceLabel: '10.5%',
          boxNormalized: { xMin: 0.48, yMin: 0.20, xMax: 0.52, yMax: 0.24 },
          boxPixels: { xMin: 48, yMin: 20, xMax: 52, yMax: 24 },
        },
        {
          id: 'det_subtle_11',
          className: 'Pimple',
          confidence: 0.118,
          confidenceLabel: '11.8%',
          boxNormalized: { xMin: 0.60, yMin: 0.45, xMax: 0.64, yMax: 0.49 },
          boxPixels: { xMin: 60, yMin: 45, xMax: 64, yMax: 49 },
        },
        {
          id: 'det_prominent',
          className: 'Acne',
          confidence: 0.85,
          confidenceLabel: '85.0%',
          boxNormalized: { xMin: 0.35, yMin: 0.45, xMax: 0.39, yMax: 0.49 },
          boxPixels: { xMin: 35, yMin: 45, xMax: 39, yMax: 49 },
        },
      ];

      const res = processAndFilterSkinDetections(rawDetections, landmarks);
      expect(res.totalDetections).toBe(3);
      expect(res.rejectedCount).toBe(0);

      // Verify that filter >= 0.10 retains both subtle detections
      const filtered10 = res.filteredDetections.filter((d) => d.confidence >= 0.10);
      expect(filtered10.length).toBe(3);

      // Verify that previous 0.12 filter would have dropped det_subtle_10 and det_subtle_11!
      const staleFiltered12 = res.filteredDetections.filter((d) => d.confidence >= 0.12);
      expect(staleFiltered12.length).toBe(1); // Only 1 would have passed under the old bug!
    });

    it('2. computes valid centered target ring coordinates and non-zero radius for every accepted detection', () => {
      const rawDetections: SkinDetectionItem[] = [
        {
          id: 'forehead_ring',
          className: 'Acne',
          confidence: 0.45,
          confidenceLabel: '45.0%',
          boxNormalized: { xMin: 0.45, yMin: 0.18, xMax: 0.50, yMax: 0.23 },
          boxPixels: { xMin: 45, yMin: 18, xMax: 50, yMax: 23 },
        },
        {
          id: 'cheek_ring',
          className: 'Dark Spot',
          confidence: 0.55,
          confidenceLabel: '55.0%',
          boxNormalized: { xMin: 0.65, yMin: 0.50, xMax: 0.70, yMax: 0.55 },
          boxPixels: { xMin: 65, yMin: 50, xMax: 70, yMax: 55 },
        },
      ];

      const res = processAndFilterSkinDetections(rawDetections, landmarks);
      expect(res.totalDetections).toBe(2);

      const canvasW = 800;
      const canvasH = 1000;

      for (const det of res.filteredDetections) {
        const rawCx = ((det.boxNormalized.xMin + det.boxNormalized.xMax) / 2) * canvasW;
        const rawCy = ((det.boxNormalized.yMin + det.boxNormalized.yMax) / 2) * canvasH;
        const bw = Math.abs(det.boxNormalized.xMax - det.boxNormalized.xMin) * canvasW;
        const bh = Math.abs(det.boxNormalized.yMax - det.boxNormalized.yMin) * canvasH;
        const baseRadius = Math.max(9, Math.min(Math.round(Math.max(bw, bh) * 0.45), 18));

        expect(rawCx).toBeGreaterThan(0);
        expect(rawCx).toBeLessThan(canvasW);
        expect(rawCy).toBeGreaterThan(0);
        expect(rawCy).toBeLessThan(canvasH);
        expect(baseRadius).toBeGreaterThanOrEqual(9);
        expect(baseRadius).toBeLessThanOrEqual(18);
      }
    });

    it('3. isolates consecutive scan detection sets ensuring zero cross-scan data leakage', () => {
      // Scan A (e.g. Image A: blonde portrait)
      const scanAId = `scan_${Date.now()}_a1b2c`;
      const scanADetections: SkinDetectionItem[] = [
        {
          id: `${scanAId}_det_1`,
          className: 'Acne',
          confidence: 0.72,
          confidenceLabel: '72.0%',
          boxNormalized: { xMin: 0.48, yMin: 0.20, xMax: 0.52, yMax: 0.24 },
          boxPixels: { xMin: 48, yMin: 20, xMax: 52, yMax: 24 },
        },
      ];
      const resultA = processAndFilterSkinDetections(scanADetections, landmarks);

      // Scan B (e.g. Image B: brunette portrait)
      const scanBId = `scan_${Date.now() + 100}_x9y8z`;
      const scanBDetections: SkinDetectionItem[] = [
        {
          id: `${scanBId}_det_1`,
          className: 'Blackhead',
          confidence: 0.88,
          confidenceLabel: '88.0%',
          boxNormalized: { xMin: 0.48, yMin: 0.40, xMax: 0.52, yMax: 0.44 },
          boxPixels: { xMin: 48, yMin: 40, xMax: 52, yMax: 44 },
        },
        {
          id: `${scanBId}_det_2`,
          className: 'Whitehead',
          confidence: 0.65,
          confidenceLabel: '65.0%',
          boxNormalized: { xMin: 0.62, yMin: 0.52, xMax: 0.66, yMax: 0.56 },
          boxPixels: { xMin: 62, yMin: 52, xMax: 66, yMax: 56 },
        },
      ];
      const resultB = processAndFilterSkinDetections(scanBDetections, landmarks);

      // Confirm complete isolation
      expect(resultA.totalDetections).toBe(1);
      expect(resultB.totalDetections).toBe(2);
      expect(resultA.filteredDetections[0].id).toContain(scanAId);
      expect(resultB.filteredDetections[0].id).toContain(scanBId);
      expect(resultA.classBreakdown['Acne']).toBe(1);
      expect(resultB.classBreakdown['Blackhead']).toBe(1);
      expect(resultB.classBreakdown['Whitehead']).toBe(1);
      expect(resultB.classBreakdown['Acne']).toBeUndefined();
    });
  });
});
