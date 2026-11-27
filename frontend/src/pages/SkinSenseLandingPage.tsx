import React, { useState } from 'react';
import {
  ScanFace,
  Smile,
  Network,
  MousePointerClick,
  Ruler,
  FileText,
  Upload,
  Cpu,
  Eye,
  Lock,
  ShieldCheck,
  Trash2,
  Heart,
  Zap,
  Menu,
  X,
  LucideIcon,
  Sparkles,
} from 'lucide-react';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import './SkinSenseHome.css';

export interface SkinSenseLandingPageProps {
  onStartAnalysis: () => void;
  onExploreEducation?: () => void;
  onViewHistory?: () => void;
  onNavigateAuth?: () => void;
  userName?: string | null;
}

const LINKS: [string, string][] = [
  ['#home', 'Home'],
  ['#about', 'About'],
  ['#features', 'Features'],
  ['#how', 'How it works'],
];

const TONES: [string, string][] = [
  ['bg-[#EDE7FF]', 'text-[#6D5BBA]'],
  ['bg-[#E4F0DF]', 'text-[#5C8A57]'],
];

interface FeatureItem {
  icon: LucideIcon;
  title: string;
  description: string;
}

const FEATURES: FeatureItem[] = [
  {
    icon: ScanFace,
    title: 'AI skin detection',
    description: 'Spots acne, blackheads, whiteheads, dark spots and acne scars and shows them on your photo.',
  },
  {
    icon: Smile,
    title: 'Face shape analysis',
    description: 'Find out whether your face is oval, round, square, heart or long.',
  },
  {
    icon: Network,
    title: '478 facial landmarks',
    description: 'A detailed map of points across your face, powered by MediaPipe.',
  },
  {
    icon: MousePointerClick,
    title: 'Interactive face regions',
    description: 'Tap forehead, cheeks, nose or chin to see what we found there.',
  },
  {
    icon: Ruler,
    title: 'Anthropometric measurements',
    description: 'Friendly facial measurements and ratios, calculated from landmarks.',
  },
  {
    icon: FileText,
    title: 'Scan history & reports',
    description: 'Save every scan and look back at your progress anytime.',
  },
];

const STEPS: FeatureItem[] = [
  {
    icon: Upload,
    title: 'Upload or capture a photo',
    description: 'Pick a picture or take a quick selfie.',
  },
  {
    icon: Cpu,
    title: 'AI analyzes facial features',
    description: 'We map your face and look closely at your skin.',
  },
  {
    icon: Eye,
    title: 'View personalized results',
    description: 'Explore your results region by region.',
  },
];

const WHY: FeatureItem[] = [
  {
    icon: Heart,
    title: 'Easy to understand',
    description: 'Plain-language results, no jargon.',
  },
  {
    icon: Eye,
    title: 'See it on your face',
    description: 'Visual overlays show every finding.',
  },
  {
    icon: Zap,
    title: 'Quick and simple',
    description: 'Photo in, results out.',
  },
  {
    icon: FileText,
    title: 'Keep your progress',
    description: 'Reports and history in one place.',
  },
];

const PRIVACY: FeatureItem[] = [
  {
    icon: Lock,
    title: 'Private by design',
    description: 'Your photos are processed on-device and used only for your active analysis.',
  },
  {
    icon: ShieldCheck,
    title: 'Client-side processing',
    description: 'MediaPipe landmark geometry executes directly inside your browser.',
  },
  {
    icon: Trash2,
    title: 'You are in control',
    description: 'Your scan history is stored locally in your browser and can be cleared anytime.',
  },
];

const Heading: React.FC<{ tag: string; children: React.ReactNode }> = ({ tag, children }) => (
  <div className="text-center max-w-2xl mx-auto mb-14">
    <span className="inline-block bg-[#E4F0DF] text-[#4E7A49] rounded-full px-4 py-1.5 text-sm font-semibold mb-4">
      {tag}
    </span>
    <h2 className="text-3xl md:text-5xl font-extrabold text-[#2E2A4A] leading-tight">{children}</h2>
  </div>
);

const Tag: React.FC<{ className?: string; children: React.ReactNode }> = ({ className = '', children }) => (
  <div className={`ss-bob absolute rounded-full px-4 py-2 text-sm font-semibold shadow-lg select-none ${className}`}>
    {children}
  </div>
);

function FaceIllustration() {
  return (
    <svg viewBox="0 0 320 360" className="w-full h-full" role="img" aria-label="Illustration of a smiling face">
      <path d="M60 330C40 200 70 40 160 40s120 160 100 290z" fill="#B7A4F0" />
      <ellipse cx="160" cy="330" rx="80" ry="40" fill="#C9D9C3" />
      <path d="M160 85c-52 0-72 40-70 92 2 60 30 108 70 108s68-48 70-108c2-52-18-92-70-92z" fill="#F7D9C8" />
      <path d="M92 150c20-50 60-70 100-62 30 6 46 30 48 62-30-22-80-28-148 0z" fill="#B7A4F0" />
      <g stroke="#5B4B9E" strokeWidth="4" strokeLinecap="round" fill="none">
        <path d="M120 178q12 9 24 0M176 178q12 9 24 0" />
        <path d="M130 235q30 24 60 0" />
      </g>
      <circle cx="112" cy="212" r="14" fill="#F4A9A8" fillOpacity=".5" />
      <circle cx="208" cy="212" r="14" fill="#F4A9A8" fillOpacity=".5" />
      <path d="M160 190q-6 16 0 22" stroke="#E5B8A0" strokeWidth="4" fill="none" strokeLinecap="round" />
      <ellipse cx="160" cy="185" rx="82" ry="108" fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="2 8" strokeLinecap="round" />
    </svg>
  );
}

export const SkinSenseLandingPage: React.FC<SkinSenseLandingPageProps> = ({
  onStartAnalysis,
  onExploreEducation,
  onViewHistory,
  onNavigateAuth,
  userName,
}) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="ss min-h-screen">
      {/* Floating SkinSense Pill Navigation */}
      <header className="sticky top-0 z-40 px-3 pt-3">
        <div className="max-w-6xl mx-auto bg-white/90 backdrop-blur rounded-full shadow-[0_8px_30px_-10px_rgba(124,100,200,.35)] px-5 h-14 flex items-center justify-between border border-[#F0ECFA]">
          <a href="#home" className="font-extrabold text-[#2E2A4A] flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-[#EDE7FF] text-[#6D5BBA] grid place-items-center">
              <Smile size={16} />
            </span>
            <span>AI Face Analyzer</span>
          </a>

          <nav className="hidden md:flex gap-1 text-sm font-semibold">
            {LINKS.map(([h, t]) => (
              <a
                key={h}
                href={h}
                className="px-4 py-2 rounded-full hover:bg-[#EDE7FF] hover:text-[#5B4B9E] transition"
              >
                {t}
              </a>
            ))}
            {onExploreEducation && (
              <button
                onClick={onExploreEducation}
                className="px-4 py-2 rounded-full hover:bg-[#EDE7FF] hover:text-[#5B4B9E] transition cursor-pointer"
              >
                Skincare Science
              </button>
            )}
            {onViewHistory && (
              <button
                onClick={onViewHistory}
                className="px-4 py-2 rounded-full hover:bg-[#EDE7FF] hover:text-[#5B4B9E] transition cursor-pointer"
              >
                History
              </button>
            )}
          </nav>

          <div className="flex items-center gap-2">
            {onNavigateAuth && (
              userName ? (
                <button
                  onClick={onNavigateAuth}
                  className="hidden sm:flex items-center gap-1.5 text-xs font-bold px-3.5 py-1.5 rounded-full bg-[#EDE7FF] text-[#5B4B9E] hover:bg-[#DCD3F8] transition cursor-pointer"
                >
                  <Smile size={14} className="text-[#7C69C9]" />
                  <span className="max-w-[90px] truncate">{userName}</span>
                </button>
              ) : (
                <button
                  onClick={onNavigateAuth}
                  className="hidden sm:block text-xs sm:text-sm font-bold px-4 py-2 rounded-full border border-[#E8E1F8] text-[#5B4B9E] hover:bg-[#EDE7FF] transition cursor-pointer"
                >
                  Sign In
                </button>
              )
            )}
            <button
              onClick={onStartAnalysis}
              className="hidden sm:block text-sm font-semibold px-4 py-2 rounded-full hover:bg-[#E4F0DF] transition cursor-pointer text-[#2E2A4A]"
            >
              Start scan
            </button>
            <button
              onClick={onStartAnalysis}
              className="ss-btn bg-[#7C69C9] hover:bg-[#6D5BBA] text-white text-sm font-bold px-5 py-2.5 rounded-full cursor-pointer shadow-md shadow-[#7C69C9]/25 flex items-center gap-1.5"
            >
              <Sparkles size={14} />
              <span>Get started</span>
            </button>
            <button
              className="md:hidden p-1.5 text-[#2E2A4A] rounded-full hover:bg-[#EDE7FF]"
              aria-label="Toggle menu"
              onClick={() => setOpen(!open)}
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile menu dropdown */}
        {open && (
          <div className="md:hidden max-w-6xl mx-auto mt-2 bg-white rounded-3xl shadow-xl border border-[#F0ECFA] flex flex-col gap-2 p-5 font-semibold text-[#2E2A4A]">
            {onNavigateAuth && (
              <button
                onClick={() => {
                  setOpen(false);
                  onNavigateAuth();
                }}
                className="px-3 py-2 rounded-xl text-left bg-[#EDE7FF] text-[#5B4B9E] font-bold"
              >
                {userName ? `Account: ${userName}` : 'Sign In / Register'}
              </button>
            )}
            {LINKS.map(([h, t]) => (
              <a
                key={h}
                href={h}
                className="px-3 py-2 rounded-xl hover:bg-[#EDE7FF]"
                onClick={() => setOpen(false)}
              >
                {t}
              </a>
            ))}
            {onExploreEducation && (
              <button
                onClick={() => {
                  setOpen(false);
                  onExploreEducation();
                }}
                className="text-left px-3 py-2 rounded-xl hover:bg-[#EDE7FF]"
              >
                Skincare Science
              </button>
            )}
            {onViewHistory && (
              <button
                onClick={() => {
                  setOpen(false);
                  onViewHistory();
                }}
                className="text-left px-3 py-2 rounded-xl hover:bg-[#EDE7FF]"
              >
                History
              </button>
            )}
            <button
              onClick={() => {
                setOpen(false);
                onStartAnalysis();
              }}
              className="mt-2 text-center bg-[#7C69C9] text-white py-3 rounded-full font-bold"
            >
              Start face analysis
            </button>
          </div>
        )}
      </header>

      <main>
        {/* Hero Section */}
        <section id="home" className="relative max-w-6xl mx-auto px-5 pt-12 pb-24 grid md:grid-cols-2 gap-10 items-center overflow-hidden md:overflow-visible">
          <div className="ss-blob absolute -z-10 top-0 right-0 w-[420px] h-[420px] bg-[#EDE7FF] rounded-[60%_40%_30%_70%]" />
          <div className="ss-blob absolute -z-10 bottom-0 left-0 w-60 h-60 bg-[#E4F0DF] rounded-[40%_60%_60%_40%]" />

          <div>
            <h1 className="text-4xl md:text-6xl font-extrabold text-[#2E2A4A] leading-[1.08]">
              Get to know your skin, one friendly scan at a time.
            </h1>
            <p className="mt-6 text-lg max-w-md leading-relaxed text-[#3B3A4F]">
              Upload a selfie or use your camera. AI Face Analyzer finds your face shape, maps 478 landmarks and shows skin concerns right on your photo.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <button
                onClick={onStartAnalysis}
                className="ss-btn bg-[#7C69C9] hover:bg-[#6D5BBA] text-white font-bold px-8 py-4 rounded-full shadow-lg shadow-[#7C69C9]/30 cursor-pointer"
              >
                Start face analysis
              </button>
              <a
                href="#features"
                className="ss-btn bg-[#E4F0DF] hover:bg-[#d8e8d2] text-[#3F6B3A] font-bold px-8 py-4 rounded-full"
              >
                Explore features
              </a>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[380px]">
            <div className="aspect-square rounded-[3rem] bg-gradient-to-br from-[#F4F0FF] to-[#E9F3E5] p-6 shadow-xl border border-white">
              <FaceIllustration />
            </div>
            <Tag className="bg-[#7C69C9] text-white -top-3 -left-2 md:-left-8">Oval face shape</Tag>
            <Tag className="bg-[#A9C7A1] text-[#25421F] top-1/2 -right-2 md:-right-8">Cheeks: clear</Tag>
            <Tag className="bg-white text-[#5B4B9E] -bottom-3 left-6">3 spots found</Tag>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="max-w-6xl mx-auto px-5 py-20">
          <Heading tag="Features">Everything you need to understand your face</Heading>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(({ icon: Icon, title, description }, n) => (
              <div key={title} className="ss-card bg-white rounded-[2rem] p-7 border border-[#F0ECFA]">
                <div
                  className={`${TONES[n % 2][0]} ${TONES[n % 2][1]} w-14 h-14 rounded-2xl grid place-items-center mb-5`}
                >
                  <Icon size={28} />
                </div>
                <h3 className="font-extrabold text-xl text-[#2E2A4A] mb-2">{title}</h3>
                <p className="leading-relaxed text-[#5A576E]">{description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how" className="bg-[#F6F3FF] py-20">
          <div className="max-w-6xl mx-auto px-5">
            <Heading tag="How it works">Three easy steps</Heading>
            <div className="grid md:grid-cols-3 gap-6">
              {STEPS.map(({ icon: Icon, title, description }, n) => (
                <div key={title} className="ss-card bg-white rounded-[2rem] p-8 text-center border border-[#F0ECFA]">
                  <div
                    className={`relative mx-auto w-20 h-20 rounded-full ${TONES[n % 2][0]} ${TONES[n % 2][1]} grid place-items-center mb-5`}
                  >
                    <Icon size={36} />
                    <span className="absolute -top-1 -right-1 w-7 h-7 rounded-full bg-[#2E2A4A] text-white text-sm font-bold grid place-items-center">
                      {n + 1}
                    </span>
                  </div>
                  <h3 className="font-extrabold text-xl text-[#2E2A4A] mb-2">{title}</h3>
                  <p className="text-[#5A576E] leading-relaxed">{description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Why Choose Section */}
        <section id="about" className="max-w-6xl mx-auto px-5 py-20">
          <Heading tag="Why choose AI Face Analyzer">Skin analysis that feels approachable</Heading>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {WHY.map(({ icon: Icon, title, description }, n) => (
              <div
                key={title}
                className={`ss-card rounded-[2rem] p-6 ${TONES[(n + 1) % 2][0]} border border-white/50`}
              >
                <div className={`${TONES[(n + 1) % 2][1]} mb-4`}>
                  <Icon size={28} />
                </div>
                <h3 className="font-extrabold text-[#2E2A4A] mb-1">{title}</h3>
                <p className="text-sm text-[#5A576E]">{description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Privacy Section */}
        <section className="max-w-6xl mx-auto px-5 pb-16">
          <div className="rounded-[2.5rem] bg-[#DDEBD8] p-8 md:p-14">
            <Heading tag="Privacy and image security">Your photos are safe with us</Heading>
            <div className="grid md:grid-cols-3 gap-5">
              {PRIVACY.map(({ icon: Icon, title, description }) => (
                <div key={title} className="bg-white/80 backdrop-blur rounded-3xl p-6 flex gap-4">
                  <span className="text-[#4E7A49] mt-1 shrink-0">
                    <Icon size={24} />
                  </span>
                  <div>
                    <h3 className="font-extrabold text-[#2E2A4A]">{title}</h3>
                    <p className="text-sm mt-1 text-[#5A576E] leading-relaxed">{description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Academic Non-Medical Disclaimer Banner */}
        <section className="max-w-4xl mx-auto px-5 pb-20">
          <DisclaimerBanner />
        </section>

        {/* Final CTA */}
        <section className="max-w-6xl mx-auto px-5 pb-24">
          <div className="rounded-[2.5rem] bg-gradient-to-br from-[#8B79D6] to-[#B7A4F0] text-white text-center p-10 md:p-16 shadow-xl">
            <h2 className="text-3xl md:text-5xl font-extrabold leading-tight">
              Ready to meet your skin?
            </h2>
            <p className="mt-4 text-lg text-white/90 max-w-md mx-auto">
              Upload a photo or open your camera to get started with your instant facial scan.
            </p>
            <button
              onClick={onStartAnalysis}
              className="ss-btn mt-8 bg-white text-[#5B4B9E] font-bold px-10 py-4 rounded-full shadow-lg hover:bg-white/95 cursor-pointer text-base"
            >
              Start face analysis
            </button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#F6F3FF] rounded-t-[2.5rem] border-t border-[#F0ECFA]">
        <div className="max-w-6xl mx-auto px-5 py-14 grid md:grid-cols-4 gap-10 text-sm text-[#5A576E]">
          <div className="md:col-span-2">
            <div className="font-extrabold text-lg text-[#2E2A4A] mb-3 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#EDE7FF] text-[#6D5BBA] grid place-items-center">
                <Smile size={14} />
              </span>
              AI Face Analyzer
            </div>
            <p className="max-w-sm leading-relaxed">
              AI-powered facial and skin analysis. A BCA final year project. Results are informational and educational, not a clinical medical diagnosis.
            </p>
          </div>
          <div className="space-y-2">
            <div className="font-extrabold text-[#2E2A4A]">Explore</div>
            {LINKS.map(([h, t]) => (
              <a key={h} className="block hover:text-[#6D5BBA] transition" href={h}>
                {t}
              </a>
            ))}
            {onExploreEducation && (
              <button
                onClick={onExploreEducation}
                className="block hover:text-[#6D5BBA] transition text-left cursor-pointer"
              >
                Skincare Science
              </button>
            )}
            {onViewHistory && (
              <button
                onClick={onViewHistory}
                className="block hover:text-[#6D5BBA] transition text-left cursor-pointer"
              >
                Scan History
              </button>
            )}
          </div>
          <div className="space-y-2">
            <div className="font-extrabold text-[#2E2A4A]">Project</div>
            <a className="block hover:text-[#6D5BBA] transition" href="#about">
              Documentation
            </a>
            <a className="block hover:text-[#6D5BBA] transition" href="#about">
              Privacy & On-Device Security
            </a>
            <button
              onClick={onStartAnalysis}
              className="block hover:text-[#6D5BBA] transition text-left cursor-pointer font-semibold text-[#6D5BBA]"
            >
              Launch Workspace →
            </button>
          </div>
        </div>
        <div className="text-center text-xs pb-8 text-[#8E8B9E]">
          © 2026 AI Face Analyzer · Mody University BCA Minor Project
        </div>
      </footer>
    </div>
  );
};

export default SkinSenseLandingPage;
