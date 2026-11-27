import React, { useState } from 'react';
import { HistoryItem } from '../../types/history';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Trash2, ArrowLeftRight, Calendar, AlertCircle } from 'lucide-react';

export interface HistoryTableProps {
  history: HistoryItem[];
  onDeleteItem: (id: string) => void;
  onClearAll: () => void;
  onCompare: (itemA: HistoryItem, itemB: HistoryItem) => void;
}

export const HistoryTable: React.FC<HistoryTableProps> = ({
  history,
  onDeleteItem,
  onClearAll,
  onCompare,
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [confirmClear, setConfirmClear] = useState(false);

  const toggleSelect = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((i) => i !== id));
    } else {
      if (selectedIds.length >= 2) {
        setSelectedIds([selectedIds[1], id]); // Keep last two
      } else {
        setSelectedIds([...selectedIds, id]);
      }
    }
  };

  const handleTriggerCompare = () => {
    if (selectedIds.length === 2) {
      const a = history.find((h) => h.id === selectedIds[0]);
      const b = history.find((h) => h.id === selectedIds[1]);
      if (a && b) {
        onCompare(a, b);
      }
    }
  };

  if (history.length === 0) {
    return (
      <Card variant="warm" padding="lg" className="text-center py-12 space-y-3 border-pink-200">
        <Calendar className="w-10 h-10 text-pink-400 mx-auto opacity-60" />
        <h3 className="font-serif font-bold text-lg text-[#2e1026]">No Saved Analyses</h3>
        <p className="text-xs text-[#7e5270] max-w-sm mx-auto">
          Analyses saved during your sessions are stored only in your browser local storage. Run an analysis in the Workspace to begin tracking your facial geometry.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {selectedIds.length === 2 ? (
            <Button
              variant="primary"
              size="sm"
              onClick={handleTriggerCompare}
              leftIcon={<ArrowLeftRight className="w-3.5 h-3.5" />}
            >
              Compare 2 Selected Sessions ✨
            </Button>
          ) : (
            <span className="text-xs text-[#7e5270]">
              Select 2 rows to compare measurements side-by-side. ({selectedIds.length}/2 selected)
            </span>
          )}
        </div>

        <div>
          {confirmClear ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-rose-700 font-semibold">Confirm delete all?</span>
              <Button variant="danger" size="sm" onClick={() => { onClearAll(); setConfirmClear(false); }}>
                Yes, Delete
              </Button>
              <Button variant="outline" size="sm" onClick={() => setConfirmClear(false)}>
                Cancel
              </Button>
            </div>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setConfirmClear(true)}
              leftIcon={<Trash2 className="w-3.5 h-3.5 text-pink-400" />}
            >
              Clear Saved History
            </Button>
          )}
        </div>
      </div>

      {/* Table */}
      <Card variant="default" padding="none" className="overflow-hidden border border-pink-200 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-pink-50/80 text-[#7e5270] border-b border-pink-200/90">
              <tr>
                <th className="py-3 px-4 w-10 text-center">Compare</th>
                <th className="py-3 px-4 font-semibold">Date & Time</th>
                <th className="py-3 px-4 font-semibold">Face Shape</th>
                <th className="py-3 px-4 font-semibold">Length/Width</th>
                <th className="py-3 px-4 font-semibold">Jaw/Cheek</th>
                <th className="py-3 px-4 font-semibold">Detected Features</th>
                <th className="py-3 px-4 font-semibold">Notes</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-pink-100 bg-white/90 text-[#2e1026]">
              {history.map((item) => {
                const isSelected = selectedIds.includes(item.id);
                return (
                  <tr
                    key={item.id}
                    className={`transition-colors hover:bg-pink-50/40 ${
                      isSelected ? 'bg-pink-50/70' : ''
                    }`}
                  >
                    <td className="py-3 px-4 text-center">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelect(item.id)}
                        className="rounded text-pink-600 focus:ring-pink-500 accent-pink-500 cursor-pointer"
                      />
                    </td>
                    <td className="py-3 px-4 font-medium text-[#2e1026] whitespace-nowrap">
                      {item.dateFormatted}
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant="pink" size="sm">
                        {item.faceShape}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 font-mono">
                      {item.lengthToWidthRatio.toFixed(2)}x
                    </td>
                    <td className="py-3 px-4 font-mono">
                      {item.jawToCheekRatio.toFixed(2)}x
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-semibold text-pink-600">
                        {item.detectedFeaturesCount}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-[#7e5270] max-w-xs truncate">
                      {item.notes || '—'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => onDeleteItem(item.id)}
                        title="Delete record"
                        className="p-1 rounded text-pink-300 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
