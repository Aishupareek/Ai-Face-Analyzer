import { describe, it, expect } from 'vitest';
import {
  estimateFaceOrientation,
  DEFAULT_ORIENTATION_THRESHOLDS,
  STRAIGHT_FACE_ERROR_MESSAGE,
  STRAIGHT_FACE_INSTRUCTION_MESSAGE,
} from './faceOrientation';
import { LandmarkPoint } from '../../types/analysis';

/**
 * Helper to build a synthetic 478-point canonical face landmark set
 */
function createSyntheticFace(options?: {
  yawOffset?: number;     // shifts nose & cheeks horizontally
  pitchOffset?: number;   // shifts nose vertically / changes z
  rollAngleDeg?: number;  // rotates 2D points in xy plane
  zYawDisparity?: number; // changes z depth between left and right
  zPitchDisparity?: number; // changes z depth between chin and sellion
}): LandmarkPoint[] {
  const {
    yawOffset = 0,
    pitchOffset = 0,
    rollAngleDeg = 0,
    zYawDisparity = 0,
    zPitchDisparity = 0,
  } = options || {};

  // Base canonical coordinates (upright, centered, neutral frontal)
  // Image coordinates: x in [0, 1] left-to-right, y in [0, 1] top-to-bottom
  const centerX = 0.5;
  const centerY = 0.5;

  const basePoints: Record<number, { x: number; y: number; z: number }> = {
    // Center line
    10: { x: 0.5, y: 0.22, z: -0.02 - zPitchDisparity },       // Forehead top
    9: { x: 0.5, y: 0.32, z: -0.01 - zPitchDisparity },        // Glabella
    168: { x: 0.5, y: 0.38, z: 0.0 - zPitchDisparity },        // Sellion
    1: { x: 0.5 + yawOffset, y: 0.51 + pitchOffset, z: 0.05 }, // Nose tip
    2: { x: 0.5 + yawOffset, y: 0.57 + pitchOffset, z: 0.02 }, // Subnasale
    0: { x: 0.5, y: 0.62, z: 0.01 },         // Upper lip
    152: { x: 0.5, y: 0.74, z: -0.01 + zPitchDisparity },      // Chin

    // Cheekbones (User left = image right; User right = image left)
    454: { x: 0.72, y: 0.52, z: 0.02 + zYawDisparity },  // Cheekbone left
    234: { x: 0.28, y: 0.52, z: 0.02 - zYawDisparity },  // Cheekbone right

    // Eyes
    263: { x: 0.64, y: 0.38, z: 0.0 + zYawDisparity },   // Left eye outer
    362: { x: 0.56, y: 0.38, z: 0.0 + zYawDisparity },   // Left eye inner
    33: { x: 0.36, y: 0.38, z: 0.0 - zYawDisparity },    // Right eye outer
    133: { x: 0.44, y: 0.38, z: 0.0 - zYawDisparity },   // Right eye inner

    // Mouth corners
    291: { x: 0.60, y: 0.64, z: 0.0 },       // Mouth left
    61: { x: 0.40, y: 0.64, z: 0.0 },        // Mouth right
  };

  // Convert to array of 478 points
  const points: LandmarkPoint[] = Array.from({ length: 478 }, (_, i) => ({
    x: centerX,
    y: centerY,
    z: 0,
  }));

  // Populate known key landmarks
  for (const [idxStr, pt] of Object.entries(basePoints)) {
    const idx = parseInt(idxStr, 10);
    points[idx] = { ...pt };
  }

  // Apply roll rotation if requested
  if (rollAngleDeg !== 0) {
    const rad = (rollAngleDeg * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);

    for (let i = 0; i < points.length; i++) {
      const px = points[i].x - centerX;
      const py = points[i].y - centerY;
      points[i] = {
        x: centerX + (px * cos - py * sin),
        y: centerY + (px * sin + py * cos),
        z: points[i].z,
      };
    }
  }

  return points;
}

describe('Face Orientation Validator (Straight Face Check)', () => {
  it('accepts a perfectly frontal straight-facing face', () => {
    const landmarks = createSyntheticFace();
    const result = estimateFaceOrientation(landmarks);

    expect(result.isStraight).toBe(true);
    expect(Math.abs(result.angles.yaw)).toBeLessThanOrEqual(DEFAULT_ORIENTATION_THRESHOLDS.maxYaw);
    expect(Math.abs(result.angles.pitch)).toBeLessThanOrEqual(DEFAULT_ORIENTATION_THRESHOLDS.maxPitch);
    expect(Math.abs(result.angles.roll)).toBeLessThanOrEqual(DEFAULT_ORIENTATION_THRESHOLDS.maxRoll);
    expect(result.errorMessage).toBeUndefined();
  });

  it('accepts a slightly imperfect face within safe tolerance', () => {
    // Slight yaw of ~5 degrees, roll ~3 degrees
    const landmarks = createSyntheticFace({
      yawOffset: 0.015,
      rollAngleDeg: 3.5,
    });
    const result = estimateFaceOrientation(landmarks);

    expect(result.isStraight).toBe(true);
    expect(Math.abs(result.angles.yaw)).toBeLessThanOrEqual(DEFAULT_ORIENTATION_THRESHOLDS.maxYaw);
    expect(Math.abs(result.angles.roll)).toBeLessThanOrEqual(DEFAULT_ORIENTATION_THRESHOLDS.maxRoll);
  });

  it('rejects a face turned too far to the right (Yaw > 15°)', () => {
    // Turned right: nose shifted toward image right, z disparity
    const landmarks = createSyntheticFace({
      yawOffset: 0.065,
      zYawDisparity: 0.08,
    });
    const result = estimateFaceOrientation(landmarks);

    expect(result.isStraight).toBe(false);
    expect(result.reason).toBe('yaw');
    expect(Math.abs(result.angles.yaw)).toBeGreaterThan(DEFAULT_ORIENTATION_THRESHOLDS.maxYaw);
    expect(result.errorMessage).toBe(STRAIGHT_FACE_ERROR_MESSAGE);
    expect(result.instructionMessage).toBe(STRAIGHT_FACE_INSTRUCTION_MESSAGE);
    expect(result.detailsMessage).toContain('Face turned too far');
  });

  it('rejects a face turned too far to the left (Yaw < -15°)', () => {
    // Turned left: nose shifted toward image left, negative z disparity
    const landmarks = createSyntheticFace({
      yawOffset: -0.065,
      zYawDisparity: -0.08,
    });
    const result = estimateFaceOrientation(landmarks);

    expect(result.isStraight).toBe(false);
    expect(result.reason).toBe('yaw');
    expect(Math.abs(result.angles.yaw)).toBeGreaterThan(DEFAULT_ORIENTATION_THRESHOLDS.maxYaw);
    expect(result.errorMessage).toBe(STRAIGHT_FACE_ERROR_MESSAGE);
    expect(result.instructionMessage).toBe(STRAIGHT_FACE_INSTRUCTION_MESSAGE);
  });

  it('rejects a face tilted to the shoulder (Roll > 10°)', () => {
    const landmarks = createSyntheticFace({
      rollAngleDeg: 14,
    });
    const result = estimateFaceOrientation(landmarks);

    expect(result.isStraight).toBe(false);
    expect(result.reason).toBe('roll');
    expect(Math.abs(result.angles.roll)).toBeGreaterThan(DEFAULT_ORIENTATION_THRESHOLDS.maxRoll);
    expect(result.errorMessage).toBe(STRAIGHT_FACE_ERROR_MESSAGE);
    expect(result.instructionMessage).toBe(STRAIGHT_FACE_INSTRUCTION_MESSAGE);
    expect(result.detailsMessage).toContain('tilted sideways');
  });

  it('rejects a face tilted in reverse roll (Roll < -10°)', () => {
    const landmarks = createSyntheticFace({
      rollAngleDeg: -13,
    });
    const result = estimateFaceOrientation(landmarks);

    expect(result.isStraight).toBe(false);
    expect(result.reason).toBe('roll');
    expect(Math.abs(result.angles.roll)).toBeGreaterThan(DEFAULT_ORIENTATION_THRESHOLDS.maxRoll);
  });

  it('rejects a face looking too far down (Pitch < -15°)', () => {
    // Looking down: nose closer to mouth/chin, chin tilted away
    const landmarks = createSyntheticFace({
      pitchOffset: 0.06,
      zPitchDisparity: 0.05,
    });
    const result = estimateFaceOrientation(landmarks);

    expect(result.isStraight).toBe(false);
    expect(result.reason).toBe('pitch');
    expect(Math.abs(result.angles.pitch)).toBeGreaterThan(DEFAULT_ORIENTATION_THRESHOLDS.maxPitch);
    expect(result.errorMessage).toBe(STRAIGHT_FACE_ERROR_MESSAGE);
    expect(result.instructionMessage).toBe(STRAIGHT_FACE_INSTRUCTION_MESSAGE);
    expect(result.detailsMessage).toContain('down');
  });

  it('rejects a face looking too far up (Pitch > 15°)', () => {
    // Looking up: nose closer to eyes, chin tilted towards camera
    const landmarks = createSyntheticFace({
      pitchOffset: -0.06,
      zPitchDisparity: -0.05,
    });
    const result = estimateFaceOrientation(landmarks);

    expect(result.isStraight).toBe(false);
    expect(result.reason).toBe('pitch');
    expect(Math.abs(result.angles.pitch)).toBeGreaterThan(DEFAULT_ORIENTATION_THRESHOLDS.maxPitch);
    expect(result.errorMessage).toBe(STRAIGHT_FACE_ERROR_MESSAGE);
    expect(result.instructionMessage).toBe(STRAIGHT_FACE_INSTRUCTION_MESSAGE);
    expect(result.detailsMessage).toContain('up');
  });

  it('respects configurable custom thresholds', () => {
    // Face with ~8 degrees yaw: valid under default (15°), but invalid under strict custom threshold (5°)
    const landmarks = createSyntheticFace({ yawOffset: 0.025 });

    const defaultResult = estimateFaceOrientation(landmarks, DEFAULT_ORIENTATION_THRESHOLDS);
    expect(defaultResult.isStraight).toBe(true);

    const strictThresholds = { maxYaw: 5, maxPitch: 15, maxRoll: 10 };
    const strictResult = estimateFaceOrientation(landmarks, strictThresholds);
    expect(strictResult.isStraight).toBe(false);
    expect(strictResult.reason).toBe('yaw');
  });

  it('handles empty or insufficient landmarks gracefully', () => {
    const result = estimateFaceOrientation([]);
    expect(result.isStraight).toBe(false);
    expect(result.errorMessage).toContain('Insufficient facial landmarks');
    expect(result.instructionMessage).toBe(STRAIGHT_FACE_INSTRUCTION_MESSAGE);
  });
});
