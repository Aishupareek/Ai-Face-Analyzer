import { describe, it, expect } from 'vitest';
import {
  classifyFaceShape,
  extractMeasurements,
  euclideanDistance,
  estimateHeadPose
} from './faceShapeClassifier';
import { LandmarkPoint, GeometricMeasurements } from '../../types/analysis';

describe('Face Shape Classifier & Geometric Engine', () => {
  it('calculates 2D euclidean distance correctly', () => {
    const p1: LandmarkPoint = { x: 0, y: 0, z: 0 };
    const p2: LandmarkPoint = { x: 3, y: 4, z: 0 };
    expect(euclideanDistance(p1, p2)).toBe(5);
  });

  it('classifies Oblong shape when length-to-width ratio is high (>= 1.45)', () => {
    const measurements: GeometricMeasurements = {
      faceLength: 0.75,
      cheekboneWidth: 0.48,
      foreheadWidth: 0.45,
      jawWidth: 0.40,
      lengthToWidthRatio: 1.56,
      jawToCheekRatio: 0.83,
      foreheadToJawRatio: 1.12,
      poseYawDegrees: 2.1,
      posePitchDegrees: -1.0
    };

    const result = classifyFaceShape(measurements);
    expect(result.shape).toBe('Oblong');
    expect(result.isConclusive).toBe(true);
    expect(result.confidenceScore).toBeGreaterThan(0.70);
    expect(result.disclaimer).toBeDefined();
  });

  it('classifies Square shape when length is close to width and jaw is wide and angular', () => {
    const measurements: GeometricMeasurements = {
      faceLength: 0.52,
      cheekboneWidth: 0.50,
      foreheadWidth: 0.48,
      jawWidth: 0.45,
      lengthToWidthRatio: 1.04,
      jawToCheekRatio: 0.90,
      foreheadToJawRatio: 1.06,
      poseYawDegrees: 0.0,
      posePitchDegrees: 0.0
    };

    const result = classifyFaceShape(measurements);
    expect(result.shape).toBe('Square');
    expect(result.isConclusive).toBe(true);
  });

  it('classifies Round shape when length is close to width and jaw is softly tapered', () => {
    const measurements: GeometricMeasurements = {
      faceLength: 0.53,
      cheekboneWidth: 0.48,
      foreheadWidth: 0.43,
      jawWidth: 0.38,
      lengthToWidthRatio: 1.10,
      jawToCheekRatio: 0.79,
      foreheadToJawRatio: 1.13,
      poseYawDegrees: 1.0,
      posePitchDegrees: 2.0
    };

    const result = classifyFaceShape(measurements);
    expect(result.shape).toBe('Round');
    expect(result.isConclusive).toBe(true);
  });

  it('classifies Heart shape when forehead is significantly broader than jaw', () => {
    const measurements: GeometricMeasurements = {
      faceLength: 0.58,
      cheekboneWidth: 0.46,
      foreheadWidth: 0.48,
      jawWidth: 0.34,
      lengthToWidthRatio: 1.26,
      jawToCheekRatio: 0.74,
      foreheadToJawRatio: 1.41,
      poseYawDegrees: 0.5,
      posePitchDegrees: 1.0
    };

    const result = classifyFaceShape(measurements);
    expect(result.shape).toBe('Heart');
    expect(result.isConclusive).toBe(true);
  });

  it('classifies Oval shape with balanced harmonious proportions', () => {
    const measurements: GeometricMeasurements = {
      faceLength: 0.62,
      cheekboneWidth: 0.46,
      foreheadWidth: 0.43,
      jawWidth: 0.38,
      lengthToWidthRatio: 1.35,
      jawToCheekRatio: 0.82,
      foreheadToJawRatio: 1.13,
      poseYawDegrees: 0.0,
      posePitchDegrees: 0.0
    };

    const result = classifyFaceShape(measurements);
    expect(result.shape).toBe('Oval');
    expect(result.isConclusive).toBe(true);
  });

  it('returns Inconclusive when head yaw angle is turned beyond acceptable threshold', () => {
    const measurements: GeometricMeasurements = {
      faceLength: 0.60,
      cheekboneWidth: 0.45,
      foreheadWidth: 0.42,
      jawWidth: 0.37,
      lengthToWidthRatio: 1.33,
      jawToCheekRatio: 0.82,
      foreheadToJawRatio: 1.13,
      poseYawDegrees: 25.4, // Large turn
      posePitchDegrees: 3.0
    };

    const result = classifyFaceShape(measurements);
    expect(result.shape).toBe('Inconclusive');
    expect(result.isConclusive).toBe(false);
    expect(result.confidenceLabel).toContain('Pose Angle Deviation');
  });

  it('extracts measurements from full landmark points list', () => {
    // Generate mock 478 points
    const mockLandmarks: LandmarkPoint[] = Array.from({ length: 478 }, (_, i) => ({
      x: 0.5 + (i % 2 === 0 ? 0.05 : -0.05),
      y: 0.5 + (i * 0.001),
      z: 0.0
    }));

    // Explicitly place key indices
    mockLandmarks[10] = { x: 0.5, y: 0.15, z: 0 };  // Forehead top
    mockLandmarks[152] = { x: 0.5, y: 0.85, z: 0 }; // Chin
    mockLandmarks[234] = { x: 0.25, y: 0.5, z: 0 }; // Cheek right
    mockLandmarks[454] = { x: 0.75, y: 0.5, z: 0 }; // Cheek left
    mockLandmarks[103] = { x: 0.30, y: 0.3, z: 0 }; // Temple right
    mockLandmarks[332] = { x: 0.70, y: 0.3, z: 0 }; // Temple left
    mockLandmarks[132] = { x: 0.32, y: 0.75, z: 0 }; // Jaw right
    mockLandmarks[361] = { x: 0.68, y: 0.75, z: 0 }; // Jaw left
    mockLandmarks[1] = { x: 0.5, y: 0.5, z: 0 };    // Nose tip

    const m = extractMeasurements(mockLandmarks);
    expect(m.faceLength).toBeCloseTo(0.70, 2);
    expect(m.cheekboneWidth).toBeCloseTo(0.50, 2);
    expect(m.lengthToWidthRatio).toBeCloseTo(1.40, 2);
  });
});
