import React, { useRef, useEffect, useState, useMemo } from 'react';
import { LandmarkPoint, FacialRegionKey, SkinDetectionItem } from '../../types/analysis';
import {
  OVAL_CONTOUR_INDICES,
  LIPS_OUTER_INDICES,
  LEFT_EYE_INDICES,
  RIGHT_EYE_INDICES,
  FACIAL_REGIONS,
} from './landmarks';
import { calculateCanvasNormalizedClick, findNearestFacialRegion } from '../skin-analysis/faceSkinValidator';
import { Eye, Layers, Scan, Check, Target, Box, Sparkles, MapPin } from 'lucide-react';

export interface FaceMeshOverlayProps {
  imageSrc: string;
  landmarks: LandmarkPoint[];
  selectedRegion: FacialRegionKey | null;
  onSelectRegion: (region: FacialRegionKey | null) => void;
  skinDetections?: SkinDetectionItem[];
  selectedDetectionId?: string | null;
  onSelectDetection?: (id: string | null) => void;
}

export const FaceMeshOverlay: React.FC<FaceMeshOverlayProps> = ({
  imageSrc,
  landmarks,
  selectedRegion,
  onSelectRegion,
  skinDetections = [],
  selectedDetectionId,
  onSelectDetection,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Overlay visualization toggles
  const [showContours, setShowContours] = useState(false);
  const [showPoints, setShowPoints] = useState(false);
  const [showRegionHighlight, setShowRegionHighlight] = useState(true);
  const [detectionDisplayMode, setDetectionDisplayMode] = useState<'target_pins' | 'boxes'>('target_pins');

  // Determine active detection for hero pointer callout (like reference image)
  const activeDetection = useMemo(() => {
    if (skinDetections.length === 0) return null;
    if (selectedDetectionId) {
      const match = skinDetections.find((d) => d.id === selectedDetectionId);
      if (match) return match;
    }
    // Default to the detection with highest confidence
    return [...skinDetections].sort((a, b) => b.confidence - a.confidence)[0];
  }, [skinDetections, selectedDetectionId]);

  // Color theme helper
  const getFeatureColors = (className: string) => {
    const norm = className.toLowerCase();
    if (norm.includes('scar')) {
      return { stroke: '#ea580c', fill: 'rgba(234, 88, 12, 0.25)', dot: '#f97316', text: 'Acne Scar', bar: 'bg-orange-500' };
    }
    if (norm.includes('pimple')) {
      return { stroke: '#ec4899', fill: 'rgba(236, 72, 153, 0.25)', dot: '#f43f5e', text: 'Pimple', bar: 'bg-pink-500' };
    }
    if (norm.includes('dark spot')) {
      return { stroke: '#9333ea', fill: 'rgba(147, 51, 234, 0.25)', dot: '#a855f7', text: 'Dark Spot', bar: 'bg-purple-600' };
    }
    if (norm.includes('blackhead')) {
      return { stroke: '#0f172a', fill: 'rgba(15, 23, 42, 0.40)', dot: '#000000', text: 'Blackhead', bar: 'bg-slate-900' };
    }
    if (norm.includes('whitehead')) {
      return { stroke: '#8b5cf6', fill: 'rgba(255, 255, 255, 0.85)', dot: '#ffffff', text: 'Whitehead', bar: 'bg-violet-300' };
    }
    if (norm.includes('pigment')) {
      return { stroke: '#d97706', fill: 'rgba(217, 119, 6, 0.25)', dot: '#f59e0b', text: 'Pigmentation', bar: 'bg-amber-600' };
    }
    // Default Acne - Radiant Turquoise Cyan / Rose like reference
    return { stroke: '#06b6d4', fill: 'rgba(6, 182, 212, 0.25)', dot: '#22d3ee', text: 'Acne', bar: 'bg-cyan-500' };
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let isCancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';

    const renderOverlay = () => {
      if (isCancelled) return;
      canvas.width = img.naturalWidth || 600;
      canvas.height = img.naturalWidth > 0 ? img.naturalHeight : 600;

      const w = canvas.width;
      const h = canvas.height;

      // Draw base image
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);

      if (!landmarks || landmarks.length === 0) return;

      const toPx = (pt: LandmarkPoint) => ({
        x: pt.x * w,
        y: pt.y * h,
      });

      // 1. Draw highlighted region if active
      if (showRegionHighlight && selectedRegion) {
        const regionInfo = FACIAL_REGIONS.find((r) => r.key === selectedRegion);
        if (regionInfo) {
          ctx.save();
          ctx.fillStyle = 'rgba(244, 63, 94, 0.18)';
          ctx.strokeStyle = '#f43f5e';
          ctx.lineWidth = 2.5;

          const regionPoints = regionInfo.landmarkIndices
            .map((idx) => landmarks[idx])
            .filter(Boolean)
            .map(toPx);

          if (regionPoints.length > 2) {
            ctx.beginPath();
            ctx.moveTo(regionPoints[0].x, regionPoints[0].y);
            for (let i = 1; i < regionPoints.length; i++) {
              ctx.lineTo(regionPoints[i].x, regionPoints[i].y);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.shadowColor = '#f43f5e';
            ctx.shadowBlur = 12;
            ctx.stroke();
          }
          ctx.restore();
        }
      }

      // 2. Draw Contour lines
      if (showContours) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
        ctx.lineWidth = 1.5;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';

        const drawLoop = (indices: number[], color: string, strokeWidth = 1.5) => {
          ctx.strokeStyle = color;
          ctx.lineWidth = strokeWidth;
          ctx.beginPath();
          let started = false;
          for (const idx of indices) {
            const pt = landmarks[idx];
            if (!pt) continue;
            const { x, y } = toPx(pt);
            if (!started) {
              ctx.moveTo(x, y);
              started = true;
            } else {
              ctx.lineTo(x, y);
            }
          }
          ctx.stroke();
        };

        drawLoop(OVAL_CONTOUR_INDICES, 'rgba(244, 63, 94, 0.85)', 2);
        drawLoop(LEFT_EYE_INDICES, 'rgba(255, 255, 255, 0.9)', 1.5);
        drawLoop(RIGHT_EYE_INDICES, 'rgba(255, 255, 255, 0.9)', 1.5);
        drawLoop(LIPS_OUTER_INDICES, 'rgba(225, 29, 72, 0.85)', 2);
        ctx.restore();
      }

      // 3. Draw Landmark Points
      if (showPoints) {
        ctx.save();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.4)';
        ctx.lineWidth = 0.5;

        for (let i = 0; i < landmarks.length; i += 3) {
          const pt = landmarks[i];
          const { x, y } = toPx(pt);
          ctx.beginPath();
          ctx.arc(x, y, 1.8, 0, 2 * Math.PI);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }

      // 4. Draw Skin Detections
      if (skinDetections && skinDetections.length > 0) {
        if (detectionDisplayMode === 'target_pins') {
          // ===================================================================
          // REFERENCE DESIGN: Sleek Target Rings, Pinpoint Dots & Pointer Badge
          // ===================================================================
          ctx.save();

          // A. Draw all blemish target markers (Every detection gets a visible target ring)
          for (const det of skinDetections) {
            const rawCx = ((det.boxNormalized.xMin + det.boxNormalized.xMax) / 2) * w;
            const rawCy = ((det.boxNormalized.yMin + det.boxNormalized.yMax) / 2) * h;
            const bw = Math.abs(det.boxNormalized.xMax - det.boxNormalized.xMin) * w;
            const bh = Math.abs(det.boxNormalized.yMax - det.boxNormalized.yMin) * h;
            const baseRadius = Math.max(9, Math.min(Math.round(Math.max(bw, bh) * 0.45), 18));

            // Prevent target ring from clipping off image boundary
            const cx = Math.max(baseRadius + 4, Math.min(w - baseRadius - 4, rawCx));
            const cy = Math.max(baseRadius + 4, Math.min(h - baseRadius - 4, rawCy));

            const isCurrentActive = activeDetection?.id === det.id;
            const colors = getFeatureColors(det.className);

            // Subtle luminous backfill
            ctx.beginPath();
            ctx.arc(cx, cy, baseRadius, 0, 2 * Math.PI);
            ctx.fillStyle = colors.fill;
            ctx.fill();

            // Outer ring
            ctx.beginPath();
            ctx.arc(cx, cy, baseRadius, 0, 2 * Math.PI);
            ctx.lineWidth = isCurrentActive ? 3.0 : 2.0;
            ctx.strokeStyle = colors.stroke;
            ctx.shadowColor = colors.stroke;
            ctx.shadowBlur = isCurrentActive ? 8 : 4;
            ctx.stroke();

            // Concentric inner target ring
            ctx.beginPath();
            ctx.arc(cx, cy, Math.max(3.5, baseRadius * 0.48), 0, 2 * Math.PI);
            ctx.lineWidth = 1.0;
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
            ctx.stroke();

            // Inner target dot
            ctx.beginPath();
            ctx.arc(cx, cy, isCurrentActive ? 4.0 : 3.0, 0, 2 * Math.PI);
            ctx.fillStyle = colors.dot;
            ctx.fill();
            ctx.lineWidth = 1.0;
            ctx.strokeStyle = '#ffffff';
            ctx.stroke();

            // White accent ring for dark dots
            if (det.className.toLowerCase().includes('blackhead')) {
              ctx.beginPath();
              ctx.arc(cx, cy, baseRadius + 1.5, 0, 2 * Math.PI);
              ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
              ctx.lineWidth = 0.75;
              ctx.stroke();
            }
          }

          // B. Draw Highlighted Pin Marker and Callout Badge on active detection
          if (activeDetection) {
            const rawCx = ((activeDetection.boxNormalized.xMin + activeDetection.boxNormalized.xMax) / 2) * w;
            const rawCy = ((activeDetection.boxNormalized.yMin + activeDetection.boxNormalized.yMax) / 2) * h;
            const bw = Math.abs(activeDetection.boxNormalized.xMax - activeDetection.boxNormalized.xMin) * w;
            const bh = Math.abs(activeDetection.boxNormalized.yMax - activeDetection.boxNormalized.yMin) * h;
            const baseRadius = Math.max(9, Math.min(Math.round(Math.max(bw, bh) * 0.45), 18));

            const cx = Math.max(baseRadius + 4, Math.min(w - baseRadius - 4, rawCx));
            const cy = Math.max(baseRadius + 4, Math.min(h - baseRadius - 4, rawCy));

            const colors = getFeatureColors(activeDetection.className);
            const scoreNum = Math.round(activeDetection.confidence * 100);

            // Pulsed outer highlight halo around the active target ring
            const haloRadius = baseRadius + 6;
            ctx.beginPath();
            ctx.arc(cx, cy, haloRadius, 0, 2 * Math.PI);
            ctx.lineWidth = 2.0;
            ctx.strokeStyle = colors.stroke;
            ctx.shadowColor = colors.stroke;
            ctx.shadowBlur = 10;
            ctx.stroke();

            // Crosshair reticle ticks at 0, 90, 180, 270 degrees
            const tickLen = 4;
            const tickDist = haloRadius + 1;
            ctx.lineWidth = 2.0;
            ctx.strokeStyle = colors.stroke;
            ctx.beginPath();
            ctx.moveTo(cx, cy - tickDist);
            ctx.lineTo(cx, cy - tickDist - tickLen);
            ctx.moveTo(cx, cy + tickDist);
            ctx.lineTo(cx, cy + tickDist + tickLen);
            ctx.moveTo(cx - tickDist, cy);
            ctx.lineTo(cx - tickDist - tickLen, cy);
            ctx.moveTo(cx + tickDist, cy);
            ctx.lineTo(cx + tickDist + tickLen, cy);
            ctx.stroke();

            // Smart leader line and floating pill callout
            const dirX = cx < w * 0.5 ? -1 : 1;
            const dirY = cy < h * 0.22 ? 1 : -1;

            const kneeDistX = 36;
            const kneeDistY = 30;
            const kneeX = cx + dirX * kneeDistX;
            const kneeY = cy + dirY * kneeDistY;

            // Dimensions for compact pill badge
            const badgeW = 148;
            const badgeH = 28;
            const badgeR = 8;

            let badgeX = dirX > 0 ? kneeX + 8 : kneeX - badgeW - 8;
            let badgeY = kneeY - badgeH / 2;

            // Clamp badge strictly within canvas
            badgeX = Math.max(8, Math.min(w - badgeW - 8, badgeX));
            badgeY = Math.max(8, Math.min(h - badgeH - 8, badgeY));

            const lineAnchorX = dirX > 0 ? badgeX : badgeX + badgeW;
            const lineAnchorY = badgeY + badgeH / 2;

            // Connecting leader line
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(kneeX, kneeY);
            ctx.lineTo(lineAnchorX, lineAnchorY);
            ctx.lineWidth = 2.0;
            ctx.strokeStyle = '#6366f1';
            ctx.shadowColor = '#6366f1';
            ctx.shadowBlur = 6;
            ctx.stroke();

            // Floating pill badge background
            ctx.save();
            ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
            ctx.shadowBlur = 10;
            ctx.shadowOffsetY = 2;

            ctx.beginPath();
            ctx.roundRect(badgeX, badgeY, badgeW, badgeH, badgeR);
            ctx.fillStyle = '#ffffff';
            ctx.fill();

            ctx.lineWidth = 2.0;
            ctx.strokeStyle = colors.stroke;
            ctx.stroke();
            ctx.restore();

            // Content inside badge: Indicator dot, Class Name, Confidence %, and Zone
            ctx.save();
            // Indicator dot
            ctx.beginPath();
            ctx.arc(badgeX + 12, badgeY + badgeH / 2, 4, 0, 2 * Math.PI);
            ctx.fillStyle = colors.dot;
            ctx.fill();

            // Text
            ctx.fillStyle = '#0f172a';
            ctx.font = 'bold 11px sans-serif';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            const labelTitle = `${activeDetection.className} ${scoreNum}%`;
            ctx.fillText(labelTitle, badgeX + 22, badgeY + badgeH / 2 - (activeDetection.facialZone ? 5 : 0));

            if (activeDetection.facialZone) {
              ctx.font = '600 9px sans-serif';
              ctx.fillStyle = '#831843';
              ctx.fillText(activeDetection.facialZone, badgeX + 22, badgeY + badgeH / 2 + 7);
            }
            ctx.restore();
          }

          ctx.restore();
        } else {
          // ===================================================================
          // CLASSIC BOUNDING BOXES MODE
          // ===================================================================
          ctx.save();
          for (const det of skinDetections) {
            const x = det.boxNormalized.xMin * w;
            const y = det.boxNormalized.yMin * h;
            const bw = (det.boxNormalized.xMax - det.boxNormalized.xMin) * w;
            const bh = (det.boxNormalized.yMax - det.boxNormalized.yMin) * h;
            const colors = getFeatureColors(det.className);

            ctx.strokeStyle = colors.stroke;
            ctx.lineWidth = activeDetection?.id === det.id ? 3.5 : 2.0;
            ctx.strokeRect(x, y, bw, bh);

            ctx.fillStyle = colors.fill;
            ctx.fillRect(x, y, bw, bh);

            // Label badge with facial zone
            const zoneText = det.facialZone ? ` • ${det.facialZone}` : '';
            const label = `${det.className} ${(det.confidence * 100).toFixed(0)}%${zoneText}`;
            ctx.font = 'bold 12px sans-serif';
            const textMetrics = ctx.measureText(label);
            const textWidth = textMetrics.width;

            ctx.fillStyle = colors.stroke;
            ctx.fillRect(x, Math.max(0, y - 20), textWidth + 10, 20);

            ctx.fillStyle = '#ffffff';
            ctx.fillText(label, x + 5, Math.max(14, y - 6));
          }
          ctx.restore();
        }

        console.log(
          `[FaceMeshOverlay] Rendered ${skinDetections.length} skin detection markers (Mode: ${detectionDisplayMode}, Active: ${activeDetection?.id || 'none'}, Canvas: ${w}x${h})`
        );
      }
    };

    img.onload = renderOverlay;
    img.onerror = (err) => {
      if (isCancelled) return;
      console.error('[FaceMeshOverlay] Failed to load image from source:', imageSrc, err);
    };
    img.src = imageSrc;

    if (img.complete && img.naturalWidth > 0) {
      renderOverlay();
    }

    return () => {
      isCancelled = true;
    };
  }, [
    imageSrc,
    landmarks,
    selectedRegion,
    skinDetections,
    showContours,
    showPoints,
    showRegionHighlight,
    detectionDisplayMode,
    activeDetection,
  ]);

  // Handle click on canvas to select nearest detection or facial region
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const coords = calculateCanvasNormalizedClick(
      e.clientX,
      e.clientY,
      rect,
      canvas.width,
      canvas.height
    );

    if (!coords) return;
    const { clickX, clickY } = coords;

    // 1. Check if user clicked on or near a skin detection
    if (skinDetections && skinDetections.length > 0) {
      let closestDet: SkinDetectionItem | null = null;
      let minDistance = 0.08; // 8% normalized distance threshold

      for (const det of skinDetections) {
        const cx = (det.boxNormalized.xMin + det.boxNormalized.xMax) / 2;
        const cy = (det.boxNormalized.yMin + det.boxNormalized.yMax) / 2;

        const pad = 0.02; // Generous hit-test padding around blemish box
        const isInsideBox =
          clickX >= det.boxNormalized.xMin - pad &&
          clickX <= det.boxNormalized.xMax + pad &&
          clickY >= det.boxNormalized.yMin - pad &&
          clickY <= det.boxNormalized.yMax + pad;

        const dist = Math.hypot(cx - clickX, cy - clickY);

        if (isInsideBox) {
          if (dist < minDistance || closestDet === null) {
            minDistance = dist;
            closestDet = det;
          }
        } else if (dist < minDistance) {
          minDistance = dist;
          closestDet = det;
        }
      }

      if (closestDet) {
        onSelectDetection?.(closestDet.id);
        if (closestDet.facialZone && onSelectRegion) {
          const matchingRegion = findNearestFacialRegion(
            {
              x: (closestDet.boxNormalized.xMin + closestDet.boxNormalized.xMax) / 2,
              y: (closestDet.boxNormalized.yMin + closestDet.boxNormalized.yMax) / 2,
            },
            landmarks
          );
          onSelectRegion(matchingRegion);
        }
        return;
      }
    }

    // 2. If no blemish was clicked, inspect the clicked facial region
    if (onSelectRegion && landmarks && landmarks.length > 0) {
      const regionKey = findNearestFacialRegion({ x: clickX, y: clickY }, landmarks);
      onSelectRegion(regionKey);
    }
  };

  // Unique detected classes for the side legend bar
  const detectedClasses = useMemo(() => {
    const map = new Map<string, number>();
    for (const d of skinDetections) {
      map.set(d.className, (map.get(d.className) || 0) + 1);
    }
    return Array.from(map.entries());
  }, [skinDetections]);

  return (
    <div className="relative flex flex-col items-center w-full">
      {/* Canvas Viewport - Large & Prominent */}
      <div
        ref={containerRef}
        className="relative w-full max-w-2xl mx-auto rounded-[2rem] overflow-hidden ss-card border border-[#F0ECFA] bg-gradient-to-b from-[#25223C] to-[#1A182B] flex items-center justify-center group"
      >
        <canvas
          ref={canvasRef}
          onClick={handleCanvasClick}
          className="w-full h-auto object-contain block max-h-[640px] cursor-crosshair"
          title="Click on any skin feature marker to pinpoint its location and score"
        />

        {/* Floating Region Focus Badge */}
        {selectedRegion && (
          <div className="absolute top-3.5 left-3.5 bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-[#EDE7FF] text-xs font-bold text-[#2E2A4A] shadow-sm flex items-center gap-2 z-10 pointer-events-none">
            <span className="w-2 h-2 rounded-full bg-[#7C69C9] animate-pulse" />
            <span>Focus: {FACIAL_REGIONS.find((r) => r.key === selectedRegion)?.label}</span>
          </div>
        )}

        {/* Reference-Style Vertical Legend Bar (Top-Right of Image) */}
        {skinDetections.length > 0 && (
          <div className="absolute top-3.5 right-3.5 bg-white/90 hover:bg-white/98 backdrop-blur-md rounded-2xl p-2.5 shadow-md border border-[#F0ECFA] flex flex-col gap-1.5 z-10 text-[11px] font-bold text-[#2E2A4A] pointer-events-none transition-all">
            <div className="text-[10px] uppercase tracking-wider text-[#6D5BBA] font-extrabold pb-1 border-b border-[#F0ECFA]">
              Skin Key ({skinDetections.length})
            </div>
            {detectedClasses.map(([cls, count]) => {
              const colors = getFeatureColors(cls);
              return (
                <div key={cls} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2.5 h-2.5 rounded-full ${colors.bar} shadow-2xs`} />
                    <span className="text-[11px] font-semibold text-[#2E2A4A]">{cls}</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#EDE7FF] text-[#5B4B9E] font-extrabold border border-[#E0D5F7]">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* Bottom Helper Bar on Canvas */}
        <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 w-[92%] max-w-lg bg-white/95 backdrop-blur-md px-4 py-2 rounded-full border border-[#F0ECFA] text-xs text-[#2E2A4A] shadow-md flex items-center justify-between z-10 pointer-events-none">
          {activeDetection ? (
            <div className="flex items-center gap-2">
              <span className="p-1 rounded-full bg-[#EDE7FF] text-[#6D5BBA]">
                <MapPin className="w-3.5 h-3.5" />
              </span>
              <div>
                <span className="font-extrabold text-[#5B4B9E]">
                  {activeDetection.className} ({Math.round(activeDetection.confidence * 100)}%):
                </span>{' '}
                <span className="font-semibold text-[#2E2A4A]">
                  {activeDetection.facialZone || 'Detected Region'}
                </span>
              </div>
            </div>
          ) : selectedRegion ? (
            <div className="flex items-center gap-2">
              <span className="p-1 rounded-full bg-[#E4F0DF] text-[#4E7A49]">
                <MapPin className="w-3.5 h-3.5" />
              </span>
              <div>
                <span className="font-extrabold text-[#25421F]">Zone Inspected:</span>{' '}
                <span className="font-semibold text-[#2E2A4A]">
                  {FACIAL_REGIONS.find((r) => r.key === selectedRegion)?.label || 'Facial Zone'}
                </span>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-[#5A576E]">
              <Sparkles className="w-3.5 h-3.5 text-[#7C69C9]" />
              <span>Interactive 478-Point Face Mesh</span>
            </div>
          )}
          <span className="text-[11px] text-[#5A576E] italic hidden sm:inline">
            Click any spot to pinpoint
          </span>
        </div>
      </div>

      {/* Layer Controls Toolbar */}
      <div className="mt-4 w-full max-w-2xl flex flex-wrap items-center justify-between gap-2.5 px-1 text-xs text-[#5A576E]">
        {/* Visualization Mode Pill Toggles */}
        <div className="flex items-center gap-1 bg-[#F6F3FF] p-1 rounded-full border border-[#E8E1F8]">
          <button
            onClick={() => setDetectionDisplayMode('target_pins')}
            className={`px-3 py-1 rounded-full font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              detectionDisplayMode === 'target_pins'
                ? 'bg-white text-[#5B4B9E] shadow-2xs border border-[#E8E1F8]'
                : 'text-[#5A576E] hover:text-[#5B4B9E]'
            }`}
          >
            <Target className="w-3.5 h-3.5 text-[#7C69C9]" />
            <span>Target Rings & Pin</span>
          </button>

          <button
            onClick={() => setDetectionDisplayMode('boxes')}
            className={`px-3 py-1 rounded-full font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              detectionDisplayMode === 'boxes'
                ? 'bg-white text-[#5B4B9E] shadow-2xs border border-[#E8E1F8]'
                : 'text-[#5A576E] hover:text-[#5B4B9E]'
            }`}
          >
            <Box className="w-3.5 h-3.5 text-[#7C69C9]" />
            <span>Bounding Boxes</span>
          </button>
        </div>

        {/* Anatomical Overlays */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setShowContours(!showContours)}
            className={`px-3 py-1 rounded-full border transition-all cursor-pointer flex items-center gap-1 text-xs font-bold ${
              showContours
                ? 'bg-[#EDE7FF] border-[#C5B6EE] text-[#5B4B9E] shadow-2xs'
                : 'bg-white border-[#F0ECFA] text-[#5A576E] hover:text-[#5B4B9E]'
            }`}
          >
            {showContours && <Check className="w-3 h-3 text-[#7C69C9]" />}
            <span>Contours</span>
          </button>

          <button
            onClick={() => setShowPoints(!showPoints)}
            className={`px-3 py-1 rounded-full border transition-all cursor-pointer flex items-center gap-1 text-xs font-bold ${
              showPoints
                ? 'bg-[#EDE7FF] border-[#C5B6EE] text-[#5B4B9E] shadow-2xs'
                : 'bg-white border-[#F0ECFA] text-[#5A576E] hover:text-[#5B4B9E]'
            }`}
          >
            {showPoints && <Check className="w-3 h-3 text-[#7C69C9]" />}
            <span>Landmarks</span>
          </button>

          <button
            onClick={() => setShowRegionHighlight(!showRegionHighlight)}
            className={`px-3 py-1 rounded-full border transition-all cursor-pointer flex items-center gap-1 text-xs font-bold ${
              showRegionHighlight
                ? 'bg-[#E4F0DF] border-[#A9C7A1] text-[#25421F] shadow-2xs'
                : 'bg-white border-[#F0ECFA] text-[#5A576E] hover:text-[#25421F]'
            }`}
          >
            {showRegionHighlight && <Check className="w-3 h-3 text-[#4E7A49]" />}
            <span>Zone Highlight</span>
          </button>
        </div>
      </div>
    </div>
  );
};
