import { describe, it, expect } from 'vitest';
import { validateImageFile, assessFaceFraming } from './photoQuality';
import { LandmarkPoint } from '../../types/analysis';

describe('Photo Quality & Validation Utilities', () => {
  it('accepts valid JPEG file within size limits', () => {
    const file = new File(['mock_image_bytes'], 'test.jpg', { type: 'image/jpeg' });
    const result = validateImageFile(file);
    expect(result.isValid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it('rejects unsupported file mime types', () => {
    const file = new File(['text_bytes'], 'document.pdf', { type: 'application/pdf' });
    const result = validateImageFile(file);
    expect(result.isValid).toBe(false);
    expect(result.error).toContain('Unsupported file format');
  });

  it('rejects files larger than 10MB', () => {
    // Mock 11MB file
    const largeBlob = new Blob([new Uint8Array(11 * 1024 * 1024)]);
    const file = new File([largeBlob], 'large.png', { type: 'image/png' });
    const result = validateImageFile(file);
    expect(result.isValid).toBe(false);
    expect(result.error).toContain('exceeds maximum allowed limit');
  });

  it('warns when face is too distant from camera frame', () => {
    // Tiny face landmarks (width = 0.05, height = 0.05)
    const smallFaceLandmarks: LandmarkPoint[] = [
      { x: 0.45, y: 0.45, z: 0 },
      { x: 0.50, y: 0.50, z: 0 }
    ];
    const framing = assessFaceFraming(smallFaceLandmarks);
    expect(framing.coveragePercent).toBeLessThan(10);
    expect(framing.warnings.some(w => w.includes('too far from the camera'))).toBe(true);
  });

  it('warns when face is positioned near the edge of the frame', () => {
    const edgeLandmarks: LandmarkPoint[] = [
      { x: 0.01, y: 0.2, z: 0 }, // Near left edge
      { x: 0.40, y: 0.8, z: 0 }
    ];
    const framing = assessFaceFraming(edgeLandmarks);
    expect(framing.warnings.some(w => w.includes('clipped or near the frame edge'))).toBe(true);
  });
});
