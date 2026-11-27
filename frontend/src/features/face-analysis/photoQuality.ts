import { LandmarkPoint } from '../../types/analysis';

export * from './faceOrientation';

export interface PhotoQualityCheckResult {
  isValid: boolean;
  warnings: string[];
  errors: string[];
  brightnessLevel: 'optimal' | 'dim' | 'glare';
  faceCoveragePercent?: number;
}

export const PHOTO_GUIDELINES = [
  {
    title: 'Balanced, Soft Lighting',
    desc: 'Face a window or soft frontal light. Avoid harsh backlighting, strong side shadows, or direct overhead flash.'
  },
  {
    title: 'Direct Frontal Angle',
    desc: 'Look directly into the camera lens with your head held level. Avoid tilting your chin up or turning sideways.'
  },
  {
    title: 'Clear & Unobstructed',
    desc: 'Remove sunglasses, wide-brimmed hats, or thick hair obscuring your forehead, cheekbones, or jawline.'
  },
  {
    title: 'Natural, Neutral Expression',
    desc: 'Keep facial muscles relaxed with mouth closed. Smiling or squinting alters natural landmark proportions.'
  }
];

export function validateImageFile(file: File): { isValid: boolean; error?: string } {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  const maxSizeBytes = 10 * 1024 * 1024; // 10MB

  if (!allowedTypes.includes(file.type)) {
    return {
      isValid: false,
      error: `Unsupported file format (${file.type || 'unknown'}). Please upload a JPEG, PNG, or WebP photo.`
    };
  }

  if (file.size > maxSizeBytes) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
    return {
      isValid: false,
      error: `File size (${sizeMb} MB) exceeds maximum allowed limit of 10 MB.`
    };
  }

  return { isValid: true };
}

/**
 * Checks landmark bounding box coverage within the frame
 */
export function assessFaceFraming(landmarks: LandmarkPoint[]): { warnings: string[]; coveragePercent: number } {
  const warnings: string[] = [];
  if (!landmarks || landmarks.length === 0) {
    return { warnings: ['No facial landmarks detected.'], coveragePercent: 0 };
  }

  let minX = 1, minY = 1, maxX = 0, maxY = 0;
  for (const pt of landmarks) {
    if (pt.x < minX) minX = pt.x;
    if (pt.x > maxX) maxX = pt.x;
    if (pt.y < minY) minY = pt.y;
    if (pt.y > maxY) maxY = pt.y;
  }

  const faceWidth = maxX - minX;
  const faceHeight = maxY - minY;
  const area = faceWidth * faceHeight;
  const coveragePercent = Math.round(area * 100);

  if (coveragePercent < 10) {
    warnings.push('Face is too far from the camera. Please move closer so your face occupies a larger portion of the frame.');
  }

  if (minX < 0.02 || maxX > 0.98 || minY < 0.02 || maxY > 0.98) {
    warnings.push('Part of the face appears clipped or near the frame edge. Center your face in the camera.');
  }

  return { warnings, coveragePercent };
}
