import { LandmarkPoint } from '../../types/analysis';
import { LANDMARK_INDEX } from './landmarks';

export interface FaceOrientationAngles {
  yaw: number;   // In degrees: negative = turned left, positive = turned right
  pitch: number; // In degrees: negative = tilted down, positive = tilted up
  roll: number;  // In degrees: negative = tilted left, positive = tilted right
}

export interface OrientationThresholds {
  maxYaw: number;   // Maximum allowed absolute yaw angle (default ±15°)
  maxPitch: number; // Maximum allowed absolute pitch angle (default ±15°)
  maxRoll: number;  // Maximum allowed absolute roll angle (default ±10°)
}

export interface FaceOrientationResult {
  isStraight: boolean;
  angles: FaceOrientationAngles;
  thresholds: OrientationThresholds;
  reason?: 'yaw' | 'pitch' | 'roll';
  errorMessage?: string;
  instructionMessage?: string;
  detailsMessage?: string;
}

/**
 * Standard recommended orientation thresholds.
 * Configurable to allow adjusting sensitivity after testing.
 */
export const DEFAULT_ORIENTATION_THRESHOLDS: OrientationThresholds = {
  maxYaw: 15,   // ±15 degrees
  maxPitch: 15, // ±15 degrees
  maxRoll: 10,  // ±10 degrees
};

export const STRAIGHT_FACE_ERROR_MESSAGE =
  'Please upload a straight-facing face image. Keep your face directly towards the camera for accurate analysis.';

export const STRAIGHT_FACE_INSTRUCTION_MESSAGE =
  'Look directly at the camera, keep your head straight, and make sure your complete face is visible.';

/**
 * Clamps a number to [min, max] range.
 */
function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

/**
 * Estimates head pose angles (Yaw, Pitch, Roll) from MediaPipe 468/478 facial landmarks.
 * Uses a hybrid approach combining 3D depth disparity and anthropometric facial symmetry ratios
 * to ensure high accuracy and stability across devices.
 */
export function estimateFaceOrientation(
  landmarks: LandmarkPoint[],
  thresholds: OrientationThresholds = DEFAULT_ORIENTATION_THRESHOLDS
): FaceOrientationResult {
  if (!landmarks || landmarks.length < 30) {
    return {
      isStraight: false,
      angles: { yaw: 0, pitch: 0, roll: 0 },
      thresholds,
      errorMessage: 'Insufficient facial landmarks detected to verify face orientation.',
      instructionMessage: STRAIGHT_FACE_INSTRUCTION_MESSAGE,
    };
  }

  // Key landmarks
  const noseTip = landmarks[LANDMARK_INDEX.NOSE_TIP] || landmarks[1];
  const sellion = landmarks[LANDMARK_INDEX.SELLION] || landmarks[168];
  const chin = landmarks[LANDMARK_INDEX.CHIN] || landmarks[152];
  const leftEyeOuter = landmarks[LANDMARK_INDEX.LEFT_EYE_OUTER] || landmarks[263];
  const leftEyeInner = landmarks[LANDMARK_INDEX.LEFT_EYE_INNER] || landmarks[362];
  const rightEyeOuter = landmarks[LANDMARK_INDEX.RIGHT_EYE_OUTER] || landmarks[33];
  const rightEyeInner = landmarks[LANDMARK_INDEX.RIGHT_EYE_INNER] || landmarks[133];
  const cheekboneLeft = landmarks[LANDMARK_INDEX.CHEEKBONE_LEFT] || landmarks[454];
  const cheekboneRight = landmarks[LANDMARK_INDEX.CHEEKBONE_RIGHT] || landmarks[234];
  const mouthLeft = landmarks[LANDMARK_INDEX.MOUTH_LEFT] || landmarks[291];
  const mouthRight = landmarks[LANDMARK_INDEX.MOUTH_RIGHT] || landmarks[61];

  // 1. ROLL ESTIMATION (in-plane tilt around Z axis)
  // Eye midpoint centers
  const leftEyeCenter = {
    x: (leftEyeOuter.x + leftEyeInner.x) / 2,
    y: (leftEyeOuter.y + leftEyeInner.y) / 2,
  };
  const rightEyeCenter = {
    x: (rightEyeOuter.x + rightEyeInner.x) / 2,
    y: (rightEyeOuter.y + rightEyeInner.y) / 2,
  };

  const dxEye = leftEyeCenter.x - rightEyeCenter.x;
  const dyEye = leftEyeCenter.y - rightEyeCenter.y;
  const rollEye = Math.atan2(dyEye, dxEye) * (180 / Math.PI);

  let roll = rollEye;
  if (mouthLeft && mouthRight) {
    const dxMouth = mouthLeft.x - mouthRight.x;
    const dyMouth = mouthLeft.y - mouthRight.y;
    const rollMouth = Math.atan2(dyMouth, dxMouth) * (180 / Math.PI);
    roll = 0.75 * rollEye + 0.25 * rollMouth;
  }

  // 2. YAW ESTIMATION (rotation around vertical Y axis - turning left/right)
  // A. Depth difference (z axis) if landmarks have 3D data
  let yawFromZ = 0;
  const hasZData =
    leftEyeCenter &&
    rightEyeCenter &&
    (Math.abs((leftEyeOuter.z || 0) - (rightEyeOuter.z || 0)) > 0.0001 ||
      Math.abs((cheekboneLeft.z || 0) - (cheekboneRight.z || 0)) > 0.0001);

  if (hasZData) {
    const dzEye = (leftEyeOuter.z || 0) - (rightEyeOuter.z || 0);
    const yawEyeZ = Math.atan2(dzEye, dxEye) * (180 / Math.PI);

    const dxCheek = cheekboneLeft.x - cheekboneRight.x;
    const dzCheek = (cheekboneLeft.z || 0) - (cheekboneRight.z || 0);
    const yawCheekZ = Math.atan2(dzCheek, dxCheek) * (180 / Math.PI);

    yawFromZ = 0.5 * yawEyeZ + 0.5 * yawCheekZ;
  }

  // B. Geometric symmetry: nose displacement relative to eye corners and cheekbones
  const distToRightEye = Math.abs(noseTip.x - rightEyeInner.x);
  const distToLeftEye = Math.abs(leftEyeInner.x - noseTip.x);
  const eyeAsymmetry =
    (distToRightEye - distToLeftEye) / (distToRightEye + distToLeftEye || 1);

  const distToRightCheek = Math.abs(noseTip.x - cheekboneRight.x);
  const distToLeftCheek = Math.abs(cheekboneLeft.x - noseTip.x);
  const cheekAsymmetry =
    (distToRightCheek - distToLeftCheek) / (distToRightCheek + distToLeftCheek || 1);

  const avgAsymmetry = 0.5 * eyeAsymmetry + 0.5 * cheekAsymmetry;
  // Scaled arcsin mapping for realistic head turn angle
  const yawGeom = Math.asin(clamp(avgAsymmetry / 1.15, -1, 1)) * (180 / Math.PI);

  let yaw = hasZData ? 0.55 * yawFromZ + 0.45 * yawGeom : yawGeom;

  // 3. PITCH ESTIMATION (tilt around horizontal X axis - looking up/down)
  // A. Depth difference (z axis) between forehead/sellion and chin
  let pitchFromZ = 0;
  const dyPitch = chin.y - (sellion.y || noseTip.y);
  const hasPitchZ = Boolean(
    sellion &&
    chin &&
    Math.abs((chin.z || 0) - (sellion.z || 0)) > 0.0001
  );

  if (hasPitchZ) {
    const dzPitch = (chin.z || 0) - (sellion.z || 0);
    // Baseline offset in natural facial contour is approx -2 degrees
    // Looking down: chin tilts backward (+z), pitch is negative
    pitchFromZ = -(Math.atan2(dzPitch, dyPitch) * (180 / Math.PI) - 2.0);
  }

  // B. Geometric facial thirds vertical ratio
  const eyeLevelY = (leftEyeCenter.y + rightEyeCenter.y) / 2;
  const upperDist = noseTip.y - eyeLevelY;
  const totalVerticalDist = chin.y - eyeLevelY;
  const verticalRatio = upperDist / (totalVerticalDist || 1);

  // Normal neutral upright face has vertical ratio ~ 0.36
  // Looking down: nose tip descends towards chin -> verticalRatio increases -> pitch is negative
  // Looking up: nose tip ascends towards eyes -> verticalRatio decreases -> pitch is positive
  const pitchGeom = -(verticalRatio - 0.36) * 140;

  let pitch = hasPitchZ ? 0.5 * pitchFromZ + 0.5 * pitchGeom : pitchGeom;

  // Round angles to 1 decimal place for clean metrics
  const roundedAngles: FaceOrientationAngles = {
    yaw: Math.round(yaw * 10) / 10,
    pitch: Math.round(pitch * 10) / 10,
    roll: Math.round(roll * 10) / 10,
  };

  // Evaluate against thresholds
  const isYawValid = Math.abs(roundedAngles.yaw) <= thresholds.maxYaw;
  const isPitchValid = Math.abs(roundedAngles.pitch) <= thresholds.maxPitch;
  const isRollValid = Math.abs(roundedAngles.roll) <= thresholds.maxRoll;

  const isStraight = isYawValid && isPitchValid && isRollValid;

  if (isStraight) {
    return {
      isStraight: true,
      angles: roundedAngles,
      thresholds,
    };
  }

  // Determine primary failure reason
  let reason: 'yaw' | 'pitch' | 'roll' = 'yaw';
  let detailsMessage = '';

  const yawExcess = Math.abs(roundedAngles.yaw) - thresholds.maxYaw;
  const pitchExcess = Math.abs(roundedAngles.pitch) - thresholds.maxPitch;
  const rollExcess = Math.abs(roundedAngles.roll) - thresholds.maxRoll;

  if (yawExcess >= pitchExcess && yawExcess >= rollExcess && !isYawValid) {
    reason = 'yaw';
    const direction = roundedAngles.yaw > 0 ? 'right' : 'left';
    detailsMessage = `Face turned too far ${direction} (${Math.abs(roundedAngles.yaw)}°, maximum allowed: ±${thresholds.maxYaw}°).`;
  } else if (rollExcess >= yawExcess && rollExcess >= pitchExcess && !isRollValid) {
    reason = 'roll';
    const direction = roundedAngles.roll > 0 ? 'left' : 'right';
    detailsMessage = `Head tilted sideways towards ${direction} shoulder (${Math.abs(roundedAngles.roll)}°, maximum allowed: ±${thresholds.maxRoll}°).`;
  } else {
    reason = 'pitch';
    const direction = roundedAngles.pitch > 0 ? 'up' : 'down';
    detailsMessage = `Head looking too far ${direction} (${Math.abs(roundedAngles.pitch)}°, maximum allowed: ±${thresholds.maxPitch}°).`;
  }

  return {
    isStraight: false,
    angles: roundedAngles,
    thresholds,
    reason,
    errorMessage: STRAIGHT_FACE_ERROR_MESSAGE,
    instructionMessage: STRAIGHT_FACE_INSTRUCTION_MESSAGE,
    detailsMessage,
  };
}
