import React from 'react';
import { FacialRegionKey } from '../../types/analysis';
import { FACIAL_REGIONS } from './landmarks';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Compass, Info, CheckCircle2 } from 'lucide-react';

export interface RegionSelectorProps {
  selectedRegion: FacialRegionKey | null;
  onSelectRegion: (region: FacialRegionKey | null) => void;
}

export const RegionSelector: React.FC<RegionSelectorProps> = ({
  selectedRegion,
  onSelectRegion,
}) => {
  const currentRegion = FACIAL_REGIONS.find((r) => r.key === selectedRegion);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-extrabold text-[#2E2A4A] uppercase tracking-wider">
          <Compass className="w-4 h-4 text-[#7C69C9]" />
          <span>Interactive Face Regions</span>
        </div>
        {selectedRegion && (
          <button
            onClick={() => onSelectRegion(null)}
            className="text-xs font-bold text-[#7C69C9] hover:text-[#5B4B9E] transition-colors cursor-pointer"
          >
            Clear Selection
          </button>
        )}
      </div>

      {/* Region Buttons Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {FACIAL_REGIONS.map((region) => {
          const isSelected = selectedRegion === region.key;
          return (
            <button
              key={region.key}
              onClick={() => onSelectRegion(isSelected ? null : region.key)}
              className={`p-3 rounded-2xl text-left border text-xs transition-all cursor-pointer flex flex-col justify-between gap-1 ${
                isSelected
                  ? 'bg-[#7C69C9] text-white border-[#6D5BBA] shadow-sm shadow-[#7C69C9]/25 scale-[1.02]'
                  : 'bg-white text-[#2E2A4A] border-[#F0ECFA] hover:bg-[#F6F3FF] hover:border-[#D4C8FA]'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span className="font-extrabold">{region.label}</span>
                {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
              </div>
              <span className={`text-[10px] font-medium ${isSelected ? 'text-white/85' : 'text-[#5A576E]'}`}>
                {region.landmarkIndices.length} points
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Region Detailed Card */}
      {currentRegion ? (
        <div className="ss-card bg-white rounded-2xl p-4 sm:p-5 border border-[#F0ECFA] space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-extrabold text-[#2E2A4A] uppercase tracking-wider flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#7C69C9]" />
              {currentRegion.label} Details
            </h4>
            <span className="px-3 py-1 rounded-full bg-[#EDE7FF] text-[#5B4B9E] text-[11px] font-bold">
              Highlighted on Canvas ✨
            </span>
          </div>
          <p className="text-xs text-[#5A576E] leading-relaxed">
            {currentRegion.description}
          </p>
          <div className="flex items-start gap-2.5 text-xs text-[#3F6B3A] bg-[#F3F8F1] p-3 rounded-xl border border-[#DDEBD8]">
            <Info className="w-4 h-4 text-[#4E7A49] shrink-0 mt-0.5" />
            <span>
              <strong className="text-[#25421F]">Cosmetic Observation:</strong> {currentRegion.skincareObservation}
            </span>
          </div>
        </div>
      ) : (
        <p className="text-xs text-[#5A576E] text-center py-3 bg-[#F8F6FF]/70 rounded-2xl border border-dashed border-[#E0D5F7]">
          Click any facial zone above to highlight its anatomical boundary on the portrait canvas ✨
        </p>
      )}
    </div>
  );
};
