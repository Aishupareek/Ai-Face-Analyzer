import React from 'react';
import { Card } from './Card';
import { Button } from './Button';
import { Badge } from './Badge';
import { X, ExternalLink, Copy, Check, Terminal, Cpu } from 'lucide-react';

export interface ColabGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ColabGuideModal: React.FC<ColabGuideModalProps> = ({ isOpen, onClose }) => {
  const [copiedIndex, setCopiedIndex] = React.useState<number | null>(null);

  if (!isOpen) return null;

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const codeSnippets = [
    `# Step 1: Install Ultralytics in Colab
!pip install -q ultralytics
import torch
print("GPU Available:", torch.cuda.is_available())`,
    `# Step 2: Fine-tune YOLO on free GPU
from ultralytics import YOLO

model = YOLO('yolo11n.pt')
results = model.train(
    data='/content/dataset/data.yaml',
    epochs=50,
    imgsz=640,
    batch=16,
    project='/content/runs',
    name='skin_detector'
)`,
    `# Step 3: Download weights to your machine
from google.colab import files
files.download('/content/runs/skin_detector/weights/best.pt')`,
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white/95 rounded-3xl shadow-2xl border border-pink-200 p-6 sm:p-8 space-y-6 my-8 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between pb-3 border-b border-pink-200">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge variant="pink" size="md">
                ✨ Google Colab
              </Badge>
              <span className="text-xs text-[#7e5270]">Free Cloud GPU (T4 / A100)</span>
            </div>
            <h2 className="font-serif text-2xl font-bold text-[#2e1026]">
              Fine-Tuning the Skin Feature Detector
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-pink-50 text-[#7e5270] hover:text-[#2e1026] cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 text-xs sm:text-sm text-[#7e5270] leading-relaxed">
          <p>
            AI Face Analyzer is architected so that any YOLO model (e.g. YOLO11n or YOLOv8n) fine-tuned on skin annotations can be dropped into the backend without rebuilding the software.
          </p>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <strong className="text-[#2e1026] block">1. Prepare your Dataset in YOLO format:</strong>
              <p className="text-xs text-[#7e5270]">
                Follow <code className="bg-pink-50 text-pink-700 border border-pink-200/60 px-1 py-0.5 rounded">ml/dataset/README.md</code>. Partition into train (70%), val (15%), and test (15%) preventing subject identity leakage.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-[#2e1026]">
                <span>2. Run Training in Google Colab:</span>
                <button
                  onClick={() => copyToClipboard(codeSnippets[1], 1)}
                  className="flex items-center gap-1 text-pink-600 hover:text-pink-700 hover:underline cursor-pointer text-xs"
                >
                  {copiedIndex === 1 ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5 text-pink-500" />}
                  <span>Copy Training Code</span>
                </button>
              </div>
              <pre className="p-3 bg-stone-900 text-pink-100 rounded-xl font-mono text-xs overflow-x-auto border border-pink-900/40">
                {codeSnippets[1]}
              </pre>
            </div>

            <div className="space-y-2">
              <strong className="text-[#2e1026] block">3. Deploy Weights to AI Face Analyzer:</strong>
              <p className="text-xs text-[#7e5270]">
                Download <code className="bg-pink-50 text-pink-700 border border-pink-200/60 px-1 py-0.5 rounded">best.pt</code> from Colab, rename it to <code className="bg-pink-50 text-pink-700 border border-pink-200/60 px-1 py-0.5 rounded">skin_yolo.pt</code>, and place it into:
              </p>
              <pre className="p-2.5 bg-pink-50/50 border border-pink-200 rounded-xl font-mono text-xs text-[#2e1026]">
                backend/app/models/skin_yolo.pt
              </pre>
              <p className="text-xs text-[#7e5270]">
                Then click <strong>Hot-Reload Weights</strong> in Settings. Inference becomes instantly active!
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-pink-200">
          <a
            href="https://colab.research.google.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-pink-600 hover:text-pink-700 hover:underline"
          >
            <span>Open Google Colab</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <Button variant="primary" size="sm" onClick={onClose}>
            Got it, Close ✨
          </Button>
        </div>
      </div>
    </div>
  );
};
