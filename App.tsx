import { useCallback, useEffect, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { AuthModal } from './components/AuthModal';
import { CustomerDashboard } from './components/CustomerDashboard';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { ProjectSubmissionModal } from './components/ProjectSubmissionModal';
import { PublicSections } from './components/PublicSections';
import { api } from './lib/api';
import type {
  PortfolioItem,
  PricingPackage,
  ProjectType,
  PublicSettings,
  UserProfile,
} from './types/studio';

const DEFAULT_SETTINGS: PublicSettings = {
  contactEmail: '',
  whatsappUrl: '',
  instagramUrl: '',
  linkedinUrl: '',
  githubUrl: '',
  googleAuthConfigured: false,
  emailConfigured: false,
};

export default function App() {
  const [pricingPackages, setPricingPackages] = useState<PricingPackage[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [settings, setSettings] = useState<PublicSettings>(DEFAULT_SETTINGS);
  const [bootstrapError, setBootstrapError] = useState('');

  // In-memory auth session (never persisted in localStorage)
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [activeView, setActiveView] = useState<'public' | 'customer' | 'admin'>('public');

  // Modals & intent state
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | 'admin'>('login');
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [pendingProjectIntent, setPendingProjectIntent] = useState<{
    packageName?: string;
    projectType?: ProjectType;
  } | null>(null);
  const [dashboardRefreshSignal, setDashboardRefreshSignal] = useState(0);

  const fetchBootstrap = useCallback(() => {
    api
      .getBootstrap()
      .then((res) => {
        setPricingPackages(res.pricingPackages);
        setPortfolio(res.portfolio);
        setSettings(res.settings);
        setBootstrapError('');
      })
      .catch((err) => {
        setBootstrapError(
          err instanceof Error ? err.message : 'Unable to connect to DREAM WEB Studio server.'
        );
      });
  }, []);

  useEffect(() => {
    fetchBootstrap();
  }, [fetchBootstrap]);

  const navigateToSection = (sectionId: string) => {
    setActiveView('public');
    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }, 40);
  };

  const openStartProject = (packageName?: string, projectType?: ProjectType) => {
    if (!user || !token) {
      setPendingProjectIntent({ packageName, projectType });
      setAuthModalMode('login');
      setAuthModalOpen(true);
      return;
    }
    if (user.role === 'admin') {
      setActiveView('admin');
      return;
    }
    setPendingProjectIntent({ packageName, projectType });
    setProjectModalOpen(true);
  };

  const handleAuthenticated = (newToken: string, authedUser: UserProfile) => {
    setToken(newToken);
    setUser(authedUser);
    setAuthModalOpen(false);

    if (authedUser.role === 'admin') {
      setPendingProjectIntent(null);
      setActiveView('admin');
      return;
    }

    if (pendingProjectIntent) {
      setProjectModalOpen(true);
    } else {
      setActiveView('customer');
    }
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    setProjectModalOpen(false);
    setPendingProjectIntent(null);
    setActiveView('public');
  };

  const handleToggleDashboard = () => {
    if (!user) {
      setAuthModalMode('login');
      setAuthModalOpen(true);
      return;
    }
    if (activeView !== 'public') {
      setActiveView('public');
    } else {
      setActiveView(user.role === 'admin' ? 'admin' : 'customer');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9F5] text-[#0B291F]">
      <Navbar
        user={user}
        activeView={activeView}
        onNavigateSection={navigateToSection}
        onOpenAuth={() => {
          setPendingProjectIntent(null);
          setAuthModalMode('login');
          setAuthModalOpen(true);
        }}
        onStartProject={() => openStartProject()}
        onOpenDashboard={handleToggleDashboard}
      />

      {bootstrapError && (
        <div className="bg-red-50 px-4 py-3 text-center text-xs text-red-800">
          {bootstrapError}
        </div>
      )}

      {activeView === 'public' && (
        <main>
          <HeroSection
            onExplorePackages={() => navigateToSection('pricing')}
            onViewPortfolio={() => navigateToSection('portfolio')}
          />
          <PublicSections
            pricingPackages={pricingPackages}
            portfolio={portfolio}
            settings={settings}
            onSelectPackage={(pkg) => openStartProject(pkg.name)}
            onStartProjectWithType={(pt) => openStartProject(undefined, pt)}
            onOpenAdminPortal={() => {
              if (user?.role === 'admin') {
                setActiveView('admin');
              } else {
                setPendingProjectIntent(null);
                setAuthModalMode('admin');
                setAuthModalOpen(true);
              }
            }}
          />
        </main>
      )}

      {activeView === 'customer' && user && token && user.role === 'customer' && (
        <CustomerDashboard
          token={token}
          user={user}
          refreshSignal={dashboardRefreshSignal}
          onUserUpdated={setUser}
          onStartNewProject={() => openStartProject()}
          onLogout={handleLogout}
          onBackToSite={() => setActiveView('public')}
        />
      )}

      {activeView === 'admin' && user && token && user.role === 'admin' && (
        <AdminDashboard
          token={token}
          onDataChanged={fetchBootstrap}
          onLogout={handleLogout}
          onBackToSite={() => setActiveView('public')}
        />
      )}

      <AuthModal
        open={authModalOpen}
        initialMode={authModalMode}
        googleAuthConfigured={settings.googleAuthConfigured}
        onClose={() => {
          setAuthModalOpen(false);
          setPendingProjectIntent(null);
        }}
        onAuthenticated={handleAuthenticated}
      />

      <ProjectSubmissionModal
        open={projectModalOpen}
        token={token}
        user={user}
        pricingPackages={pricingPackages}
        initialPackageName={pendingProjectIntent?.packageName}
        initialProjectType={pendingProjectIntent?.projectType}
        onClose={() => {
          setProjectModalOpen(false);
          setPendingProjectIntent(null);
        }}
        onSubmitted={() => {
          setDashboardRefreshSignal((s) => s + 1);
        }}
        onGoToDashboard={() => {
          setActiveView('customer');
        }}
      />
    </div>
  );
}
