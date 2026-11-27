import React, { useState, useEffect } from 'react';
import { Navbar, NavigationPage } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { ColabGuideModal } from './components/common/ColabGuideModal';
import { LandingPage } from './pages/LandingPage';
import { SkinSenseLandingPage } from './pages/SkinSenseLandingPage';
import { WorkspacePage } from './pages/WorkspacePage';
import { ResultsPage } from './pages/ResultsPage';
import { ProgressPage } from './pages/ProgressPage';
import { EducationPage } from './pages/EducationPage';
import { PrivacySettingsPage } from './pages/PrivacySettingsPage';
import { AuthPage } from './pages/AuthPage';
import { fetchHealth, fetchModelStatus } from './services/api';
import { FullAnalysisRecord } from './types/analysis';

const getInitialPage = (): NavigationPage => {
  try {
    const params = new URLSearchParams(window.location.search);
    const pageParam = params.get('page');
    if (pageParam && ['landing', 'workspace', 'results', 'progress', 'education', 'privacy', 'auth'].includes(pageParam)) {
      return pageParam as NavigationPage;
    }
    const hash = window.location.hash.replace('#', '');
    if (hash && ['landing', 'workspace', 'results', 'progress', 'education', 'privacy', 'auth'].includes(hash)) {
      return hash as NavigationPage;
    }
  } catch {}
  return 'landing';
};

export const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<NavigationPage>(getInitialPage);
  const [userName, setUserName] = useState<string | null>(null);
  const [activeRecord, setActiveRecord] = useState<FullAnalysisRecord | null>(null);
  const [activeImageSrc, setActiveImageSrc] = useState<string | null>(null);

  // Backend state
  const [backendOnline, setBackendOnline] = useState<boolean>(false);
  const [modelConfigured, setModelConfigured] = useState<boolean>(false);

  // Colab Guide Modal
  const [isColabModalOpen, setIsColabModalOpen] = useState(false);

  // Poll backend health
  const checkBackend = async () => {
    try {
      const health = await fetchHealth();
      if (health.status === 'ok' || health.status === 'healthy') {
        setBackendOnline(true);
        const model = await fetchModelStatus().catch(() => null);
        setModelConfigured(Boolean(model?.modelAvailable));
      } else {
        setBackendOnline(false);
        setModelConfigured(false);
      }
    } catch {
      setBackendOnline(false);
      setModelConfigured(false);
    }
  };

  useEffect(() => {
    checkBackend();
    const interval = setInterval(checkBackend, 15000); // Poll every 15s
    return () => clearInterval(interval);
  }, []);

  // Redirect to workspace if user is on results page without an active scan
  useEffect(() => {
    if (currentPage === 'results' && !activeRecord) {
      setCurrentPage('workspace');
    }
  }, [currentPage, activeRecord]);

  const handleStartNewAnalysis = () => {
    if (activeImageSrc && activeImageSrc.startsWith('blob:')) {
      try {
        URL.revokeObjectURL(activeImageSrc);
      } catch {}
    }
    setActiveRecord(null);
    setActiveImageSrc(null);
    setCurrentPage('workspace');
  };

  return (
    <div className="min-h-screen flex flex-col text-[#3B3A4F] selection:bg-[#EDE7FF] selection:text-[#5B4B9E]">
      {/* Navigation Header (hidden on landing page where SkinSense uses its own pill navigation) */}
      {currentPage !== 'landing' && (
        <Navbar
          currentPage={currentPage}
          onNavigate={setCurrentPage}
          hasActiveResult={Boolean(activeRecord)}
          backendOnline={backendOnline}
          modelConfigured={modelConfigured}
          userName={userName}
          onLogout={() => setUserName(null)}
        />
      )}

      {/* Main View Container */}
      <main className="flex-1">
        {currentPage === 'landing' && (
          <SkinSenseLandingPage
            onStartAnalysis={() => setCurrentPage('workspace')}
            onExploreEducation={() => setCurrentPage('education')}
            onViewHistory={() => setCurrentPage('progress')}
            onNavigateAuth={() => setCurrentPage('auth')}
            userName={userName}
          />
        )}

        {currentPage === 'auth' && (
          <AuthPage
            onNavigate={setCurrentPage}
            onAuthSuccess={(name) => {
              setUserName(name);
            }}
          />
        )}

        {currentPage === 'workspace' && (
          <WorkspacePage
            onAnalysisComplete={(rec, imgSrc) => {
              if (activeImageSrc && activeImageSrc !== imgSrc && activeImageSrc.startsWith('blob:')) {
                try {
                  URL.revokeObjectURL(activeImageSrc);
                } catch {}
              }
              setActiveRecord(rec);
              setActiveImageSrc(imgSrc);
              setCurrentPage('results');
            }}
            backendOnline={backendOnline}
            modelConfigured={modelConfigured}
          />
        )}

        {currentPage === 'results' && activeRecord && (
          <ResultsPage
            record={activeRecord}
            imageSrc={activeImageSrc || ''}
            onNewAnalysis={handleStartNewAnalysis}
            onNavigateHistory={() => setCurrentPage('progress')}
            onOpenColabGuide={() => setIsColabModalOpen(true)}
          />
        )}

        {currentPage === 'progress' && <ProgressPage />}

        {currentPage === 'education' && <EducationPage />}

        {currentPage === 'privacy' && (
          <PrivacySettingsPage
            onOpenColabGuide={() => setIsColabModalOpen(true)}
          />
        )}
      </main>

      {/* Footer (hidden on landing page where SkinSense uses its own footer) */}
      {currentPage !== 'landing' && <Footer />}

      {/* Google Colab Modal */}
      <ColabGuideModal
        isOpen={isColabModalOpen}
        onClose={() => setIsColabModalOpen(false)}
      />
    </div>
  );
};

export default App;
