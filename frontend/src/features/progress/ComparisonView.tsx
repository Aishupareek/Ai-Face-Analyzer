import React from 'react';
import { HistoryItem } from '../../types/history';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { ArrowLeftRight, X, AlertCircle } from 'lucide-react';

export interface ComparisonViewProps {
  itemA: HistoryItem;
  itemB: HistoryItem;
  onClose: () => void;
}

export const ComparisonView: React.FC<ComparisonViewProps> = ({ itemA, itemB, onClose }) => {
  const diffFeatures = itemB.detectedFeaturesCount - itemA.detectedFeaturesCount;
  const diffRatio = itemB.lengthToWidthRatio - itemA.lengthToWidthRatio;

  return (
    <Card variant="default" padding="lg" className="space-y-6 border-pink-200 shadow-lg shadow-pink-500/10">
      <div className="flex items-center justify-between pb-3 border-b border-pink-200">
        <div className="flex items-center gap-2">
          <ArrowLeftRight className="w-5 h-5 text-pink-500" />
          <h3 className="font-serif font-bold text-lg text-[#2e1026]">
            Side-by-Side Analysis Comparison
          </h3>
        </div>
        <Button variant="ghost" size="sm" onClick={onClose} leftIcon={<X className="w-4 h-4" />}>
          Close Comparison
        </Button>
      </div>

      {/* Two column comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Record A */}
        <div className="p-4 rounded-xl bg-pink-50/35 border border-pink-200 space-y-3">
          <div className="flex items-center justify-between">
            <Badge variant="neutral" size="sm">Baseline (Session A)</Badge>
            <span className="text-xs text-[#7e5270]">{itemA.dateFormatted}</span>
          </div>

          <div>
            <div className="text-xs text-[#7e5270]">Estimated Shape</div>
            <div className="text-xl font-bold text-[#2e1026]">{itemA.faceShape}</div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2 bg-white/90 rounded-lg border border-pink-200/80">
              <span className="text-[#7e5270] block">Length/Width:</span>
              <span className="font-bold text-[#2e1026]">{itemA.lengthToWidthRatio.toFixed(2)}x</span>
            </div>
            <div className="p-2 bg-white/90 rounded-lg border border-pink-200/80">
              <span className="text-[#7e5270] block">Jaw/Cheek:</span>
              <span className="font-bold text-[#2e1026]">{itemA.jawToCheekRatio.toFixed(2)}x</span>
            </div>
          </div>

          <div className="p-2.5 bg-white/90 rounded-lg border border-pink-200/80 flex items-center justify-between text-xs">
            <span className="text-[#7e5270]">Detected Skin Spots:</span>
            <span className="font-bold text-pink-600">{itemA.detectedFeaturesCount}</span>
          </div>

          {itemA.notes && (
            <div className="text-xs text-[#7e5270] bg-white/80 p-2 rounded-lg border border-pink-200/60">
              <strong className="text-[#2e1026]">Capture Notes:</strong> {itemA.notes}
            </div>
          )}
        </div>

        {/* Record B */}
        <div className="p-4 rounded-xl bg-purple-50/35 border border-purple-200/70 space-y-3">
          <div className="flex items-center justify-between">
            <Badge variant="purple" size="sm">Comparison (Session B)</Badge>
            <span className="text-xs text-[#7e5270]">{itemB.dateFormatted}</span>
          </div>

          <div>
            <div className="text-xs text-[#7e5270]">Estimated Shape</div>
            <div className="text-xl font-bold text-[#2e1026]">{itemB.faceShape}</div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2 bg-white/90 rounded-lg border border-purple-200/60">
              <span className="text-[#7e5270] block">Length/Width:</span>
              <span className="font-bold text-[#2e1026]">
                {itemB.lengthToWidthRatio.toFixed(2)}x ({diffRatio >= 0 ? `+${diffRatio.toFixed(2)}` : diffRatio.toFixed(2)})
              </span>
            </div>
            <div className="p-2 bg-white/90 rounded-lg border border-purple-200/60">
              <span className="text-[#7e5270] block">Jaw/Cheek:</span>
              <span className="font-bold text-[#2e1026]">{itemB.jawToCheekRatio.toFixed(2)}x</span>
            </div>
          </div>

          <div className="p-2.5 bg-white/90 rounded-lg border border-purple-200/60 flex items-center justify-between text-xs">
            <span className="text-[#7e5270]">Detected Skin Spots:</span>
            <span className="font-bold text-fuchsia-600">
              {itemB.detectedFeaturesCount} ({diffFeatures >= 0 ? `+${diffFeatures}` : diffFeatures})
            </span>
          </div>

          {itemB.notes && (
            <div className="text-xs text-[#7e5270] bg-white/80 p-2 rounded-lg border border-purple-200/60">
              <strong className="text-[#2e1026]">Capture Notes:</strong> {itemB.notes}
            </div>
          )}
        </div>
      </div>

      {/* Objective Conditions Warning */}
      <div className="p-3.5 bg-pink-50/70 border border-pink-200 rounded-xl flex items-start gap-2 text-xs text-[#7e5270]">
        <AlertCircle className="w-4 h-4 text-pink-500 shrink-0 mt-0.5" />
        <span>
          <strong className="text-[#2e1026]">Comparison Context:</strong> Apparent differences in detected features or ratios between captures are frequently caused by subtle variations in ambient room lighting, head angle, distance to lens, and camera autofocus. Never treat metric deltas as conclusive evidence of clinical skin improvement or deterioration.
        </span>
      </div>
    </Card>
  );
};
