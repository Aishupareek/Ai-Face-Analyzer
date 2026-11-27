import React from 'react';
import { AlertCircle, ShieldCheck } from 'lucide-react';

export interface DisclaimerBannerProps {
  compact?: boolean;
}

export const DisclaimerBanner: React.FC<DisclaimerBannerProps> = ({ compact = false }) => {
  if (compact) {
    return (
      <div className="flex items-center gap-2.5 px-4 py-2 text-xs bg-[#F6F3FF] border border-[#E8E1F8] rounded-full text-[#5A576E] shadow-xs">
        <ShieldCheck className="w-4 h-4 text-[#7C69C9] shrink-0" />
        <span>Educational and cosmetic awareness tool. Not a medical diagnostic system.</span>
      </div>
    );
  }

  return (
    <div className="bg-[#F6F3FF] border border-[#E8E1F8] rounded-[2rem] p-5 sm:p-6 text-[#5A576E] shadow-xs">
      <div className="flex items-start gap-3.5">
        <div className="p-2.5 rounded-2xl bg-[#EDE7FF] text-[#6D5BBA] shrink-0 mt-0.5">
          <AlertCircle className="w-5 h-5" />
        </div>
        <div className="text-xs sm:text-sm space-y-1">
          <p className="font-extrabold text-[#2E2A4A]">
            Non-Medical & Educational Disclaimer
          </p>
          <p className="text-[#5A576E] leading-relaxed">
            AI Face Analyzer is an educational technology and cosmetic-awareness platform designed to illustrate facial geometry and computer vision concepts. It does not provide medical diagnoses, dermatology consultations, clinical treatment prescriptions, or dermatological disease screening. Always consult a licensed dermatologist or medical provider for any health or skin concerns.
          </p>
        </div>
      </div>
    </div>
  );
};
