import React, { useState, useEffect } from 'react';
import { HistoryItem } from '../types/history';
import { getHistory, deleteHistoryItem, clearAllHistory } from '../services/storage';
import { HistoryTable } from '../features/progress/HistoryTable';
import { ComparisonView } from '../features/progress/ComparisonView';
import { ProgressCharts } from '../features/progress/ProgressCharts';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import { Badge } from '../components/common/Badge';
import { History, TrendingUp, BarChart2 } from 'lucide-react';

export const ProgressPage: React.FC = () => {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [comparingItems, setComparingItems] = useState<{ itemA: HistoryItem; itemB: HistoryItem } | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'charts'>('table');

  const reloadHistory = () => {
    setHistory(getHistory());
  };

  useEffect(() => {
    reloadHistory();
  }, []);

  const handleDelete = (id: string) => {
    deleteHistoryItem(id);
    reloadHistory();
    if (comparingItems?.itemA.id === id || comparingItems?.itemB.id === id) {
      setComparingItems(null);
    }
  };

  const handleClearAll = () => {
    clearAllHistory();
    reloadHistory();
    setComparingItems(null);
  };

  const handleStartComparison = (itemA: HistoryItem, itemB: HistoryItem) => {
    setComparingItems({ itemA, itemB });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-pink-200">
        <div>
          <Badge variant="pink" size="md">
            ✨ Progress Tracking
          </Badge>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#2e1026] mt-1">
            Analysis History & Ratio Trends
          </h1>
          <p className="text-xs sm:text-sm text-[#7e5270] mt-0.5">
            Compare biometric geometry and detected spot counts across past sessions.
          </p>
        </div>

        {/* View toggle */}
        <div className="flex rounded-xl bg-pink-50/70 p-1 border border-pink-200/80">
          <button
            onClick={() => setViewMode('table')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
              viewMode === 'table'
                ? 'bg-white text-pink-700 font-bold border border-pink-100 shadow-xs'
                : 'text-[#7e5270] hover:text-pink-600'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Table View</span>
          </button>
          <button
            onClick={() => setViewMode('charts')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
              viewMode === 'charts'
                ? 'bg-white text-pink-700 font-bold border border-pink-100 shadow-xs'
                : 'text-[#7e5270] hover:text-pink-600'
            }`}
          >
            <BarChart2 className="w-3.5 h-3.5" />
            <span>Trend Charts</span>
          </button>
        </div>
      </div>

      {/* Side-by-Side Comparison Modal / Box */}
      {comparingItems && (
        <ComparisonView
          itemA={comparingItems.itemA}
          itemB={comparingItems.itemB}
          onClose={() => setComparingItems(null)}
        />
      )}

      {/* Main Content: Table or Charts */}
      {viewMode === 'table' ? (
        <HistoryTable
          history={history}
          onDeleteItem={handleDelete}
          onClearAll={handleClearAll}
          onCompare={handleStartComparison}
        />
      ) : (
        <ProgressCharts history={history} />
      )}

      <DisclaimerBanner />
    </div>
  );
};
