import React, { useState } from 'react';
import { Scan, History, BookOpen, Shield, Menu, X, Activity, Smile, User, LogIn, LogOut } from 'lucide-react';
import { Badge } from './Badge';

export type NavigationPage = 'landing' | 'workspace' | 'results' | 'progress' | 'education' | 'privacy' | 'auth';

export interface NavbarProps {
  currentPage: NavigationPage;
  onNavigate: (page: NavigationPage) => void;
  hasActiveResult: boolean;
  backendOnline: boolean;
  modelConfigured: boolean;
  userName?: string | null;
  onLogout?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  onNavigate,
  hasActiveResult,
  backendOnline,
  modelConfigured,
  userName,
  onLogout,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'landing' as NavigationPage, label: 'Home', icon: <Smile className="w-4 h-4" /> },
    { id: 'workspace' as NavigationPage, label: 'Workspace', icon: <Scan className="w-4 h-4" /> },
    ...(hasActiveResult
      ? [{ id: 'results' as NavigationPage, label: 'Results', icon: <Activity className="w-4 h-4" /> }]
      : []),
    { id: 'progress' as NavigationPage, label: 'History', icon: <History className="w-4 h-4" /> },
    { id: 'education' as NavigationPage, label: 'Skincare Science', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'privacy' as NavigationPage, label: 'Privacy & Settings', icon: <Shield className="w-4 h-4" /> },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#F0ECFA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div
            onClick={() => onNavigate('landing')}
            className="flex items-center gap-2.5 cursor-pointer select-none group"
          >
            <div className="w-8 h-8 rounded-full bg-[#EDE7FF] text-[#6D5BBA] grid place-items-center group-hover:scale-105 transition-all shadow-xs">
              <Smile className="w-4 h-4" />
            </div>
            <div>
              <span className="font-extrabold text-base sm:text-lg text-[#2E2A4A] tracking-tight block leading-none">
                AI Face Analyzer
              </span>
              <span className="text-[10px] uppercase tracking-wider text-[#7C69C9] font-bold block mt-0.5">
                Facial Geometry & Skin Insights ✨
              </span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const active = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs lg:text-sm font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#EDE7FF] text-[#5B4B9E] font-bold shadow-xs'
                      : 'text-[#5A576E] hover:text-[#2E2A4A] hover:bg-[#EDE7FF]/60'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Backend Status & Auth */}
          <div className="hidden sm:flex items-center gap-3">
            {backendOnline ? (
              modelConfigured ? (
                <Badge variant="sage" size="sm" title="FastAPI connected; YOLOv8 model loaded and ready">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Model Ready (YOLO)
                </Badge>
              ) : (
                <Badge variant="amber" size="sm" title="FastAPI connected; YOLO weights unconfigured">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  Model Unconfigured
                </Badge>
              )
            ) : (
              <Badge variant="neutral" size="sm" title="FastAPI server not detected; browser landmark engine active">
                <span className="w-1.5 h-1.5 rounded-full bg-[#B7A4F0]" />
                Browser Only
              </Badge>
            )}

            {/* Account / Sign In Button */}
            {userName ? (
              <div className="flex items-center gap-1.5 pl-2 border-l border-[#F0ECFA]">
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EDE7FF] text-[#5B4B9E] text-xs font-bold shadow-2xs">
                  <User className="w-3.5 h-3.5 text-[#7C69C9]" />
                  <span className="max-w-[100px] truncate">{userName}</span>
                </div>
                {onLogout && (
                  <button
                    onClick={onLogout}
                    title="Sign Out"
                    className="p-1.5 rounded-full hover:bg-rose-50 text-[#5A576E] hover:text-rose-600 transition cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ) : (
              <button
                onClick={() => onNavigate('auth')}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                  currentPage === 'auth'
                    ? 'bg-[#7C69C9] text-white shadow-xs'
                    : 'bg-[#EDE7FF] text-[#5B4B9E] hover:bg-[#DCD3F8]'
                }`}
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )}
          </div>

          {/* Mobile hamburger */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-[#2E2A4A] hover:bg-[#EDE7FF] focus:outline-none cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#F0ECFA] bg-white px-4 pt-2 pb-4 space-y-1 shadow-lg">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                onNavigate(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-sm font-semibold text-left cursor-pointer ${
                currentPage === item.id
                  ? 'bg-[#7C69C9] text-white shadow-xs'
                  : 'text-[#5A576E] hover:bg-[#EDE7FF]'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
          {/* Mobile Account item */}
          <button
            onClick={() => {
              if (userName && onLogout) {
                onLogout();
              } else {
                onNavigate('auth');
              }
              setMobileMenuOpen(false);
            }}
            className="w-full flex items-center justify-between px-4 py-2.5 rounded-2xl text-sm font-bold text-left cursor-pointer bg-[#EDE7FF] text-[#5B4B9E] mt-2"
          >
            <div className="flex items-center gap-3">
              <User className="w-4 h-4 text-[#7C69C9]" />
              <span>{userName ? `Signed in as ${userName}` : 'Sign In / Register'}</span>
            </div>
            {userName && <span className="text-xs text-rose-500 font-normal">Sign Out</span>}
          </button>

          <div className="pt-2 border-t border-[#F0ECFA] flex items-center justify-between text-xs text-[#5A576E]">
            <span>System Status:</span>
            <span>{backendOnline ? (modelConfigured ? 'YOLO Active' : 'Backend Connected') : 'Browser Only'}</span>
          </div>
        </div>
      )}
    </header>
  );
};
