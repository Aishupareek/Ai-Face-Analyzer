import React, { useState, useMemo, useEffect } from 'react';
import { SkinAnalysisResult, LandmarkPoint } from '../../types/analysis';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { mapDetectionToFacialZone } from './facialZoneMapper';
import {
  Sparkles,
  AlertCircle,
  Info,
  ExternalLink,
  ShieldAlert,
  Cpu,
  MapPin,
  Target,
  Sparkle,
  Sliders,
  ChevronDown,
} from 'lucide-react';

export interface SkinDetectionsCardProps {
  skinAnalysis: SkinAnalysisResult;
  landmarks?: LandmarkPoint[];
  selectedDetectionId?: string | null;
  onSelectDetection?: (id: string | null) => void;
  minConfidenceFilter?: number;
  onChangeConfidenceFilter?: (val: number) => void;
  onOpenColabGuide?: () => void;
}

export const SkinDetectionsCard: React.FC<SkinDetectionsCardProps> = ({
  skinAnalysis,
  landmarks,
  selectedDetectionId,
  onSelectDetection,
  minConfidenceFilter,
  onChangeConfidenceFilter,
  onOpenColabGuide,
}) => {
  const {
    isConfigured,
    statusState,
    statusMessage,
    detections: rawDetections,
    totalDetections,
    dominantFeature,
    modelVersion,
    inferenceTimeMs,
    device,
    qualityAssessment,
  } = skinAnalysis;

  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  // Enrich detections with facial zone locations dynamically using landmarks if missing
  const detections = useMemo(() => {
    const threshold = minConfidenceFilter !== undefined ? minConfidenceFilter : 0.10;
    return rawDetections
      .filter((d) => d.confidence >= threshold)
      .map((det) => {
        if (det.facialZone) return det;
        const zoneInfo = mapDetectionToFacialZone(det.boxNormalized, landmarks);
        return {
          ...det,
          facialZone: zoneInfo.zoneName,
          zoneDescription: zoneInfo.zoneDescription,
          zoneObservation: zoneInfo.zoneObservation,
        };
      });
  }, [rawDetections, landmarks, minConfidenceFilter]);

  // Group detections by class name into visually structured categories
  const groupedDetections = useMemo(() => {
    const map = new Map<string, typeof detections>();
    for (const d of detections) {
      const list = map.get(d.className) || [];
      list.push(d);
      map.set(d.className, list);
    }
    return Array.from(map.entries()).sort((a, b) => b[1].length - a[1].length);
  }, [detections]);

  // Aggregate facial zone counts
  const zoneBreakdown = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const d of detections) {
      const zone = d.facialZone || 'Facial Zone';
      counts[zone] = (counts[zone] || 0) + 1;
    }
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [detections]);

  // If a detection is selected from canvas, auto-expand if outside top preview
  useEffect(() => {
    if (selectedDetectionId) {
      const idx = detections.findIndex((d) => d.id === selectedDetectionId);
      if (idx >= 4) {
        setIsExpanded(true);
      }
    }
  }, [selectedDetectionId, detections]);

  // Smooth-scroll selected detection card into view when clicked on canvas or list
  useEffect(() => {
    if (!selectedDetectionId) return;
    const el = document.getElementById(`detection-card-${selectedDetectionId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [selectedDetectionId, isExpanded]);

  const getClassTheme = (className: string) => {
    const norm = className.toLowerCase();
    if (norm.includes('scar')) {
      return { dot: 'bg-orange-500', text: 'text-orange-700', border: 'border-orange-200', bg: 'bg-orange-50/40', badge: 'bg-orange-100 text-orange-800' };
    }
    if (norm.includes('pimple')) {
      return { dot: 'bg-rose-500', text: 'text-rose-700', border: 'border-rose-200', bg: 'bg-rose-50/40', badge: 'bg-rose-100 text-rose-800' };
    }
    if (norm.includes('dark spot')) {
      return { dot: 'bg-[#7C69C9]', text: 'text-[#5B4B9E]', border: 'border-[#E8E1F8]', bg: 'bg-[#F8F6FF]', badge: 'bg-[#EDE7FF] text-[#5B4B9E]' };
    }
    if (norm.includes('blackhead')) {
      return { dot: 'bg-slate-800', text: 'text-slate-800', border: 'border-slate-200', bg: 'bg-slate-50/50', badge: 'bg-slate-100 text-slate-800' };
    }
    if (norm.includes('whitehead')) {
      return { dot: 'bg-purple-500', text: 'text-purple-700', border: 'border-purple-200', bg: 'bg-purple-50/40', badge: 'bg-purple-100 text-purple-800' };
    }
    if (norm.includes('pigment')) {
      return { dot: 'bg-amber-500', text: 'text-amber-800', border: 'border-amber-200', bg: 'bg-amber-50/40', badge: 'bg-amber-100 text-amber-800' };
    }
    // Acne
    return { dot: 'bg-sky-600', text: 'text-sky-700', border: 'border-sky-200', bg: 'bg-sky-50/40', badge: 'bg-sky-100 text-sky-800' };
  };

  const displayedDetections = isExpanded ? detections : detections.slice(0, 4);

  if (!isConfigured) {
    return (
      <div className="ss-card bg-white rounded-[2rem] p-5 sm:p-6 border border-[#F0ECFA] space-y-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-2xl bg-[#EDE7FF] text-[#6D5BBA] shrink-0 shadow-xs">
            <Cpu className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-extrabold text-lg text-[#2E2A4A]">
                AI Skin-Feature Detector ({statusState || 'Model Unconfigured'})
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 text-xs font-bold border border-amber-200">
                No Weights File
              </span>
            </div>
            <p className="text-xs text-[#5A576E] leading-relaxed">
              {statusMessage ||
                'To preserve scientific honesty, AI Face Analyzer never generates simulated skin detections. Live bounding-box inference requires YOLOv8 weights trained on a legally licensed dataset.'}
            </p>
          </div>
        </div>

        <div className="p-3.5 bg-[#F8F6FF] rounded-2xl border border-[#F0ECFA] text-xs text-[#5A576E] space-y-2">
          <div className="font-bold text-[#2E2A4A] flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-[#7C69C9]" />
            <span>Target Skin Features Detected by Model:</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {['Acne', 'Pimples', 'Dark spots', 'Blackheads', 'Whiteheads', 'Acne scars', 'Pigmentation'].map((cls) => (
              <span
                key={cls}
                className="px-2.5 py-0.5 rounded-full bg-white text-[#5B4B9E] border border-[#E8E1F8] text-[11px] font-bold shadow-2xs"
              >
                {cls}
              </span>
            ))}
          </div>
        </div>

        {onOpenColabGuide && (
          <div className="flex justify-end pt-1">
            <Button
              variant="outline"
              size="sm"
              onClick={onOpenColabGuide}
              rightIcon={<ExternalLink className="w-3.5 h-3.5" />}
            >
              View Google Colab Training Guide
            </Button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="ss-card bg-white rounded-[2rem] p-5 sm:p-6 border border-[#F0ECFA] space-y-5">
      {/* 1. COMPACT HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-[#F0ECFA]">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-lg font-extrabold text-[#2E2A4A]">Visible Skin Features</h3>
          <span className="px-2.5 py-0.5 rounded-full bg-[#E4F0DF] text-[#4E7A49] text-xs font-bold border border-[#C9DCC2] flex items-center gap-1.5 shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
            YOLO Active ({device?.toUpperCase() || 'CPU'}) • {statusState || 'Model Ready'}
          </span>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto bg-[#F6F3FF] px-3 py-1 rounded-full border border-[#E8E1F8] text-xs font-bold text-[#2E2A4A]">
          <span>{detections.length} Detections</span>
          {inferenceTimeMs && (
            <>
              <span className="text-[#C5B6EE]">•</span>
              <span className="text-xs text-[#7C69C9] font-mono">{inferenceTimeMs}ms</span>
            </>
          )}
        </div>
      </div>

      {/* 2. COMPACT DETECTION SENSITIVITY CONTROLS */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-2xl bg-[#F8F6FF] border border-[#F0ECFA] text-xs">
        <div className="flex items-center gap-1.5 font-bold text-[#2E2A4A]">
          <Sliders className="w-3.5 h-3.5 text-[#7C69C9]" />
          <span>Sensitivity:</span>
        </div>

        <div className="flex items-center gap-1">
          {[
            { label: '🌸 10% Ultra', val: 0.10, desc: 'Uncovers all subtle blemishes & blackheads' },
            { label: '✨ 15% Balanced', val: 0.15, desc: 'Balanced multi-zone scan' },
            { label: '🎯 30% Major', val: 0.30, desc: 'Prominent blemishes only' },
          ].map((opt) => {
            const isActive = Math.abs((minConfidenceFilter ?? 0.10) - opt.val) < 0.04;
            return (
              <button
                key={opt.val}
                type="button"
                onClick={() => onChangeConfidenceFilter?.(opt.val)}
                title={opt.desc}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#7C69C9] text-white shadow-xs'
                    : 'bg-white border border-[#F0ECFA] text-[#5A576E] hover:text-[#2E2A4A]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. SKIN CONCERN BREAKDOWN (COMPACT GRID) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wider text-[#2E2A4A]">
          <span>Skin Concern Breakdown</span>
          <span className="text-[11px] font-normal text-[#5A576E]">{groupedDetections.length} Categories</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {groupedDetections.map(([cls, items]) => {
            const theme = getClassTheme(cls);
            return (
              <div
                key={cls}
                className="p-2.5 rounded-xl bg-white border border-[#F0ECFA] hover:border-[#D4C8FA] transition-all flex items-center justify-between shadow-2xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`w-2 h-2 rounded-full ${theme.dot} shrink-0`} />
                  <span className="text-xs font-bold text-[#2E2A4A] truncate">{cls}</span>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-[#EDE7FF] text-[#5B4B9E] font-extrabold text-[11px] shrink-0 ml-1.5">
                  {items.length}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. FACIAL ZONE DISTRIBUTION */}
      {zoneBreakdown.length > 0 && (
        <div className="space-y-2">
          <div className="text-xs font-extrabold text-[#2E2A4A] uppercase tracking-wider flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#7C69C9]" />
            <span>Facial Zone Distribution</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {zoneBreakdown.map(([zone, count], idx) => {
              const isSage = idx % 2 === 1;
              return (
                <div
                  key={zone}
                  className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-1.5 shadow-2xs ${
                    isSage
                      ? 'bg-[#E4F0DF] text-[#25421F] border-[#C9DCC2]'
                      : 'bg-[#F6F3FF] text-[#2E2A4A] border-[#E8E1F8]'
                  }`}
                >
                  <span>{zone}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                      isSage ? 'bg-white/80 text-[#25421F]' : 'bg-[#EDE7FF] text-[#5B4B9E]'
                    }`}
                  >
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. INDIVIDUAL DETECTIONS: PREVIEW + EXPANDABLE DASHBOARD */}
      {detections.length > 0 ? (
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wider text-[#2E2A4A]">
            <span>Individual Detections ({displayedDetections.length} of {detections.length})</span>
            <span className="text-[11px] font-normal text-[#5A576E]">Click to pinpoint on face</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {displayedDetections.map((d) => {
              const theme = getClassTheme(d.className);
              const isSelected = selectedDetectionId === d.id;

              return (
                <div
                  key={d.id}
                  id={`detection-card-${d.id}`}
                  onClick={() => onSelectDetection?.(d.id)}
                  className={`p-2.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                    isSelected
                      ? 'border-[#7C69C9] bg-[#F8F6FF] ring-2 ring-[#7C69C9] shadow-sm'
                      : 'bg-white border-[#F0ECFA] hover:border-[#D4C8FA]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className={`w-2 h-2 rounded-full ${theme.dot} shrink-0`} />
                      <span className="text-xs font-bold text-[#2E2A4A] truncate">{d.className}</span>
                      <span className="text-[10px] font-medium text-[#5B4B9E] bg-[#F6F3FF] px-2 py-0.2 rounded-full border border-[#E8E1F8] shrink-0">
                        {d.facialZone || 'Face Surface'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {isSelected && (
                        <span className="px-1.5 py-0.2 rounded-full bg-[#7C69C9] text-white font-bold text-[9px]">
                          Inspecting ✨
                        </span>
                      )}
                      <span className={`text-xs font-extrabold ${theme.text}`}>
                        {(d.confidence * 100).toFixed(0)}%
                      </span>
                    </div>
                  </div>

                  {d.zoneObservation && isSelected && (
                    <div className="text-[11px] text-[#3F6B3A] bg-[#F3F8F1] px-2 py-1 rounded-lg border border-[#DDEBD8] leading-tight">
                      💡 {d.zoneObservation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {detections.length > 4 && (
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="w-full py-2 rounded-xl bg-[#F6F3FF] hover:bg-[#EDE7FF] text-[#5B4B9E] text-xs font-bold flex items-center justify-center gap-1.5 transition-all border border-[#E8E1F8] cursor-pointer"
            >
              <span>{isExpanded ? 'Show less' : `View all ${detections.length} detections`}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  isExpanded ? 'rotate-180' : ''
                }`}
              />
            </button>
          )}
        </div>
      ) : (
        <div className="py-6 text-center bg-[#F8F6FF] rounded-2xl border border-dashed border-[#E0D5F7] space-y-1">
          <Sparkles className="w-5 h-5 text-[#7C69C9] mx-auto opacity-75" />
          <p className="text-xs font-bold text-[#2E2A4A]">Clear Complexion – No Supported Features Detected</p>
          <p className="text-xs text-[#5A576E] max-w-sm mx-auto">
            No visible skin spots, acne, blackheads, whiteheads, or blemishes exceeded cutoff ({modelVersion || 'YOLOv8'}).
          </p>
        </div>
      )}

      {/* 6. COMPACT CAVEATS & DISCLAIMER */}
      {qualityAssessment && qualityAssessment.warnings.length > 0 && (
        <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start gap-2">
          <AlertCircle className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
          <div className="leading-snug">
            <span className="font-bold text-amber-950">Lighting/Pose: </span>
            <span>{qualityAssessment.warnings.join(' • ')}</span>
          </div>
        </div>
      )}

      <div className="pt-2 border-t border-[#F0ECFA] text-[11px] text-[#5A576E] flex items-center gap-1.5">
        <ShieldAlert className="w-3.5 h-3.5 text-[#7C69C9] shrink-0" />
        <span>Cosmetic awareness model only; not a medical diagnosis.</span>
      </div>
    </div>
  );
};
