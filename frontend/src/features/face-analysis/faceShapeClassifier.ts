import { LandmarkPoint, FaceShapeEstimate, GeometricMeasurements, GeometricFactorExplanation, FaceShapeType } from '../../types/analysis';
import { LANDMARK_INDEX } from './landmarks';

/**
 * Calculates Euclidean distance taking image dimensions / aspect ratio into account
 */
export function euclideanDistance(p1: LandmarkPoint, p2: LandmarkPoint, imageWidth = 1, imageHeight = 1): number {
  const dx = (p1.x - p2.x) * imageWidth;
  const dy = (p1.y - p2.y) * imageHeight;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Calculates horizontal distance (x-axis)
 */
export function horizontalDistance(p1: LandmarkPoint, p2: LandmarkPoint, imageWidth = 1): number {
  return Math.abs(p1.x - p2.x) * imageWidth;
}

/**
 * Estimates head pose yaw and pitch (in approximate degrees) from facial symmetry
 */
export function estimateHeadPose(landmarks: LandmarkPoint[]): { yaw: number; pitch: number } {
  const nose = landmarks[LANDMARK_INDEX.NOSE_TIP];
  const cheekLeft = landmarks[LANDMARK_INDEX.CHEEKBONE_LEFT];
  const cheekRight = landmarks[LANDMARK_INDEX.CHEEKBONE_RIGHT];
  const forehead = landmarks[LANDMARK_INDEX.FOREHEAD_TOP];
  const chin = landmarks[LANDMARK_INDEX.CHIN];

  if (!nose || !cheekLeft || !cheekRight || !forehead || !chin) {
    return { yaw: 0, pitch: 0 };
  }

  // Yaw: ratio of nose position between left and right cheekbones
  const distLeft = Math.abs(nose.x - cheekLeft.x);
  const distRight = Math.abs(nose.x - cheekRight.x);
  const totalCheekDist = distLeft + distRight;
  const asymmetry = totalCheekDist > 0 ? (distLeft - distRight) / totalCheekDist : 0;
  // Map asymmetry (-1 to +1) to rough degrees (-45° to +45°)
  const yaw = asymmetry * 45;

  // Pitch: ratio of nose position between forehead and chin
  const distTop = Math.abs(nose.y - forehead.y);
  const distBottom = Math.abs(nose.y - chin.y);
  const totalHeight = distTop + distBottom;
  const pitchBias = totalHeight > 0 ? (distTop / totalHeight - 0.55) : 0;
  const pitch = pitchBias * 60;

  return {
    yaw: Math.round(yaw * 10) / 10,
    pitch: Math.round(pitch * 10) / 10
  };
}

/**
 * Extracts proportional facial measurements from landmark topology with aspect-ratio scaling
 */
export function extractMeasurements(
  landmarks: LandmarkPoint[],
  imageWidth = 1,
  imageHeight = 1
): GeometricMeasurements {
  const foreheadTop = landmarks[LANDMARK_INDEX.FOREHEAD_TOP];
  const chin = landmarks[LANDMARK_INDEX.CHIN];
  const cheekLeft = landmarks[LANDMARK_INDEX.CHEEKBONE_LEFT];
  const cheekRight = landmarks[LANDMARK_INDEX.CHEEKBONE_RIGHT];
  const templeLeft = landmarks[LANDMARK_INDEX.TEMPLE_LEFT];
  const templeRight = landmarks[LANDMARK_INDEX.TEMPLE_RIGHT];
  const jawLeft = landmarks[LANDMARK_INDEX.JAW_LEFT];
  const jawRight = landmarks[LANDMARK_INDEX.JAW_RIGHT];

  if (!foreheadTop || !chin || !cheekLeft || !cheekRight || !templeLeft || !templeRight || !jawLeft || !jawRight) {
    throw new Error('Incomplete facial landmarks detected. Cannot compute facial geometry.');
  }

  // Scale distances using real image width and height to remove aspect-ratio distortion
  const faceLength = euclideanDistance(foreheadTop, chin, imageWidth, imageHeight);
  const cheekboneWidth = euclideanDistance(cheekLeft, cheekRight, imageWidth, imageHeight);
  const foreheadWidth = euclideanDistance(templeLeft, templeRight, imageWidth, imageHeight);
  const jawWidth = euclideanDistance(jawLeft, jawRight, imageWidth, imageHeight);

  const lengthToWidthRatio = cheekboneWidth > 0 ? faceLength / cheekboneWidth : 1.0;
  const jawToCheekRatio = cheekboneWidth > 0 ? jawWidth / cheekboneWidth : 0.8;
  const foreheadToJawRatio = jawWidth > 0 ? foreheadWidth / jawWidth : 1.1;

  const { yaw, pitch } = estimateHeadPose(landmarks);

  return {
    faceLength: Math.round(faceLength * 1000) / 1000,
    foreheadWidth: Math.round(foreheadWidth * 1000) / 1000,
    cheekboneWidth: Math.round(cheekboneWidth * 1000) / 1000,
    jawWidth: Math.round(jawWidth * 1000) / 1000,
    lengthToWidthRatio: Math.round(lengthToWidthRatio * 100) / 100,
    jawToCheekRatio: Math.round(jawToCheekRatio * 100) / 100,
    foreheadToJawRatio: Math.round(foreheadToJawRatio * 100) / 100,
    poseYawDegrees: yaw,
    posePitchDegrees: pitch
  };
}

/**
 * Classifies face shape using documented anthropometric proportions
 */
export function classifyFaceShape(measurements: GeometricMeasurements): FaceShapeEstimate {
  const { lengthToWidthRatio, jawToCheekRatio, foreheadToJawRatio, poseYawDegrees, posePitchDegrees } = measurements;

  const disclaimer = 'Face-shape estimation is an algorithmic geometric heuristic based on 2D camera landmarks. Proportions vary with lens focal length, distance, and facial expression. It is intended for cosmetic awareness and hairstyle/eyewear styling guidance, not scientific validation.';

  // Check head orientation tolerance
  if (Math.abs(poseYawDegrees) > 18 || Math.abs(posePitchDegrees) > 20) {
    return {
      shape: 'Inconclusive',
      confidenceScore: 0.35,
      confidenceLabel: 'Low (Pose Angle Deviation)',
      isConclusive: false,
      primaryRationale: `The head appears rotated horizontally (${poseYawDegrees > 0 ? '+' : ''}${poseYawDegrees}°) or tilted vertically (${posePitchDegrees}°). 2D geometric ratios require a direct frontal portrait.`,
      geometricFactors: [
        {
          factor: 'Head Yaw',
          measuredValue: `${poseYawDegrees}°`,
          typicalThreshold: 'Within ±15°',
          interpretation: 'Head is turned sideways, foreshortening one side of the face.'
        },
        {
          factor: 'Head Pitch',
          measuredValue: `${posePitchDegrees}°`,
          typicalThreshold: 'Within ±15°',
          interpretation: 'Head is tilted up or down, compressing vertical length.'
        }
      ],
      measurements,
      disclaimer
    };
  }

  // 1. Oblong (Prominently elongated vertical silhouette)
  if (lengthToWidthRatio >= 1.45) {
    const factors: GeometricFactorExplanation[] = [
      {
        factor: 'Length-to-Width Ratio',
        measuredValue: `${lengthToWidthRatio.toFixed(2)}`,
        typicalThreshold: '≥ 1.45',
        interpretation: 'Vertical face length distinctly exceeds horizontal cheekbone width.'
      },
      {
        factor: 'Jaw-to-Cheek Ratio',
        measuredValue: `${jawToCheekRatio.toFixed(2)}`,
        typicalThreshold: '0.75 - 0.90',
        interpretation: 'Sides of the face remain fairly straight from temple to jaw.'
      }
    ];

    return {
      shape: 'Oblong',
      confidenceScore: Math.min(0.92, 0.72 + (lengthToWidthRatio - 1.45) * 0.8),
      confidenceLabel: 'Moderate to High',
      isConclusive: true,
      primaryRationale: 'Face vertical length is prominent relative to width, presenting an elongated silhouette with balanced forehead and jaw contours.',
      geometricFactors: factors,
      measurements,
      disclaimer
    };
  }

  // 2. Heart (Widest at forehead/temples, distinctly tapering downward to a delicate chin)
  if (foreheadToJawRatio >= 1.18 && jawToCheekRatio <= 0.82) {
    const factors: GeometricFactorExplanation[] = [
      {
        factor: 'Forehead-to-Jaw Ratio',
        measuredValue: `${foreheadToJawRatio.toFixed(2)}`,
        typicalThreshold: '≥ 1.18',
        interpretation: 'Forehead and temple width are significantly broader than mandibular width.'
      },
      {
        factor: 'Jaw-to-Cheek Ratio',
        measuredValue: `${jawToCheekRatio.toFixed(2)}`,
        typicalThreshold: '≤ 0.82',
        interpretation: 'Lower face tapers distinctly toward a narrower, delicate chin.'
      }
    ];

    return {
      shape: 'Heart',
      confidenceScore: Math.min(0.92, 0.75 + (foreheadToJawRatio - 1.18) * 0.8),
      confidenceLabel: 'Moderate to High',
      isConclusive: true,
      primaryRationale: 'Widest at the upper face and temples, tapering gradually downward into a delicate, narrower chin.',
      geometricFactors: factors,
      measurements,
      disclaimer
    };
  }

  // 3. Square (Compact length:width paired with a truly strong, wide, angular jaw)
  if (lengthToWidthRatio <= 1.22 && jawToCheekRatio >= 0.89 && foreheadToJawRatio <= 1.10) {
    const factors: GeometricFactorExplanation[] = [
      {
        factor: 'Length-to-Width Ratio',
        measuredValue: `${lengthToWidthRatio.toFixed(2)}`,
        typicalThreshold: '≤ 1.22',
        interpretation: 'Face length and cheekbone width are nearly equal.'
      },
      {
        factor: 'Jaw-to-Cheek Ratio',
        measuredValue: `${jawToCheekRatio.toFixed(2)}`,
        typicalThreshold: '≥ 0.89',
        interpretation: 'Jawline is broad, strong, and angular, matching cheekbone width.'
      },
      {
        factor: 'Forehead-to-Jaw Ratio',
        measuredValue: `${foreheadToJawRatio.toFixed(2)}`,
        typicalThreshold: '≤ 1.10',
        interpretation: 'Temples and jaw angles are approximately equal in width.'
      }
    ];

    return {
      shape: 'Square',
      confidenceScore: Math.min(0.90, 0.75 + (jawToCheekRatio - 0.89) * 1.5),
      confidenceLabel: 'Moderate to High',
      isConclusive: true,
      primaryRationale: 'Face proportions exhibit balanced length and width combined with a prominent, well-defined horizontal jaw structure.',
      geometricFactors: factors,
      measurements,
      disclaimer
    };
  }

  // 4. Round (Compact length:width paired with soft, curved jaw angles and full cheeks)
  if (lengthToWidthRatio <= 1.22 && jawToCheekRatio < 0.83) {
    const factors: GeometricFactorExplanation[] = [
      {
        factor: 'Length-to-Width Ratio',
        measuredValue: `${lengthToWidthRatio.toFixed(2)}`,
        typicalThreshold: '≤ 1.22',
        interpretation: 'Face length and width are approximately equal.'
      },
      {
        factor: 'Jaw-to-Cheek Ratio',
        measuredValue: `${jawToCheekRatio.toFixed(2)}`,
        typicalThreshold: '< 0.83',
        interpretation: 'Jaw curves gently with soft, rounded contours rather than sharp angles.'
      }
    ];

    return {
      shape: 'Round',
      confidenceScore: Math.min(0.88, 0.72 + (1.22 - lengthToWidthRatio) * 0.9),
      confidenceLabel: 'Moderate to High',
      isConclusive: true,
      primaryRationale: 'Width and length are closely matched with softened, curved jawline angles and prominent cheek fullness.',
      geometricFactors: factors,
      measurements,
      disclaimer
    };
  }

  // 5. Oval (Harmonious balanced proportions: graceful elongation with gentle curve)
  // Covers canonical elongated oval faces (1.23 to 1.44) and natural intermediate proportions
  const factors: GeometricFactorExplanation[] = [
    {
      factor: 'Length-to-Width Ratio',
      measuredValue: `${lengthToWidthRatio.toFixed(2)}`,
      typicalThreshold: '1.15 - 1.44',
      interpretation: 'Face presents graceful balanced vertical and horizontal proportions.'
    },
    {
      factor: 'Forehead-to-Jaw Ratio',
      measuredValue: `${foreheadToJawRatio.toFixed(2)}`,
      typicalThreshold: '1.02 - 1.25',
      interpretation: 'Forehead is slightly wider than the jawline with subtle curves.'
    },
    {
      factor: 'Jaw-to-Cheek Ratio',
      measuredValue: `${jawToCheekRatio.toFixed(2)}`,
      typicalThreshold: '0.80 - 0.88',
      interpretation: 'Jaw curves gently with soft contours rather than a wide horizontal angle.'
    }
  ];

  return {
    shape: 'Oval',
    confidenceScore: 0.84,
    confidenceLabel: 'Balanced Proportions',
    isConclusive: true,
    primaryRationale: 'Forehead is slightly wider than the chin, cheekbones are prominent, and the face length presents harmonious proportions with softly curved contours.',
    geometricFactors: factors,
    measurements,
    disclaimer
  };

  // Fallback: Intermediate / Inconclusive
  return {
    shape: 'Inconclusive',
    confidenceScore: 0.50,
    confidenceLabel: 'Transitional / Intermediate',
    isConclusive: false,
    primaryRationale: 'Your facial proportions exhibit combined characteristics across multiple face-shape categories (e.g. oval-square hybrid).',
    geometricFactors: [
      {
        factor: 'Length-to-Width Ratio',
        measuredValue: `${lengthToWidthRatio.toFixed(2)}`,
        typicalThreshold: '1.10 - 1.50',
        interpretation: 'Sits near the boundary between multiple traditional shapes.'
      },
      {
        factor: 'Jaw-to-Cheek Ratio',
        measuredValue: `${jawToCheekRatio.toFixed(2)}`,
        typicalThreshold: '0.70 - 0.95',
        interpretation: 'Jaw curvature presents dual structural traits.'
      }
    ],
    measurements,
    disclaimer
  };
}
