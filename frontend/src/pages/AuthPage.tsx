import React, { useState } from 'react';
import {
  Smile,
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ShieldCheck,
  ChevronLeft,
  ScanFace,
  Layers,
  Heart,
} from 'lucide-react';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import { NavigationPage } from '../components/common/Navbar';

export interface AuthPageProps {
  onNavigate: (page: NavigationPage) => void;
  onAuthSuccess?: (userName: string) => void;
}

type AuthMode = 'login' | 'signup';

export const AuthPage: React.FC<AuthPageProps> = ({ onNavigate, onAuthSuccess }) => {
  const [mode, setMode] = useState<AuthMode>('login');

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loginErrors, setLoginErrors] = useState<Record<string, string>>({});

  // Sign up form state
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirmPassword, setSignupConfirmPassword] = useState('');
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [signupErrors, setSignupErrors] = useState<Record<string, string>>({});

  // Feedback states
  const [showForgotPasswordModal, setShowForgotPasswordModal] = useState(false);
  const [forgotPasswordEmail, setForgotPasswordEmail] = useState('');
  const [forgotPasswordSubmitted, setForgotPasswordSubmitted] = useState(false);
  const [authSuccessMessage, setAuthSuccessMessage] = useState<string | null>(null);

  // Email format validation helper
  const isValidEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email.trim());
  };

  // Validate Login Form
  const validateLogin = (): boolean => {
    const errors: Record<string, string> = {};

    if (!loginEmail.trim()) {
      errors.email = 'Email address is required.';
    } else if (!isValidEmail(loginEmail)) {
      errors.email = 'Please enter a valid email address (e.g. name@example.com).';
    }

    if (!loginPassword) {
      errors.password = 'Password is required.';
    } else if (loginPassword.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
    }

    setLoginErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Validate Sign Up Form
  const validateSignup = (): boolean => {
    const errors: Record<string, string> = {};

    if (!signupName.trim()) {
      errors.name = 'Full name is required.';
    } else if (signupName.trim().length < 2) {
      errors.name = 'Full name must be at least 2 characters.';
    }

    if (!signupEmail.trim()) {
      errors.email = 'Email address is required.';
    } else if (!isValidEmail(signupEmail)) {
      errors.email = 'Please enter a valid email address (e.g. name@example.com).';
    }

    if (!signupPassword) {
      errors.password = 'Password is required.';
    } else if (signupPassword.length < 8) {
      errors.password = 'Password must be at least 8 characters.';
    }

    if (!signupConfirmPassword) {
      errors.confirmPassword = 'Please confirm your password.';
    } else if (signupPassword !== signupConfirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    setSignupErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle Login Submit
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateLogin()) return;

    // Project Notice: Since there is no remote auth backend, we provide a clean, honest frontend demo experience.
    const userName = loginEmail.split('@')[0];
    const formattedName = userName.charAt(0).toUpperCase() + userName.slice(1);
    setAuthSuccessMessage(`Welcome back, ${formattedName}!`);

    if (onAuthSuccess) {
      onAuthSuccess(formattedName);
    }
  };

  // Handle Sign Up Submit
  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateSignup()) return;

    setAuthSuccessMessage(`Account created successfully for ${signupName.trim()}!`);

    if (onAuthSuccess) {
      onAuthSuccess(signupName.trim());
    }
  };

  const handleForgotPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotPasswordEmail.trim() || !isValidEmail(forgotPasswordEmail)) {
      return;
    }
    setForgotPasswordSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FDFCFF] via-[#FAF8FF] to-[#F4F0FD] text-[#3B3A4F] px-4 py-8 sm:py-12">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Navigation & Header Bar */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => onNavigate('landing')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#E8E1F8] text-[#5A576E] hover:text-[#2E2A4A] hover:bg-[#EDE7FF]/60 text-xs sm:text-sm font-semibold transition cursor-pointer shadow-2xs"
          >
            <ChevronLeft className="w-4 h-4 text-[#7C69C9]" />
            <span>Back to Home</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xs text-[#5A576E] hidden sm:inline">Just exploring?</span>
            <button
              onClick={() => onNavigate('workspace')}
              className="px-4 py-2 rounded-full bg-[#E4F0DF] text-[#3F6B3A] border border-[#C9DCC2] text-xs sm:text-sm font-bold hover:bg-[#D6E8D0] transition cursor-pointer"
            >
              Continue as Guest ✨
            </button>
          </div>
        </div>

        {/* Main Content Card Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Column: Brand & Skincare Vision Hero */}
          <div className="lg:col-span-5 rounded-[2.5rem] bg-gradient-to-br from-[#EDE7FF]/80 via-[#F3EDFF] to-[#E4F0DF]/60 p-7 sm:p-10 border border-[#E8E1F8] shadow-sm flex flex-col justify-between space-y-8 relative overflow-hidden">
            {/* Background Decorative Blur Rings */}
            <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-[#B7A4F0]/20 blur-2xl pointer-events-none" />
            <div className="absolute -bottom-12 -left-12 w-48 h-48 rounded-full bg-[#A9C7A1]/20 blur-2xl pointer-events-none" />

            <div className="space-y-6 relative z-10">
              {/* Brand Pill */}
              <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/90 backdrop-blur-md shadow-xs border border-[#E8E1F8]">
                <div className="w-7 h-7 rounded-full bg-[#EDE7FF] text-[#6D5BBA] grid place-items-center">
                  <Smile className="w-4 h-4" />
                </div>
                <span className="font-extrabold text-sm text-[#2E2A4A] tracking-tight">
                  SkinSense AI
                </span>
              </div>

              <div className="space-y-3">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2E2A4A] tracking-tight leading-snug">
                  Personalized Skincare Insights Powered by Computer Vision
                </h2>
                <p className="text-xs sm:text-sm text-[#5A576E] leading-relaxed">
                  Join SkinSense to map your facial contours, identify visible skin features, and track your skin journey with complete privacy.
                </p>
              </div>

              {/* Feature Highlights */}
              <div className="space-y-3 pt-2">
                <div className="flex items-start gap-3 p-3 rounded-2xl bg-white/80 border border-[#EDE7FF] shadow-2xs">
                  <div className="w-8 h-8 rounded-xl bg-[#EDE7FF] text-[#6D5BBA] grid place-items-center shrink-0 mt-0.5">
                    <ScanFace className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-extrabold text-[#2E2A4A]">478-Point Landmark Mesh</div>
                    <div className="text-[11px] text-[#5A576E]">High-precision on-device geometric facial analysis.</div>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-2xl bg-white/80 border border-[#EDE7FF] shadow-2xs">
                  <div className="w-8 h-8 rounded-xl bg-[#E4F0DF] text-[#4E7A49] grid place-items-center shrink-0 mt-0.5">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-extrabold text-[#2E2A4A]">YOLO Skin Feature Detection</div>
                    <div className="text-[11px] text-[#5A576E]">Spots acne, blackheads, whiteheads, and dark spots.</div>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-2xl bg-white/80 border border-[#EDE7FF] shadow-2xs">
                  <div className="w-8 h-8 rounded-xl bg-[#EDE7FF] text-[#6D5BBA] grid place-items-center shrink-0 mt-0.5">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-extrabold text-[#2E2A4A]">Client-First Privacy</div>
                    <div className="text-[11px] text-[#5A576E]">Runs locally in your browser. Biometrics never saved to cloud.</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Architecture Note */}
            <div className="relative z-10 pt-4 border-t border-[#E8E1F8]/80 text-[11px] text-[#68647E] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Free, open biometric exploration • No subscription needed</span>
            </div>
          </div>

          {/* Right Column: Auth Card */}
          <div className="lg:col-span-7 bg-white rounded-[2.5rem] p-6 sm:p-10 border border-[#F0ECFA] shadow-[0_12px_40px_-15px_rgba(124,100,200,0.18)] flex flex-col justify-between space-y-6">
            {/* Mode Switcher Tabs */}
            <div className="flex rounded-full bg-[#EDE7FF] p-1.5 border border-[#DCD3F8]">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setAuthSuccessMessage(null);
                  setLoginErrors({});
                }}
                className={`flex-1 py-2.5 text-xs sm:text-sm font-extrabold rounded-full transition-all cursor-pointer ${
                  mode === 'login'
                    ? 'bg-white text-[#5B4B9E] shadow-sm'
                    : 'text-[#5A576E] hover:text-[#2E2A4A]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setAuthSuccessMessage(null);
                  setSignupErrors({});
                }}
                className={`flex-1 py-2.5 text-xs sm:text-sm font-extrabold rounded-full transition-all cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-white text-[#5B4B9E] shadow-sm'
                    : 'text-[#5A576E] hover:text-[#2E2A4A]'
                }`}
              >
                Create Account
              </button>
            </div>

            {/* Auth Success Banner */}
            {authSuccessMessage && (
              <div className="p-5 bg-[#F3F8F1] border border-[#DDEBD8] rounded-[1.75rem] space-y-3">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#4E7A49] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h3 className="text-sm font-extrabold text-[#25421F]">{authSuccessMessage}</h3>
                    <p className="text-xs text-[#3F6B3A] leading-relaxed">
                      Form validation successful! This project is architected as an in-browser AI tool without a remote user database, so all features are unlocked and ready for you right now.
                    </p>
                  </div>
                </div>
                <div className="pt-2 flex justify-end">
                  <button
                    onClick={() => onNavigate('workspace')}
                    className="px-5 py-2.5 rounded-full bg-[#7C69C9] hover:bg-[#6D5BBA] text-white text-xs font-bold transition shadow-sm flex items-center gap-2 cursor-pointer"
                  >
                    <span>Proceed to Workspace</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* LOGIN FORM */}
            {mode === 'login' && !authSuccessMessage && (
              <form onSubmit={handleLoginSubmit} className="space-y-5">
                <div>
                  <h3 className="text-2xl font-extrabold text-[#2E2A4A]">Sign In to Your Account</h3>
                  <p className="text-xs sm:text-sm text-[#5A576E] mt-1">
                    Enter your details to access your face scans and skincare insights.
                  </p>
                </div>

                <div className="space-y-4">
                  {/* Email Field */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#2E2A4A] flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-[#7C69C9]" />
                      <span>Email Address</span>
                    </label>
                    <div className="relative">
                      <input
                        type="email"
                        placeholder="you@example.com"
                        value={loginEmail}
                        onChange={(e) => {
                          setLoginEmail(e.target.value);
                          if (loginErrors.email) setLoginErrors((prev) => ({ ...prev, email: '' }));
                        }}
                        className={`w-full px-4 py-3 rounded-2xl border text-xs sm:text-sm text-[#2E2A4A] placeholder-[#8E8B9E] transition focus:outline-none focus:ring-2 ${
                          loginErrors.email
                            ? 'border-rose-400 bg-rose-50/40 focus:ring-rose-300'
                            : 'border-[#E8E1F8] bg-[#FAF8FF]/60 focus:ring-[#7C69C9]/40 focus:bg-white'
                        }`}
                      />
                    </div>
                    {loginErrors.email && (
                      <p className="text-[11px] text-rose-600 flex items-center gap-1 mt-1">
                        <AlertCircle className="w-3 h-3" />
                        <span>{loginErrors.email}</span>
                      </p>
                    )}
                  </div>

                  {/* Password Field */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#2E2A4A] flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-[#7C69C9]" />
                      <span>Password</span>
                    </label>
                    <div className="relative">
                      <input
                        type={showLoginPassword ? 'text' : 'password'}
                        placeholder="••••••••"
                        value={loginPassword}
                        onChange={(e) => {
                          setLoginPassword(e.target.value);
                          if (loginErrors.password) setLoginErrors((prev) => ({ ...prev, password: '' }));
                        }}
                        className={`w-full px-4 py-3 pr-11 rounded-2xl border text-xs sm:text-sm text-[#2E2A4A] placeholder-[#8E8B9E] transition focus:outline-none focus:ring-2 ${
                          loginErrors.password
                            ? 'border-rose-400 bg-rose-50/40 focus:ring-rose-300'
                            : 'border-[#E8E1F8] bg-[#FAF8FF]/60 focus:ring-[#7C69C9]/40 focus:bg-white'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword(!showLoginPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#7C69C9] hover:text-[#5B4B9E] cursor-pointer"
                        aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                      >
                        {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {loginErrors.password && (
                      <p className="text-[11px] text-rose-600 flex items-center gap-1 mt-1">
                        <AlertCircle className="w-3 h-3" />
                        <span>{loginErrors.password}</span>
                      </p>
                    )}
                  </div>

                  {/* Remember Me & Forgot Password */}
                  <div className="flex items-center justify-between text-xs pt-1">
                    <label className="flex items-center gap-2 cursor-pointer select-none text-[#5A576E] hover:text-[#2E2A4A]">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="rounded text-[#7C69C9] focus:ring-[#7C69C9] accent-[#7C69C9]"
                      />
                      <span>Remember me</span>
                    </label>

                    <button
                      type="button"
                      onClick={() => {
                        setShowForgotPasswordModal(true);
                        setForgotPasswordEmail(loginEmail);
                      }}
                      className="text-[#7C69C9] hover:text-[#5B4B9E] font-bold transition cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  className="w-full py-3.5 px-6 rounded-full bg-[#7C69C9] hover:bg-[#6D5BBA] text-white text-sm font-extrabold shadow-md shadow-[#7C69C9]/25 transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {/* Switch to Sign Up */}
                <div className="text-center text-xs text-[#5A576E] pt-2">
                  <span>Don&apos;t have an account yet? </span>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signup');
                      setSignupErrors({});
                    }}
                    className="font-extrabold text-[#7C69C9] hover:text-[#5B4B9E] cursor-pointer"
                  >
                    Create a free account
                  </button>
                </div>
              </form>
            )}

            {/* SIGN UP FORM */}
            {mode === 'signup' && !authSuccessMessage && (
              <form onSubmit={handleSignupSubmit} className="space-y-4">
                <div>
                  <h3 className="text-2xl font-extrabold text-[#2E2A4A]">Create Your SkinSense Account</h3>
                  <p className="text-xs sm:text-sm text-[#5A576E] mt-1">
                    Set up your profile to track your skincare progress over time.
                  </p>
                </div>

                <div className="space-y-3.5">
                  {/* Full Name */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#2E2A4A] flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-[#7C69C9]" />
                      <span>Full Name</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Jane Doe"
                      value={signupName}
                      onChange={(e) => {
                        setSignupName(e.target.value);
                        if (signupErrors.name) setSignupErrors((prev) => ({ ...prev, name: '' }));
                      }}
                      className={`w-full px-4 py-2.5 rounded-2xl border text-xs sm:text-sm text-[#2E2A4A] placeholder-[#8E8B9E] transition focus:outline-none focus:ring-2 ${
                        signupErrors.name
                          ? 'border-rose-400 bg-rose-50/40 focus:ring-rose-300'
                          : 'border-[#E8E1F8] bg-[#FAF8FF]/60 focus:ring-[#7C69C9]/40 focus:bg-white'
                      }`}
                    />
                    {signupErrors.name && (
                      <p className="text-[11px] text-rose-600 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        <span>{signupErrors.name}</span>
                      </p>
                    )}
                  </div>

                  {/* Email Field */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#2E2A4A] flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-[#7C69C9]" />
                      <span>Email Address</span>
                    </label>
                    <input
                      type="email"
                      placeholder="you@example.com"
                      value={signupEmail}
                      onChange={(e) => {
                        setSignupEmail(e.target.value);
                        if (signupErrors.email) setSignupErrors((prev) => ({ ...prev, email: '' }));
                      }}
                      className={`w-full px-4 py-2.5 rounded-2xl border text-xs sm:text-sm text-[#2E2A4A] placeholder-[#8E8B9E] transition focus:outline-none focus:ring-2 ${
                        signupErrors.email
                          ? 'border-rose-400 bg-rose-50/40 focus:ring-rose-300'
                          : 'border-[#E8E1F8] bg-[#FAF8FF]/60 focus:ring-[#7C69C9]/40 focus:bg-white'
                      }`}
                    />
                    {signupErrors.email && (
                      <p className="text-[11px] text-rose-600 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        <span>{signupErrors.email}</span>
                      </p>
                    )}
                  </div>

                  {/* Password & Confirm Password Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-[#2E2A4A] flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5 text-[#7C69C9]" />
                        <span>Password</span>
                      </label>
                      <div className="relative">
                        <input
                          type={showSignupPassword ? 'text' : 'password'}
                          placeholder="Min 8 characters"
                          value={signupPassword}
                          onChange={(e) => {
                            setSignupPassword(e.target.value);
                            if (signupErrors.password) setSignupErrors((prev) => ({ ...prev, password: '' }));
                          }}
                          className={`w-full px-4 py-2.5 pr-10 rounded-2xl border text-xs sm:text-sm text-[#2E2A4A] placeholder-[#8E8B9E] transition focus:outline-none focus:ring-2 ${
                            signupErrors.password
                              ? 'border-rose-400 bg-rose-50/40 focus:ring-rose-300'
                              : 'border-[#E8E1F8] bg-[#FAF8FF]/60 focus:ring-[#7C69C9]/40 focus:bg-white'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowSignupPassword(!showSignupPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7C69C9] hover:text-[#5B4B9E] cursor-pointer"
                        >
                          {showSignupPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                      {signupErrors.password && (
                        <p className="text-[11px] text-rose-600 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          <span>{signupErrors.password}</span>
                        </p>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-[#2E2A4A] flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5 text-[#7C69C9]" />
                        <span>Confirm Password</span>
                      </label>
                      <div className="relative">
                        <input
                          type={showConfirmPassword ? 'text' : 'password'}
                          placeholder="Re-enter password"
                          value={signupConfirmPassword}
                          onChange={(e) => {
                            setSignupConfirmPassword(e.target.value);
                            if (signupErrors.confirmPassword)
                              setSignupErrors((prev) => ({ ...prev, confirmPassword: '' }));
                          }}
                          className={`w-full px-4 py-2.5 pr-10 rounded-2xl border text-xs sm:text-sm text-[#2E2A4A] placeholder-[#8E8B9E] transition focus:outline-none focus:ring-2 ${
                            signupErrors.confirmPassword
                              ? 'border-rose-400 bg-rose-50/40 focus:ring-rose-300'
                              : 'border-[#E8E1F8] bg-[#FAF8FF]/60 focus:ring-[#7C69C9]/40 focus:bg-white'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7C69C9] hover:text-[#5B4B9E] cursor-pointer"
                        >
                          {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                      {signupErrors.confirmPassword && (
                        <p className="text-[11px] text-rose-600 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          <span>{signupErrors.confirmPassword}</span>
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  className="w-full py-3.5 px-6 rounded-full bg-[#7C69C9] hover:bg-[#6D5BBA] text-white text-sm font-extrabold shadow-md shadow-[#7C69C9]/25 transition-all cursor-pointer flex items-center justify-center gap-2 mt-2"
                >
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {/* Switch to Login */}
                <div className="text-center text-xs text-[#5A576E] pt-2">
                  <span>Already have an account? </span>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setLoginErrors({});
                    }}
                    className="font-extrabold text-[#7C69C9] hover:text-[#5B4B9E] cursor-pointer"
                  >
                    Return to Sign In
                  </button>
                </div>
              </form>
            )}

            {/* Privacy Transparency Pill */}
            <div className="p-3.5 rounded-2xl bg-[#FAF8FF] border border-[#F0ECFA] text-[11px] text-[#5A576E] flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#7C69C9] shrink-0" />
              <span>
                <strong>Privacy Guaranteed:</strong> MediaPipe & facial models run 100% on-device in WebAssembly.
              </span>
            </div>
          </div>
        </div>

        {/* Global Disclaimer Banner */}
        <DisclaimerBanner />
      </div>

      {/* Forgot Password Modal */}
      {showForgotPasswordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-[2rem] max-w-md w-full p-6 sm:p-8 border border-[#F0ECFA] shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-[#F0ECFA]">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#EDE7FF] text-[#6D5BBA] grid place-items-center">
                  <Lock className="w-4 h-4" />
                </div>
                <h3 className="font-extrabold text-base text-[#2E2A4A]">Password Reset</h3>
              </div>
              <button
                onClick={() => {
                  setShowForgotPasswordModal(false);
                  setForgotPasswordSubmitted(false);
                }}
                className="text-[#5A576E] hover:text-[#2E2A4A] text-xs font-bold cursor-pointer"
              >
                Close
              </button>
            </div>

            {forgotPasswordSubmitted ? (
              <div className="space-y-4 text-center py-2">
                <div className="w-12 h-12 rounded-full bg-[#E4F0DF] text-[#4E7A49] grid place-items-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-extrabold text-sm text-[#2E2A4A]">Direct Access Available</h4>
                  <p className="text-xs text-[#5A576E] leading-relaxed">
                    Because this AI Face Analyzer operates as a private client-side application, password resets are not required. You can continue directly to your workspace with all models active!
                  </p>
                </div>
                <button
                  onClick={() => {
                    setShowForgotPasswordModal(false);
                    onNavigate('workspace');
                  }}
                  className="w-full py-2.5 rounded-full bg-[#7C69C9] text-white text-xs font-bold hover:bg-[#6D5BBA] transition cursor-pointer"
                >
                  Go to Workspace Now
                </button>
              </div>
            ) : (
              <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
                <p className="text-xs text-[#5A576E] leading-relaxed">
                  Enter your email address below to receive password assistance.
                </p>
                <div className="space-y-1">
                  <input
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={forgotPasswordEmail}
                    onChange={(e) => setForgotPasswordEmail(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl border border-[#E8E1F8] bg-[#FAF8FF] text-xs sm:text-sm text-[#2E2A4A] focus:outline-none focus:ring-2 focus:ring-[#7C69C9]/40"
                  />
                </div>
                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowForgotPasswordModal(false)}
                    className="px-4 py-2 rounded-full text-xs font-semibold text-[#5A576E] hover:bg-[#EDE7FF] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-full bg-[#7C69C9] text-white text-xs font-bold hover:bg-[#6D5BBA] transition cursor-pointer"
                  >
                    Send Instructions
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
