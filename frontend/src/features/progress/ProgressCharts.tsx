import React from 'react';
import { HistoryItem } from '../../types/history';
import { Card } from '../../components/common/Card';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';
import { TrendingUp, AlertTriangle } from 'lucide-react';

export interface ProgressChartsProps {
  history: HistoryItem[];
}

export const ProgressCharts: React.FC<ProgressChartsProps> = ({ history }) => {
  if (history.length < 2) {
    return (
      <Card variant="warm" padding="md" className="text-center py-8 border-pink-200">
        <TrendingUp className="w-8 h-8 text-pink-400 mx-auto mb-2 opacity-75" />
        <p className="text-sm font-semibold text-[#2e1026]">Progress Charts Require at Least 2 Records</p>
        <p className="text-xs text-[#7e5270] max-w-md mx-auto mt-1">
          Perform multiple analyses over different sessions to track geometric ratio consistency and detected feature counts.
        </p>
      </Card>
    );
  }

  // Reverse so chronological order from oldest to newest
  const chartData = [...history].reverse().map((item, idx) => ({
    session: `#${idx + 1} (${item.dateFormatted.split(',')[0]})`,
    lengthToWidth: item.lengthToWidthRatio,
    jawToCheek: item.jawToCheekRatio,
    features: item.detectedFeaturesCount,
    shape: item.faceShape,
  }));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Geometric Ratios Stability Chart */}
        <Card variant="default" padding="md" className="space-y-4">
          <div>
            <h4 className="text-sm font-bold text-[#2e1026] flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-pink-500" />
              Geometric Ratio Stability Across Sessions
            </h4>
            <p className="text-xs text-[#7e5270] mt-0.5">
              Tracks Length-to-Width and Jaw-to-Cheek ratios to verify framing consistency.
            </p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#fce7f3" />
                <XAxis dataKey="session" tick={{ fontSize: 11, fill: '#7e5270' }} />
                <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11, fill: '#7e5270' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderRadius: '12px',
                    border: '1px solid #fce7f3',
                    fontSize: '12px',
                    color: '#2e1026',
                    boxShadow: '0 4px 15px rgba(236,72,153,0.1)',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="lengthToWidth"
                  name="Length / Width"
                  stroke="#ec4899"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#ec4899' }}
                />
                <Line
                  type="monotone"
                  dataKey="jawToCheek"
                  name="Jaw / Cheek"
                  stroke="#a855f7"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  dot={{ r: 3, fill: '#a855f7' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Feature Detections Count Over Time */}
        <Card variant="default" padding="md" className="space-y-4">
          <div>
            <h4 className="text-sm font-bold text-[#2e1026] flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-fuchsia-500" />
              Detected Skin Features Count
            </h4>
            <p className="text-xs text-[#7e5270] mt-0.5">
              Quantified count of bounding boxes detected exceeding confidence threshold.
            </p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#fce7f3" />
                <XAxis dataKey="session" tick={{ fontSize: 11, fill: '#7e5270' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#7e5270' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderRadius: '12px',
                    border: '1px solid #fce7f3',
                    fontSize: '12px',
                    color: '#2e1026',
                    boxShadow: '0 4px 15px rgba(236,72,153,0.1)',
                  }}
                />
                <Bar dataKey="features" name="Detected Spots" fill="#ec4899" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Critical Comparison Caveat */}
      <div className="p-3.5 bg-pink-50/60 border border-pink-200 rounded-xl flex items-start gap-2.5 text-xs text-[#7e5270]">
        <AlertTriangle className="w-4 h-4 text-pink-500 shrink-0 mt-0.5" />
        <div>
          <strong className="text-[#2e1026]">Measurement Conditions Notice:</strong> Differences in numerical values between photo sessions are strongly influenced by illumination variance, focal length compression, facial expressions, and camera distance. Fluctuations do not constitute clinical proof of dermatological progression or regression.
        </div>
      </div>
    </div>
  );
};
