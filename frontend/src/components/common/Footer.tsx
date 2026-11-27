import React from 'react';
import { Smile, ShieldCheck, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-auto border-t border-[#F0ECFA] bg-[#F6F3FF] py-10 text-[#5A576E] text-xs rounded-t-[2.5rem]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-2 text-[#2E2A4A] font-extrabold text-base">
              <span className="w-6 h-6 rounded-full bg-[#EDE7FF] text-[#6D5BBA] grid place-items-center">
                <Smile className="w-4 h-4" />
              </span>
              <span>AI Face Analyzer</span>
            </div>
            <p className="leading-relaxed text-[#5A576E]">
              A modern computer vision application exploring facial geometry, face-shape contours, and visible skin balance through privacy-first on-device AI.
            </p>
          </div>

          <div>
            <h4 className="font-extrabold text-[#2E2A4A] text-xs uppercase tracking-wider mb-2">
              Privacy by Design
            </h4>
            <p className="leading-relaxed text-[#5A576E]">
              Facial landmarks and face-shape estimation run directly in your browser. Images are never persisted to external cloud databases, and personal scan history remains on your local device.
            </p>
          </div>

          <div>
            <h4 className="font-extrabold text-[#2E2A4A] text-xs uppercase tracking-wider mb-2">
              Regulatory Notice
            </h4>
            <div className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-[#7C69C9] shrink-0 mt-0.5" />
              <p className="leading-relaxed text-[#5A576E]">
                Not a medical device. Designed for cosmetic awareness, styling symmetry, and machine learning education.
              </p>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-[#F0ECFA] flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} AI Face Analyzer · Minor Project Report on AI Face Analyzer.</p>
          <div className="flex items-center gap-1.5 text-[#5B4B9E] font-medium">
            <span>Crafted with love for skincare & beauty tech</span>
            <Heart className="w-3.5 h-3.5 text-[#7C69C9] fill-[#7C69C9] inline" />
          </div>
        </div>
      </div>
    </footer>
  );
};
