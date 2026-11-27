import React, { useState, useMemo } from 'react';
import { FullAnalysisRecord, FacialRegionKey } from '../types/analysis';
import { FaceMeshOverlay } from '../features/face-analysis/FaceMeshOverlay';
import { FaceShapeCard } from '../features/face-analysis/FaceShapeCard';
import { RegionSelector } from '../features/face-analysis/RegionSelector';
import { SkinDetectionsCard } from '../features/skin-analysis/SkinDetectionsCard';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { exportAnalysisAsJson, printAnalysisReport } from '../services/reportGenerator';
import {
  Download,
  Printer,
  RotateCcw,
  Sparkles,
  Calendar,
  Layers,
  History,
  Share2,
} from 'lucide-react';

export interface ResultsPageProps {
  record: FullAnalysisRecord;
  imageSrc: string;
  onNewAnalysis: () => void;
  onNavigateHistory: () => void;
  onOpenColabGuide?: () => void;
}

export const ResultsPage: React.FC<ResultsPageProps> = ({
  record,
  imageSrc,
  onNewAnalysis,
  onNavigateHistory,
  onOpenColabGuide,
}) => {
  const [selectedRegion, setSelectedRegion] = useState<FacialRegionKey | null>(null);
  const [selectedDetectionId, setSelectedDetectionId] = useState<string | null>(null);
  const [minConfidenceFilter, setMinConfidenceFilter] = useState<number>(0.10);

  const filteredDetections = useMemo(() => {
    const threshold = minConfidenceFilter ?? 0.10;
    return record.skinAnalysis.detections.filter((d) => d.confidence >= threshold);
  }, [record.skinAnalysis.detections, minConfidenceFilter]);

  React.useEffect(() => {
    console.log(
      `[ResultsPage] Displaying scan: ${record.id} | Detections total: ${record.skinAnalysis.detections.length} | Displayed (>= ${(minConfidenceFilter ?? 0.10) * 100}%): ${filteredDetections.length}`
    );
  }, [record.id, record.skinAnalysis.detections.length, minConfidenceFilter, filteredDetections.length]);

  const formattedDate = new Date(record.timestamp).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="ss max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      {/* Results Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-[#F0ECFA]">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#EDE7FF] text-[#6D5BBA] text-xs font-extrabold shadow-2xs">
              <Sparkles className="w-3.5 h-3.5" />
              <span>SkinSense Scan Complete</span>
            </span>
            <span className="text-xs text-[#5A576E] flex items-center gap-1.5 bg-[#F6F3FF] px-3 py-1 rounded-full border border-[#E8E1F8]">
              <Calendar className="w-3.5 h-3.5 text-[#7C69C9]" />
              {formattedDate}
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#2E2A4A] tracking-tight mt-2.5">
            Facial Geometry & Skin Insights
          </h1>
          <p className="text-xs sm:text-sm text-[#5A576E] mt-1.5 max-w-2xl leading-relaxed">
            High-precision 478-point facial mesh, anthropometric contour analysis, and computer vision dermatological detection.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5 self-start md:self-center">
          <Button
            variant="outline"
            size="sm"
            onClick={() => exportAnalysisAsJson(record)}
            leftIcon={<Download className="w-3.5 h-3.5 text-[#7C69C9]" />}
          >
            Export JSON
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => printAnalysisReport(record)}
            leftIcon={<Printer className="w-3.5 h-3.5 text-[#7C69C9]" />}
          >
            Print / PDF Report
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={onNavigateHistory}
            leftIcon={<History className="w-3.5 h-3.5 text-[#4E7A49]" />}
          >
            Saved History
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={onNewAnalysis}
            leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
          >
            New Scan ✨
          </Button>
        </div>
      </div>

      {/* Main Analysis Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left Column: Interactive Canvas, Region Selector, and Visible Skin Features */}
        <div className="lg:col-span-6 space-y-8">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold text-[#2E2A4A] uppercase tracking-wider flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#7C69C9]" />
                <span>478-Point Landmark Mesh & Overlays</span>
              </h3>
              <span className="text-[11px] font-medium text-[#7C69C9] bg-[#EDE7FF] px-2.5 py-0.5 rounded-full">
                Interactive Canvas
              </span>
            </div>
            <FaceMeshOverlay
              imageSrc={imageSrc}
              landmarks={record.facialLandmarks}
              selectedRegion={selectedRegion}
              onSelectRegion={setSelectedRegion}
              skinDetections={filteredDetections}
              selectedDetectionId={selectedDetectionId}
              onSelectDetection={setSelectedDetectionId}
            />
          </div>

          {/* Interactive Region Selector */}
          <RegionSelector
            selectedRegion={selectedRegion}
            onSelectRegion={setSelectedRegion}
          />

          {/* Visible Skin Features Detections (Directly Below Interactive Face Regions) */}
          <SkinDetectionsCard
            skinAnalysis={record.skinAnalysis}
            landmarks={record.facialLandmarks}
            selectedDetectionId={selectedDetectionId}
            onSelectDetection={setSelectedDetectionId}
            minConfidenceFilter={minConfidenceFilter}
            onChangeConfidenceFilter={setMinConfidenceFilter}
            onOpenColabGuide={onOpenColabGuide}
          />
        </div>

        {/* Right Column: Morphology Card */}
        <div className="lg:col-span-6 space-y-8">
          {/* Face Shape Morphology */}
          <FaceShapeCard faceShape={record.faceShape} />
        </div>
      </div>

      {/* Non-Medical Disclaimer */}
      <div className="pt-6">
        <DisclaimerBanner />
      </div>
    </div>
  );
};
