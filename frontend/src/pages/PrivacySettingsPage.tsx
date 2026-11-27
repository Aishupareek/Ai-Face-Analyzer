import React, { useState, useEffect } from 'react';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import {
  getPrivacySettings,
  savePrivacySettings,
  clearAllHistory,
  getHistory,
} from '../services/storage';
import {
  fetchModelStatus,
  triggerModelReload,
  ModelStatus,
} from '../services/api';
import { UserPrivacySettings } from '../types/history';
import {
  Shield,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Cpu,
  RefreshCw,
  Camera,
  Lock,
  ExternalLink,
} from 'lucide-react';

export interface PrivacySettingsPageProps {
  onOpenColabGuide?: () => void;
}

export const PrivacySettingsPage: React.FC<PrivacySettingsPageProps> = ({
  onOpenColabGuide,
}) => {
  const [settings, setSettings] = useState<UserPrivacySettings>(getPrivacySettings());
  const [modelStatus, setModelStatus] = useState<ModelStatus | null>(null);
  const [isReloadingModel, setIsReloadingModel] = useState(false);
  const [savedSuccessMsg, setSavedSuccessMsg] = useState(false);
  const [historyCount, setHistoryCount] = useState(getHistory().length);

  const loadStatus = async () => {
    try {
      const status = await fetchModelStatus();
      setModelStatus(status);
    } catch {
      setModelStatus(null);
    }
  };

  useEffect(() => {
    loadStatus();
  }, []);

  const handleToggle = (key: keyof UserPrivacySettings) => {
    const updated = savePrivacySettings({ [key]: !settings[key] });
    setSettings(updated);
    setSavedSuccessMsg(true);
    setTimeout(() => setSavedSuccessMsg(false), 2500);
  };

  const handleClearHistory = () => {
    clearAllHistory();
    setHistoryCount(0);
    setSavedSuccessMsg(true);
    setTimeout(() => setSavedSuccessMsg(false), 2500);
  };

  const handleReloadModel = async () => {
    setIsReloadingModel(true);
    try {
      const status = await triggerModelReload();
      setModelStatus(status);
    } catch (e) {
      console.error(e);
    } finally {
      setIsReloadingModel(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-8">
      {/* Header */}
      <div className="text-center space-y-2">
        <Badge variant="pink" size="md">
          ✨ Governance & Configuration
        </Badge>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#2e1026]">
          Privacy Architecture & Model Settings
        </h1>
        <p className="text-xs sm:text-sm text-[#7e5270] max-w-xl mx-auto">
          Manage local device persistence, review biometric data boundaries, and inspect live AI model weights.
        </p>
      </div>

      {savedSuccessMsg && (
        <div className="p-3 bg-pink-50 border border-pink-200 text-pink-900 rounded-xl text-xs flex items-center gap-2 shadow-xs">
          <CheckCircle2 className="w-4 h-4 text-pink-600 shrink-0" />
          <span>Preferences updated successfully.</span>
        </div>
      )}

      {/* 1. Privacy Preferences */}
      <Card variant="default" padding="lg" className="space-y-4">
        <div className="flex items-center gap-2 text-base font-bold text-[#2e1026] pb-3 border-b border-pink-200">
          <Shield className="w-5 h-5 text-pink-500" />
          <span>Local Storage & Biometric Preferences</span>
        </div>

        <div className="space-y-4 text-xs">
          <div className="flex items-start justify-between gap-4 p-3 rounded-xl bg-pink-50/30 border border-pink-200">
            <div className="space-y-0.5">
              <strong className="text-[#2e1026] text-sm block">Save Analyses to Local Browser Storage</strong>
              <p className="text-[#7e5270]">
                When active, geometric ratios and feature counts are saved in your local device storage. Currently storing {historyCount} record(s).
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.allowLocalHistory}
              onChange={() => handleToggle('allowLocalHistory')}
              className="mt-1 rounded text-pink-600 focus:ring-pink-500 accent-pink-500 cursor-pointer"
            />
          </div>

          <div className="flex items-start justify-between gap-4 p-3 rounded-xl bg-pink-50/30 border border-pink-200">
            <div className="space-y-0.5">
              <strong className="text-[#2e1026] text-sm block">Allow In-Memory Backend Skin Inference</strong>
              <p className="text-[#7e5270]">
                Enables transmitting photo bytes to the FastAPI backend for real YOLO spot detection. Memory is freed immediately after inference; no photos are saved to server disk.
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.allowBackendSkinInference}
              onChange={() => handleToggle('allowBackendSkinInference')}
              className="mt-1 rounded text-pink-600 focus:ring-pink-500 accent-pink-500 cursor-pointer"
            />
          </div>

          <div className="flex items-start justify-between gap-4 p-3 rounded-xl bg-pink-50/30 border border-pink-200">
            <div className="space-y-0.5">
              <strong className="text-[#2e1026] text-sm block">Anonymize Downloaded Reports</strong>
              <p className="text-[#7e5270]">
                Omits any local device identifiers or embedded photo thumbnails from exported PDF and JSON reports.
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.anonymizeExportReports}
              onChange={() => handleToggle('anonymizeExportReports')}
              className="mt-1 rounded text-pink-600 focus:ring-pink-500 accent-pink-500 cursor-pointer"
            />
          </div>
        </div>

        {/* Clear All History Button */}
        <div className="pt-2 flex justify-end">
          <Button
            variant="danger"
            size="sm"
            onClick={handleClearHistory}
            disabled={historyCount === 0}
            leftIcon={<Trash2 className="w-3.5 h-3.5" />}
          >
            Clear All Saved History ({historyCount})
          </Button>
        </div>
      </Card>

      {/* 2. Live AI Backend Model Lifecycle & Status */}
      <Card variant="default" padding="lg" className="space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-pink-200">
          <div className="flex items-center gap-2 text-base font-bold text-[#2e1026]">
            <Cpu className="w-5 h-5 text-pink-500" />
            <span>AI Model & Backend Status</span>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleReloadModel}
            isLoading={isReloadingModel}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Hot-Reload Weights
          </Button>
        </div>

        {modelStatus ? (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 bg-pink-50/30 rounded-xl border border-pink-200">
                <span className="text-[#7e5270] block">Detector State:</span>
                <span className="font-bold text-sm text-[#2e1026] flex items-center gap-1.5 mt-0.5">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      modelStatus.modelAvailable ? 'bg-emerald-500' : 'bg-pink-500'
                    }`}
                  />
                  {modelStatus.statusState || (modelStatus.modelAvailable ? 'Model Ready' : 'Model Unconfigured')}
                </span>
              </div>

              <div className="p-3 bg-pink-50/30 rounded-xl border border-pink-200">
                <span className="text-[#7e5270] block">Weights File:</span>
                <span className="font-mono font-bold text-xs text-[#2e1026] mt-0.5 block">
                  {modelStatus.modelFilename} ({modelStatus.modelFilePresent ? 'Found' : 'Not Found'})
                </span>
              </div>
            </div>

            <div className="p-3.5 bg-pink-50/20 rounded-xl border border-pink-200 space-y-1">
              <strong className="text-[#2e1026] block">Status Message:</strong>
              <p className="text-[#7e5270] leading-relaxed font-mono text-[11px]">
                {modelStatus.statusMessage}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[#7e5270]">
              <span>Inference Device: <strong>{modelStatus.device.toUpperCase()}</strong></span>
              <span>Confidence Cutoff: <strong>{(modelStatus.confidenceThreshold * 100).toFixed(0)}%</strong></span>
              <span>Classes: <strong>{modelStatus.classes.join(', ') || 'visible_spot'}</strong></span>
            </div>
          </div>
        ) : (
          <div className="p-4 bg-pink-50/50 border border-pink-200 rounded-xl text-xs text-pink-900 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-pink-600 shrink-0 mt-0.5" />
            <span>FastAPI backend is currently offline. Facial geometry remains available in-browser.</span>
          </div>
        )}

        {onOpenColabGuide && (
          <div className="pt-2 border-t border-pink-200 flex justify-end">
            <Button
              variant="outline"
              size="sm"
              onClick={onOpenColabGuide}
              rightIcon={<ExternalLink className="w-3.5 h-3.5" />}
            >
              Google Colab GPU Training Guide
            </Button>
          </div>
        )}
      </Card>

      {/* 3. Camera Permissions Transparency */}
      <Card variant="warm" padding="md" className="space-y-3 text-xs border-pink-200">
        <div className="flex items-center gap-2 font-bold text-[#2e1026]">
          <Camera className="w-4 h-4 text-pink-500" />
          <span>Camera Access & MediaDevices Permissions</span>
        </div>
        <p className="text-[#7e5270] leading-relaxed">
          AI Face Analyzer only invokes the browser's <code className="bg-pink-50 text-pink-700 px-1 py-0.5 rounded border border-pink-200/80">navigator.mediaDevices.getUserMedia</code> API when you explicitly click the "Use Webcam" button. You can revoke camera permission at any time by clicking the padlock or camera icon in your browser's address bar.
        </p>
      </Card>

      <DisclaimerBanner />
    </div>
  );
};
