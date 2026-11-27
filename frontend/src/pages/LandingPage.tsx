import React from 'react';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import {
  Scan,
  Sparkles,
  ShieldCheck,
  Eye,
  Cpu,
  BarChart3,
  BookOpen,
  ArrowRight,
  CheckCircle2,
  Lock,
} from 'lucide-react';

export interface LandingPageProps {
  onStartAnalysis: () => void;
  onExploreEducation: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onStartAnalysis,
  onExploreEducation,
}) => {
  return (
    <div className="space-y-16 py-6 sm:py-10">
      {/* Hero Section */}
      <section className="relative text-center max-w-4xl mx-auto px-4 space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-pink-100/90 via-rose-100/80 to-purple-100/90 border border-pink-200/90 text-xs font-semibold text-pink-800 shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-pink-500 animate-pulse" />
          <span>Next-Gen Beauty AI & Facial Morphology ✨</span>
        </div>

        <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-[#2e1026] tracking-tight leading-[1.15]">
          Discover your facial geometry & skin balance with{' '}
          <span className="bg-gradient-to-r from-pink-500 via-rose-500 to-fuchsia-600 bg-clip-text text-transparent">
            AI beauty intelligence
          </span>
          .
        </h1>

        <p className="text-base sm:text-lg text-[#7e5270] max-w-2xl mx-auto leading-relaxed">
          AI Face Analyzer combines in-browser 478-point landmark detection with trained deep learning to reveal your true face-shape proportions, facial symmetry, and cosmetic skin insights.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
          <Button
            size="lg"
            variant="primary"
            onClick={onStartAnalysis}
            rightIcon={<Sparkles className="w-4 h-4" />}
          >
            Start Face Analysis ✨
          </Button>
          <Button
            size="lg"
            variant="secondary"
            onClick={onExploreEducation}
            leftIcon={<BookOpen className="w-4 h-4 text-pink-600" />}
          >
            Explore Skincare Science 🌸
          </Button>
        </div>

        <div className="pt-2">
          <DisclaimerBanner compact />
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-6xl mx-auto px-4 space-y-8">
        <div className="text-center space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-pink-600">
            How It Works
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2e1026]">
            Three Simple Steps to Beauty Clarity
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card variant="default" padding="lg" className="space-y-3 relative hover:scale-[1.01] transition-transform">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-pink-100 to-rose-100 text-pink-700 flex items-center justify-center font-bold text-sm shadow-2xs">
              01
            </div>
            <h3 className="font-serif font-bold text-lg text-[#2e1026]">
              Instant On-Device Scan
            </h3>
            <p className="text-xs sm:text-sm text-[#7e5270] leading-relaxed">
              Your photo or webcam snapshot is processed right in your browser via 478 MediaPipe facial landmarks with 100% privacy and zero delay.
            </p>
          </Card>

          <Card variant="default" padding="lg" className="space-y-3 relative hover:scale-[1.01] transition-transform">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-100 to-fuchsia-100 text-purple-700 flex items-center justify-center font-bold text-sm shadow-2xs">
              02
            </div>
            <h3 className="font-serif font-bold text-lg text-[#2e1026]">
              Face Shape & Contour
            </h3>
            <p className="text-xs sm:text-sm text-[#7e5270] leading-relaxed">
              Both deep learning AI and geometric proportions calculate whether your face is Oval, Round, Heart, Square, or Oblong with full explanations.
            </p>
          </Card>

          <Card variant="default" padding="lg" className="space-y-3 relative hover:scale-[1.01] transition-transform">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-100 to-pink-100 text-rose-700 flex items-center justify-center font-bold text-sm shadow-2xs">
              03
            </div>
            <h3 className="font-serif font-bold text-lg text-[#2e1026]">
              Visible Skin & Regions
            </h3>
            <p className="text-xs sm:text-sm text-[#7e5270] leading-relaxed">
              Explore cosmetic insights for your forehead, cheeks, and under-eye areas with optional deep learning spot and blemish mapping.
            </p>
          </Card>
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section className="max-w-6xl mx-auto px-4 space-y-8">
        <div className="text-center space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-pink-600">
            Engineered Capabilities
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2e1026]">
            Smart Features You&apos;ll Love
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="p-5 rounded-2xl bg-white/95 border border-[#fce7f3] shadow-[0_4px_20px_rgba(236,72,153,0.05)] hover:shadow-[0_8px_30px_rgba(236,72,153,0.12)] hover:border-pink-300 transition-all space-y-2.5">
            <div className="w-8 h-8 rounded-lg bg-pink-50 text-pink-600 flex items-center justify-center">
              <Eye className="w-4 h-4" />
            </div>
            <h4 className="font-bold text-sm text-[#2e1026]">Interactive Facial Zones</h4>
            <p className="text-xs text-[#7e5270] leading-relaxed">
              Isolate and inspect the forehead, cheeks, nasal bridge, under-eye contours, and chin with zone-specific cosmetic care tips.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white/95 border border-[#fce7f3] shadow-[0_4px_20px_rgba(236,72,153,0.05)] hover:shadow-[0_8px_30px_rgba(236,72,153,0.12)] hover:border-pink-300 transition-all space-y-2.5">
            <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
              <Lock className="w-4 h-4" />
            </div>
            <h4 className="font-bold text-sm text-[#2e1026]">Private & Safe on Device</h4>
            <p className="text-xs text-[#7e5270] leading-relaxed">
              Face mesh processing runs on-device. Your photos stay strictly private and are never stored on public cloud disks.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white/95 border border-[#fce7f3] shadow-[0_4px_20px_rgba(236,72,153,0.05)] hover:shadow-[0_8px_30px_rgba(236,72,153,0.12)] hover:border-pink-300 transition-all space-y-2.5">
            <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
              <BarChart3 className="w-4 h-4" />
            </div>
            <h4 className="font-bold text-sm text-[#2e1026]">Progress Tracking & History</h4>
            <p className="text-xs text-[#7e5270] leading-relaxed">
              Save your beauty analysis sessions, compare consecutive captures, and watch your symmetry and skin progress evolve.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white/95 border border-[#fce7f3] shadow-[0_4px_20px_rgba(236,72,153,0.05)] hover:shadow-[0_8px_30px_rgba(236,72,153,0.12)] hover:border-pink-300 transition-all space-y-2.5">
            <div className="w-8 h-8 rounded-lg bg-pink-50 text-pink-600 flex items-center justify-center">
              <Scan className="w-4 h-4" />
            </div>
            <h4 className="font-bold text-sm text-[#2e1026]">Pose & Angle Guidance</h4>
            <p className="text-xs text-[#7e5270] leading-relaxed">
              Intelligent yaw/pitch pose checks alert you if your head is tilted so you always get perfect geometric accuracy.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white/95 border border-[#fce7f3] shadow-[0_4px_20px_rgba(236,72,153,0.05)] hover:shadow-[0_8px_30px_rgba(236,72,153,0.12)] hover:border-pink-300 transition-all space-y-2.5">
            <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
              <Cpu className="w-4 h-4" />
            </div>
            <h4 className="font-bold text-sm text-[#2e1026]">Neural Network Classification</h4>
            <p className="text-xs text-[#7e5270] leading-relaxed">
              Backed by a custom MobileNetV3 deep learning model trained on 5,000 real faces with probability distribution charts.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white/95 border border-[#fce7f3] shadow-[0_4px_20px_rgba(236,72,153,0.05)] hover:shadow-[0_8px_30px_rgba(236,72,153,0.12)] hover:border-pink-300 transition-all space-y-2.5">
            <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
            <h4 className="font-bold text-sm text-[#2e1026]">Evidence-Based Skincare</h4>
            <p className="text-xs text-[#7e5270] leading-relaxed">
              Understand popular beauty actives (Niacinamide, Salicylic Acid, Ceramides, Retinoids) through science-backed education.
            </p>
          </div>
        </div>
      </section>

      {/* Comprehensive Non-Medical Disclaimer */}
      <section className="max-w-4xl mx-auto px-4">
        <DisclaimerBanner />
      </section>

      {/* CTA Box */}
      <section className="max-w-4xl mx-auto px-4 text-center">
        <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-pink-100/70 via-purple-50/60 to-rose-100/70 border border-pink-200/90 shadow-xl shadow-pink-500/10 space-y-5">
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#2e1026]">
            Ready to find your face shape & glow? ✨
          </h2>
          <p className="text-sm text-[#7e5270] max-w-md mx-auto leading-relaxed">
            Upload your favorite selfie or turn on your camera to visualize your glowing 478-point landmark mesh and proportional insights.
          </p>
          <Button size="lg" variant="primary" onClick={onStartAnalysis} rightIcon={<Sparkles className="w-4 h-4" />}>
            Open Analysis Workspace ✨
          </Button>
        </div>
      </section>
    </div>
  );
};
