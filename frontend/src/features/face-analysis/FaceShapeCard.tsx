import React from 'react';
import { FaceShapeEstimate } from '../../types/analysis';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Sparkles, HelpCircle, AlertTriangle, ShieldCheck, Ruler, Cpu } from 'lucide-react';

export interface FaceShapeCardProps {
  faceShape: FaceShapeEstimate;
}

export const FaceShapeCard: React.FC<FaceShapeCardProps> = ({ faceShape }) => {
  const { shape, confidenceScore, confidenceLabel, isConclusive, primaryRationale, geometricFactors, measurements, disclaimer } = faceShape;

  const shapeDescriptions: Record<string, string> = {
    Oval: 'Characterized by graceful, balanced vertical length with cheekbones as the widest feature and soft mandibular contours.',
    Round: 'Equal vertical length and cheekbone width with soft, curved jaw angles and full cheeks.',
    Square: 'Balanced vertical and horizontal proportions paired with a distinct, angular jawline matching temple width.',
    Heart: 'Broader forehead and temple width tapering down smoothly to an accentuated, narrower chin.',
    Oblong: 'Elongated facial silhouette where vertical length distinctly exceeds width with fairly straight side contours.',
    Inconclusive: 'Proportions sit across multiple hybrid categories or head rotation deviates from direct frontal portrait alignment.',
  };

  return (
    <div className="ss-card bg-white rounded-[2rem] p-6 sm:p-8 border border-[#F0ECFA] space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#F0ECFA]">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#7C69C9] block mb-1">
            Facial Morphology ✨
          </span>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2E2A4A]">
              {shape} Face Shape
            </h2>
            {isConclusive ? (
              <span className="px-3 py-1 rounded-full bg-[#E4F0DF] text-[#4E7A49] text-xs font-extrabold border border-[#C9DCC2]">
                Estimated ✨
              </span>
            ) : (
              <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-extrabold border border-amber-200">
                Inconclusive
              </span>
            )}
          </div>
        </div>

        {/* Confidence metric */}
        <div className="bg-[#F6F3FF] px-4 py-2.5 rounded-2xl border border-[#E8E1F8] flex items-center gap-3 shadow-2xs self-start sm:self-auto">
          <div>
            <div className="text-[11px] text-[#5A576E] uppercase font-bold">
              Algorithm Score
            </div>
            <div className="text-lg font-extrabold text-[#2E2A4A] flex items-baseline gap-1">
              <span>{Math.round(confidenceScore * 100)}%</span>
              <span className="text-xs font-medium text-[#5A576E]">({confidenceLabel})</span>
            </div>
          </div>
          <Sparkles className="w-5 h-5 text-[#7C69C9]" />
        </div>
      </div>

      {/* Trained Deep Learning AI Prediction */}
      {faceShape.aiPrediction?.isModelLoaded && faceShape.aiPrediction.predictedShape && (
        <div className="p-5 bg-gradient-to-br from-[#FAF8FF] via-[#F6F3FF] to-[#F3F8F1] rounded-2xl border border-[#E8E1F8] space-y-3.5 shadow-2xs">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-[#7C69C9]" />
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#5B4B9E]">
                Deep Learning Model Classification
              </span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-white text-[#5B4B9E] text-[11px] font-bold border border-[#E0D5F7]">
              MobileNetV3 (5,000 Faces)
            </span>
          </div>

          <div className="flex items-baseline justify-between flex-wrap gap-2">
            <div>
              <span className="text-xl font-extrabold text-[#2E2A4A]">
                {faceShape.aiPrediction.predictedShape} Face ✨
              </span>
              <span className="text-xs text-[#5A576E] ml-2 font-mono">
                Model Confidence: {Math.round((faceShape.aiPrediction.confidence ?? 0) * 100)}%
              </span>
            </div>
            {faceShape.geometricShape && (
              <span className="text-xs font-bold text-[#4E7A49] bg-[#E4F0DF] px-3 py-1 rounded-full border border-[#C9DCC2] shadow-2xs">
                {faceShape.geometricShape === faceShape.shape ? '✓ Verified by Anthropometry' : `Geometric Ratio: ${faceShape.geometricShape}`}
              </span>
            )}
          </div>

          {/* Probability bars */}
          {faceShape.aiPrediction.probabilities && (
            <div className="space-y-1.5 pt-2.5 border-t border-[#E8E1F8]">
              <div className="text-[11px] font-extrabold text-[#5B4B9E]">
                Class Confidence Distribution:
              </div>
              <div className="grid grid-cols-5 gap-2 text-center">
                {Object.entries(faceShape.aiPrediction.probabilities).map(([cName, pVal]) => (
                  <div key={cName} className="space-y-1">
                    <div className="text-[10px] text-[#5A576E] truncate font-bold">{cName}</div>
                    <div className="w-full bg-white h-2 rounded-full overflow-hidden border border-[#E8E1F8]">
                      <div
                        className="bg-gradient-to-r from-[#7C69C9] to-[#A9C7A1] h-full rounded-full transition-all duration-300"
                        style={{ width: `${Math.round(pVal * 100)}%` }}
                      />
                    </div>
                    <div className="text-[10px] font-mono text-[#2E2A4A] font-extrabold">
                      {Math.round(pVal * 100)}%
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Rationale explanation */}
      <div className="space-y-2">
        <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#2E2A4A]">
          Primary Geometric Rationale
        </h4>
        <p className="text-xs sm:text-sm text-[#2E2A4A] leading-relaxed bg-[#F8F6FF] p-4 rounded-2xl border border-[#F0ECFA]">
          {primaryRationale}
        </p>
        <p className="text-xs text-[#5A576E]">
          {shapeDescriptions[shape] || ''}
        </p>
      </div>

      {/* Proportional Metrics Breakdown */}
      <div className="space-y-3.5">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#2E2A4A]">
          <Ruler className="w-4 h-4 text-[#7C69C9]" />
          <span>Measured Anthropometric Factors</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3.5 bg-white rounded-2xl border border-[#F0ECFA] shadow-2xs">
            <div className="text-[11px] font-bold text-[#5A576E]">Length-to-Width</div>
            <div className="text-lg font-extrabold text-[#2E2A4A] mt-0.5">
              {measurements.lengthToWidthRatio.toFixed(2)}x
            </div>
            <div className="text-[10px] text-[#7C69C9] font-medium mt-1">Height vs Cheekbones</div>
          </div>

          <div className="p-3.5 bg-white rounded-2xl border border-[#F0ECFA] shadow-2xs">
            <div className="text-[11px] font-bold text-[#5A576E]">Jaw-to-Cheek</div>
            <div className="text-lg font-extrabold text-[#2E2A4A] mt-0.5">
              {measurements.jawToCheekRatio.toFixed(2)}x
            </div>
            <div className="text-[10px] text-[#7C69C9] font-medium mt-1">Mandible vs Zygoma</div>
          </div>

          <div className="p-3.5 bg-white rounded-2xl border border-[#F0ECFA] shadow-2xs">
            <div className="text-[11px] font-bold text-[#5A576E]">Forehead-to-Jaw</div>
            <div className="text-lg font-extrabold text-[#2E2A4A] mt-0.5">
              {measurements.foreheadToJawRatio.toFixed(2)}x
            </div>
            <div className="text-[10px] text-[#7C69C9] font-medium mt-1">Temple vs Mandible</div>
          </div>
        </div>

        {/* Factors Table */}
        <div className="overflow-x-auto rounded-2xl border border-[#F0ECFA] shadow-2xs">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F6F3FF] text-[#2E2A4A] border-b border-[#F0ECFA]">
              <tr>
                <th className="py-2.5 px-3.5 font-extrabold">Geometric Factor</th>
                <th className="py-2.5 px-3.5 font-extrabold">Measured</th>
                <th className="py-2.5 px-3.5 font-extrabold">Threshold</th>
                <th className="py-2.5 px-3.5 font-extrabold">Interpretation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0ECFA] bg-white text-[#2E2A4A]">
              {geometricFactors.map((gf, idx) => (
                <tr key={idx} className="hover:bg-[#FAF8FF] transition-colors">
                  <td className="py-2.5 px-3.5 font-bold text-[#2E2A4A]">{gf.factor}</td>
                  <td className="py-2.5 px-3.5 font-mono font-bold text-[#7C69C9]">{gf.measuredValue}</td>
                  <td className="py-2.5 px-3.5 text-[#5A576E]">{gf.typicalThreshold}</td>
                  <td className="py-2.5 px-3.5 text-[#5A576E]">{gf.interpretation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Head Pose check info */}
      <div className="flex items-center justify-between text-xs text-[#5A576E] px-4 py-2.5 bg-[#F8F6FF] rounded-2xl border border-[#F0ECFA]">
        <span className="font-semibold">Frontal Angle Check:</span>
        <span className="font-mono font-bold text-[#5B4B9E]">
          Yaw: {measurements.poseYawDegrees > 0 ? '+' : ''}{measurements.poseYawDegrees}° | Pitch: {measurements.posePitchDegrees > 0 ? '+' : ''}{measurements.posePitchDegrees}°
        </span>
      </div>

      {/* Scientific disclaimer */}
      <div className="pt-3 border-t border-[#F0ECFA] text-[11px] text-[#5A576E] leading-relaxed flex items-start gap-2">
        <ShieldCheck className="w-4 h-4 text-[#7C69C9] shrink-0 mt-0.5" />
        <span>{disclaimer}</span>
      </div>
    </div>
  );
};
