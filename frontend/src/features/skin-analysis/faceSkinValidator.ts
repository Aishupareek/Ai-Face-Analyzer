import { LandmarkPoint, SkinDetectionItem, FacialRegionKey } from '../../types/analysis';
import {
  OVAL_CONTOUR_INDICES,
  LIPS_OUTER_INDICES,
  LEFT_EYE_INDICES,
  RIGHT_EYE_INDICES,
  RIGHT_EYEBROW_INDICES,
  LEFT_EYEBROW_INDICES,
  FACIAL_REGIONS,
} from '../face-analysis/landmarks';
import { mapDetectionToFacialZone, FacialZoneResult } from './facialZoneMapper';

export interface NormalizedBox {
  xMin: number;
  yMin: number;
  xMax: number;
  yMax: number;
}

export interface PixelBox {
  xMin: number;
  yMin: number;
  xMax: number;
  yMax: number;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface FaceCropBounds {
  cropX: number;
  cropY: number;
  cropW: number;
  cropH: number;
  imgW: number;
  imgH: number;
  normCrop: NormalizedBox;
}

export interface SkinValidationResult {
  isValid: boolean;
  reason:
    | 'valid_facial_skin'
    | 'outside_facial_boundary'
    | 'insufficient_facial_overlap'
    | 'oversized_bounding_box'
    | 'inside_left_eye'
    | 'inside_right_eye'
    | 'inside_lips'
    | 'inside_left_eyebrow'
    | 'inside_right_eyebrow'
    | 'eyebrow_overlap'
    | 'no_landmarks';
  facialZone?: FacialZoneResult;
  overlapRatio?: number;
}

/**
 * Standard ray-casting point-in-polygon algorithm (Jordan Curve Theorem).
 * Coordinates are normalized [0, 1].
 */
export function isPointInPolygon(point: Point2D, polygon: Point2D[]): boolean {
  if (!polygon || polygon.length < 3) return false;

  let inside = false;
  const n = polygon.length;

  for (let i = 0, j = n - 1; i < n; j = i++) {
    const xi = polygon[i].x;
    const yi = polygon[i].y;
    const xj = polygon[j].x;
    const yj = polygon[j].y;

    const intersect =
      yi > point.y !== yj > point.y &&
      point.x < ((xj - xi) * (point.y - yi)) / (yj - yi + 1e-12) + xi;

    if (intersect) {
      inside = !inside;
    }
  }

  return inside;
}

/**
 * Extracts a polygon of 2D points from MediaPipe landmarks given index order.
 */
export function extractPolygonFromLandmarks(
  landmarks: LandmarkPoint[],
  indices: number[]
): Point2D[] {
  const points: Point2D[] = [];
  for (const idx of indices) {
    const pt = landmarks[idx];
    if (pt) {
      points.push({ x: pt.x, y: pt.y });
    }
  }
  return points;
}

/**
 * Extracts facial skin boundary polygon with anatomical forehead margin to include upper forehead skin
 * up to hairline while strictly respecting lateral face edges, temples, cheeks, and jawline.
 */
export function extractFacialSkinContour(landmarks: LandmarkPoint[]): Point2D[] {
  const basePolygon = extractPolygonFromLandmarks(landmarks, OVAL_CONTOUR_INDICES);
  if (!landmarks || landmarks.length < 200 || basePolygon.length === 0) {
    return basePolygon;
  }

  // Estimate vertical face scale from forehead top (10) to chin (152)
  const topPt = landmarks[10];
  const chinPt = landmarks[152];
  if (!topPt || !chinPt) return basePolygon;

  const faceH = Math.max(0.1, Math.abs(chinPt.y - topPt.y));
  // Hairline extension margin (~6% of face height):
  // Captures genuine upper forehead skin up to hairline while strictly rejecting scalp hair
  const foreheadHeadroom = faceH * 0.06;

  const foreheadIndexSet = new Set([10, 109, 67, 338, 297]);

  return OVAL_CONTOUR_INDICES.map((idx) => {
    const pt = landmarks[idx];
    if (!pt) return { x: 0.5, y: 0.5 };
    if (foreheadIndexSet.has(idx)) {
      let liftFactor = 1.0;
      if (idx === 10) liftFactor = 1.0;
      else if (idx === 109 || idx === 338) liftFactor = 0.85;
      else if (idx === 67 || idx === 297) liftFactor = 0.60;

      return {
        x: pt.x,
        y: Math.max(0.0, pt.y - foreheadHeadroom * liftFactor),
      };
    }
    return { x: pt.x, y: pt.y };
  });
}

/**
 * Calculates numerical area overlap fraction of a bounding box with a polygon
 * using regular grid sampling (e.g. 5x5 = 25 points).
 * Returns ratio between 0.0 and 1.0.
 */
export function computeBoxPolygonOverlapRatio(
  box: NormalizedBox,
  polygon: Point2D[],
  gridSize: number = 5
): number {
  if (!polygon || polygon.length < 3) return 0.0;
  if (gridSize < 2) gridSize = 5;

  let insideCount = 0;
  const totalPoints = gridSize * gridSize;

  const dx = (box.xMax - box.xMin) / (gridSize - 1);
  const dy = (box.yMax - box.yMin) / (gridSize - 1);

  for (let i = 0; i < gridSize; i++) {
    for (let j = 0; j < gridSize; j++) {
      const px = box.xMin + i * dx;
      const py = box.yMin + j * dy;
      if (isPointInPolygon({ x: px, y: py }, polygon)) {
        insideCount++;
      }
    }
  }

  return insideCount / totalPoints;
}

/**
 * Expands a 2D polygon outward by a conservative margin distance (in normalized units).
 * Uses outward displacement from polygon centroid for robust boundary inflation.
 */
export function expandPolygon(polygon: Point2D[], margin: number = 0.006): Point2D[] {
  if (!polygon || polygon.length < 3 || margin <= 0) return polygon;

  let sumX = 0;
  let sumY = 0;
  for (const pt of polygon) {
    sumX += pt.x;
    sumY += pt.y;
  }
  const cx = sumX / polygon.length;
  const cy = sumY / polygon.length;

  return polygon.map((pt) => {
    const dx = pt.x - cx;
    const dy = pt.y - cy;
    const dist = Math.hypot(dx, dy);
    if (dist < 1e-6) return { ...pt };
    return {
      x: pt.x + (dx / dist) * margin,
      y: pt.y + (dy / dist) * margin,
    };
  });
}

/**
 * Computes tight facial crop boundaries from 478 MediaPipe landmarks
 * with anatomical padding to preserve forehead, temples, cheeks, and chin.
 */
export function computeFaceCropBounds(
  landmarks: LandmarkPoint[],
  imgW: number,
  imgH: number
): FaceCropBounds {
  let minX = 1.0;
  let maxX = 0.0;
  let minY = 1.0;
  let maxY = 0.0;

  for (const pt of landmarks) {
    if (pt.x < minX) minX = pt.x;
    if (pt.x > maxX) maxX = pt.x;
    if (pt.y < minY) minY = pt.y;
    if (pt.y > maxY) maxY = pt.y;
  }

  // Pixel bounding box
  const boxW = Math.max(1, (maxX - minX) * imgW);
  const boxH = Math.max(1, (maxY - minY) * imgH);

  // Anatomical padding:
  // Top: +18% to preserve upper forehead down from hairline
  // Bottom: +8% to capture chin contour without including neck/collar
  // Sides: +12% to capture temples and full lateral cheek contours
  const padX = boxW * 0.12;
  const padYTop = boxH * 0.18;
  const padYBottom = boxH * 0.08;

  const cropX = Math.max(0, Math.floor(minX * imgW - padX));
  const cropY = Math.max(0, Math.floor(minY * imgH - padYTop));
  const cropW = Math.min(imgW - cropX, Math.ceil(boxW + padX * 2));
  const cropH = Math.min(imgH - cropY, Math.ceil(boxH + padYTop + padYBottom));

  const normCrop: NormalizedBox = {
    xMin: cropX / imgW,
    yMin: cropY / imgH,
    xMax: (cropX + cropW) / imgW,
    yMax: (cropY + cropH) / imgH,
  };

  return {
    cropX,
    cropY,
    cropW,
    cropH,
    imgW,
    imgH,
    normCrop,
  };
}

/**
 * Crops the face from an HTMLImageElement onto a high-resolution canvas and returns a JPEG Blob.
 */
export async function cropFaceForSkinDetection(
  img: HTMLImageElement,
  landmarks: LandmarkPoint[]
): Promise<{ blob: Blob; cropBounds: FaceCropBounds }> {
  const imgW = img.naturalWidth || img.width;
  const imgH = img.naturalHeight || img.height;

  const cropBounds = computeFaceCropBounds(landmarks, imgW, imgH);
  const { cropX, cropY, cropW, cropH } = cropBounds;

  const canvas = document.createElement('canvas');
  // Use high resolution for fine lesion resolution (clamp between 640 and 1280)
  const targetDim = Math.max(640, Math.min(Math.max(cropW, cropH), 1280));
  const aspect = cropW / cropH;

  if (aspect >= 1.0) {
    canvas.width = targetDim;
    canvas.height = Math.round(targetDim / aspect);
  } else {
    canvas.height = targetDim;
    canvas.width = Math.round(targetDim * aspect);
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable for face cropping');
  }

  ctx.drawImage(img, cropX, cropY, cropW, cropH, 0, 0, canvas.width, canvas.height);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve({ blob, cropBounds });
      } else {
        reject(new Error('Failed to generate high-resolution face crop blob'));
      }
    }, 'image/jpeg', 0.95);
  });
}

/**
 * Maps bounding box coordinates predicted on the cropped face back to
 * normalized and pixel coordinates of the original uncropped image.
 */
export function remapBoxToFullImage(
  croppedBox: NormalizedBox,
  cropBounds: FaceCropBounds
): { boxNormalized: NormalizedBox; boxPixels: PixelBox } {
  const { cropX, cropY, cropW, cropH, imgW, imgH } = cropBounds;

  // Pixel space on full image
  const pxMinX = Math.round(cropX + croppedBox.xMin * cropW);
  const pxMinY = Math.round(cropY + croppedBox.yMin * cropH);
  const pxMaxX = Math.round(cropX + croppedBox.xMax * cropW);
  const pxMaxY = Math.round(cropY + croppedBox.yMax * cropH);

  const clampedPxMinX = Math.max(0, Math.min(imgW, pxMinX));
  const clampedPxMinY = Math.max(0, Math.min(imgH, pxMinY));
  const clampedPxMaxX = Math.max(clampedPxMinX + 1, Math.min(imgW, pxMaxX));
  const clampedPxMaxY = Math.max(clampedPxMinY + 1, Math.min(imgH, pxMaxY));

  const boxNormalized: NormalizedBox = {
    xMin: Number((clampedPxMinX / imgW).toFixed(4)),
    yMin: Number((clampedPxMinY / imgH).toFixed(4)),
    xMax: Number((clampedPxMaxX / imgW).toFixed(4)),
    yMax: Number((clampedPxMaxY / imgH).toFixed(4)),
  };

  const boxPixels: PixelBox = {
    xMin: clampedPxMinX,
    yMin: clampedPxMinY,
    xMax: clampedPxMaxX,
    yMax: clampedPxMaxY,
  };

  return { boxNormalized, boxPixels };
}

/**
 * Validates whether a detection lies strictly within permitted facial skin.
 * Rejects detections:
 * - Outside the facial contour polygon (clothes, background, neck, hair)
 * - With insufficient bounding box overlap (< 60% inside facial contour)
 * - Inside the left eye, right eye, or lips/mouth
 */
export function validateDetectionOnFaceSkin(
  box: NormalizedBox,
  landmarks?: LandmarkPoint[]
): SkinValidationResult {
  if (!landmarks || landmarks.length < 200) {
    return { isValid: false, reason: 'no_landmarks' };
  }

  const cx = (box.xMin + box.xMax) / 2;
  const cy = (box.yMin + box.yMax) / 2;
  const centerPoint: Point2D = { x: cx, y: cy };

  // Check 0: Physical lesion plausibility check.
  // An individual acne lesion, comedo, or scar never exceeds 35% of normalized facial span.
  // Filters out hallucinated whole-face boxes caused by noisy training data.
  const boxW = Math.abs(box.xMax - box.xMin);
  const boxH = Math.abs(box.yMax - box.yMin);
  if (boxW > 0.35 || boxH > 0.35) {
    return { isValid: false, reason: 'oversized_bounding_box', overlapRatio: 0 };
  }

  // 1. Face Skin Boundary Polygon (Includes calibrated upper forehead & hairline margin)
  const facialSkinContour = extractFacialSkinContour(landmarks);

  // Check 1A: Center must be strictly inside the facial skin boundary polygon
  if (!isPointInPolygon(centerPoint, facialSkinContour)) {
    return { isValid: false, reason: 'outside_facial_boundary' };
  }

  // Check 1B: Sufficient area overlap (at least 45% of the box must lie inside the facial contour)
  // Accommodates legitimate micro-lesions along the cheekbones, jawline, and hairline curves
  const overlapRatio = computeBoxPolygonOverlapRatio(box, facialSkinContour, 5);
  if (overlapRatio < 0.45) {
    return {
      isValid: false,
      reason: 'insufficient_facial_overlap',
      overlapRatio,
    };
  }

  // 2. Non-Skin Feature Polygons: Eyebrows, Eyes, and Lips
  const rightEyebrow = extractPolygonFromLandmarks(landmarks, RIGHT_EYEBROW_INDICES);
  const leftEyebrow = extractPolygonFromLandmarks(landmarks, LEFT_EYEBROW_INDICES);

  // 2A. Core Eyebrow Exclusion (center inside eyebrow hair polygon)
  if (isPointInPolygon(centerPoint, rightEyebrow)) {
    return { isValid: false, reason: 'inside_right_eyebrow' };
  }
  if (isPointInPolygon(centerPoint, leftEyebrow)) {
    return { isValid: false, reason: 'inside_left_eyebrow' };
  }

  // 2B. Conservative Eyebrow Boundary Margin (for stray eyebrow hairs)
  // Margin of 0.006 (~3-5px) accounts for stray eyebrow hairs without impinging on forehead skin
  const rightEyebrowMargin = expandPolygon(rightEyebrow, 0.006);
  const leftEyebrowMargin = expandPolygon(leftEyebrow, 0.006);

  if (isPointInPolygon(centerPoint, rightEyebrowMargin)) {
    return { isValid: false, reason: 'eyebrow_overlap' };
  }
  if (isPointInPolygon(centerPoint, leftEyebrowMargin)) {
    return { isValid: false, reason: 'eyebrow_overlap' };
  }

  // 2C. Partial Overlap: reject detections overlapping eyebrow hair by > 20%
  const rightEyebrowOverlap = computeBoxPolygonOverlapRatio(box, rightEyebrow, 5);
  if (rightEyebrowOverlap > 0.20) {
    return { isValid: false, reason: 'eyebrow_overlap', overlapRatio: rightEyebrowOverlap };
  }

  const leftEyebrowOverlap = computeBoxPolygonOverlapRatio(box, leftEyebrow, 5);
  if (leftEyebrowOverlap > 0.20) {
    return { isValid: false, reason: 'eyebrow_overlap', overlapRatio: leftEyebrowOverlap };
  }

  // 2D. Eyes and Lips
  const leftEye = extractPolygonFromLandmarks(landmarks, LEFT_EYE_INDICES);
  if (isPointInPolygon(centerPoint, leftEye)) {
    return { isValid: false, reason: 'inside_left_eye' };
  }

  const rightEye = extractPolygonFromLandmarks(landmarks, RIGHT_EYE_INDICES);
  if (isPointInPolygon(centerPoint, rightEye)) {
    return { isValid: false, reason: 'inside_right_eye' };
  }

  const lips = extractPolygonFromLandmarks(landmarks, LIPS_OUTER_INDICES);
  if (isPointInPolygon(centerPoint, lips)) {
    return { isValid: false, reason: 'inside_lips' };
  }

  // 3. Map to anatomical facial zone
  const facialZone = mapDetectionToFacialZone(box, landmarks);

  return {
    isValid: true,
    reason: 'valid_facial_skin',
    facialZone,
    overlapRatio,
  };
}

export interface DiagnosticDetectionItem {
  id: string;
  className: string;
  confidence: number;
  confidenceLabel: string;
  cropBoxNormalized: NormalizedBox;
  fullImageRemappedBox: NormalizedBox;
  isValid: boolean;
  rejectionReason?: string;
  facialZone?: string;
}

export interface ProcessSkinDetectionsResult {
  filteredDetections: SkinDetectionItem[];
  rejectedCount: number;
  classBreakdown: Record<string, number>;
  totalDetections: number;
  rejectionBreakdown: Record<string, number>;
  diagnosticItems: DiagnosticDetectionItem[];
}

/**
 * Filter, remap, and validate an array of skin detections from cropped inference.
 * Recomputes summary counts so condition statistics strictly match validated detections.
 */
export function processAndFilterSkinDetections(
  rawDetections: SkinDetectionItem[],
  landmarks: LandmarkPoint[] | undefined,
  cropBounds?: FaceCropBounds
): ProcessSkinDetectionsResult {
  const filtered: SkinDetectionItem[] = [];
  const diagnosticItems: DiagnosticDetectionItem[] = [];
  let rejectedCount = 0;
  const classBreakdown: Record<string, number> = {};
  const rejectionBreakdown: Record<string, number> = {
    outside_facial_boundary: 0,
    insufficient_facial_overlap: 0,
    oversized_bounding_box: 0,
    inside_right_eyebrow: 0,
    inside_left_eyebrow: 0,
    eyebrow_overlap: 0,
    inside_left_eye: 0,
    inside_right_eye: 0,
    inside_lips: 0,
    no_landmarks: 0,
  };

  for (const rawDet of rawDetections) {
    let finalBoxNorm = rawDet.boxNormalized;
    let finalBoxPx = rawDet.boxPixels;

    // Remap coordinates if cropBounds is provided
    if (cropBounds) {
      const remapped = remapBoxToFullImage(rawDet.boxNormalized, cropBounds);
      finalBoxNorm = remapped.boxNormalized;
      finalBoxPx = remapped.boxPixels;
    }

    // Validate against facial landmarks
    const validation = validateDetectionOnFaceSkin(finalBoxNorm, landmarks);

    diagnosticItems.push({
      id: rawDet.id,
      className: rawDet.className,
      confidence: rawDet.confidence,
      confidenceLabel: rawDet.confidenceLabel,
      cropBoxNormalized: rawDet.boxNormalized,
      fullImageRemappedBox: finalBoxNorm,
      isValid: validation.isValid,
      rejectionReason: validation.isValid ? undefined : validation.reason,
      facialZone: validation.facialZone?.zoneName,
    });

    if (validation.isValid && validation.facialZone) {
      filtered.push({
        ...rawDet,
        boxNormalized: finalBoxNorm,
        boxPixels: finalBoxPx,
        facialZone: validation.facialZone.zoneName,
        zoneDescription: validation.facialZone.zoneDescription,
        zoneObservation: validation.facialZone.zoneObservation,
      });
      classBreakdown[rawDet.className] = (classBreakdown[rawDet.className] || 0) + 1;
    } else {
      rejectedCount++;
      const reasonKey = validation.reason !== 'valid_facial_skin' ? validation.reason : 'outside_facial_boundary';
      rejectionBreakdown[reasonKey] = (rejectionBreakdown[reasonKey] || 0) + 1;
    }
  }

  return {
    filteredDetections: filtered,
    rejectedCount,
    classBreakdown,
    totalDetections: filtered.length,
    rejectionBreakdown,
    diagnosticItems,
  };
}

/**
 * Calculates normalized coordinates [0, 1] for a click event on an HTMLCanvasElement
 * styled with CSS object-contain and max-height / max-width bounds.
 * Correctly accounts for letterboxing and pillarboxing margins.
 * Returns null if the click was in the empty margins outside the active image.
 */
export function calculateCanvasNormalizedClick(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
  canvasWidth: number,
  canvasHeight: number
): { clickX: number; clickY: number } | null {
  if (rect.width <= 0 || rect.height <= 0 || canvasWidth <= 0 || canvasHeight <= 0) {
    return null;
  }

  const canvasAspect = canvasWidth / canvasHeight;
  const elemAspect = rect.width / rect.height;

  let renderW = rect.width;
  let renderH = rect.height;
  let offsetX = 0;
  let offsetY = 0;

  if (elemAspect > canvasAspect) {
    // Element is wider than canvas drawing buffer -> Pillarbox (margins on left and right)
    renderW = rect.height * canvasAspect;
    offsetX = (rect.width - renderW) / 2;
  } else {
    // Element is taller than canvas drawing buffer -> Letterbox (margins on top and bottom)
    renderH = rect.width / canvasAspect;
    offsetY = (rect.height - renderH) / 2;
  }

  const xRel = clientX - rect.left - offsetX;
  const yRel = clientY - rect.top - offsetY;

  const clickX = xRel / renderW;
  const clickY = yRel / renderH;

  // Reject clicks in the empty letterbox/pillarbox margins
  if (clickX < 0 || clickX > 1 || clickY < 0 || clickY > 1) {
    return null;
  }

  return {
    clickX: Number(clickX.toFixed(4)),
    clickY: Number(clickY.toFixed(4)),
  };
}

/**
 * Maps a normalized point (clickX, clickY) to the most appropriate FacialRegionKey
 * for anatomical zone inspection.
 */
export function findNearestFacialRegion(
  point: { x: number; y: number },
  landmarks?: LandmarkPoint[]
): FacialRegionKey {
  if (!landmarks || landmarks.length < 200) {
    if (point.y < 0.35) return 'forehead';
    if (point.y > 0.65) return 'chin';
    if (point.x < 0.40) return 'right_cheek';
    if (point.x > 0.60) return 'left_cheek';
    return 'nose';
  }

  const zone = mapDetectionToFacialZone(
    { xMin: point.x, yMin: point.y, xMax: point.x, yMax: point.y },
    landmarks
  );

  if (zone.zoneKey === 'jawline') return 'chin';
  if (zone.zoneKey === 'left_temple' || zone.zoneKey === 'right_temple') return 'forehead';
  if (zone.zoneKey !== 'general_face') {
    return zone.zoneKey as FacialRegionKey;
  }

  // Fallback to nearest region centroid
  let closestKey: FacialRegionKey = 'forehead';
  let minDist = Infinity;
  for (const reg of FACIAL_REGIONS) {
    const pts = reg.landmarkIndices.map((idx) => landmarks[idx]).filter(Boolean);
    if (pts.length > 0) {
      const avgX = pts.reduce((sum, p) => sum + p.x, 0) / pts.length;
      const avgY = pts.reduce((sum, p) => sum + p.y, 0) / pts.length;
      const d = Math.hypot(avgX - point.x, avgY - point.y);
      if (d < minDist) {
        minDist = d;
        closestKey = reg.key;
      }
    }
  }

  return closestKey;
}
