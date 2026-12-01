import { useCallback, useEffect, useState } from 'react';
import { AdminAuthGate } from './components/admin/AdminAuthGate';
import { AdminShell } from './components/admin/AdminShell';
import { AboutSection } from './components/public/AboutSection';
import { AppointmentSection } from './components/public/AppointmentSection';
import { CompanyGallerySection } from './components/public/CompanyGallerySection';
import { ContactSection } from './components/public/ContactSection';
import { PrivacyPolicyModal } from './components/public/PrivacyPolicyModal';
import { PublicFooter } from './components/public/PublicFooter';
import { PublicHeader } from './components/public/PublicHeader';
import { PublicHero } from './components/public/PublicHero';
import { QuoteRequestSection } from './components/public/QuoteRequestSection';
import { ServicesSection } from './components/public/ServicesSection';
import { SERVICE_CATEGORIES } from './services/catalog';
import { repository } from './services/repository';
import type { AdminSession, CompanySettings, DemoDatabaseState } from './types/domain';

type AppViewMode = 'public' | 'admin';

function readInitialMode(): AppViewMode {
  if (typeof window === 'undefined') return 'public';
  if (
    window.location.pathname === '/admin' ||
    window.location.hash === '#/admin' ||
    window.location.hash === '#admin'
  ) {
    return 'admin';
  }
  return 'public';
}

export default function App() {
  const [viewMode, setViewMode] = useState<AppViewMode>(readInitialMode);
  const [adminSession, setAdminSession] = useState<AdminSession | null>(null);

  // Dados públicos limitados (somente configurações comerciais da empresa)
  const [publicSettings, setPublicSettings] = useState<CompanySettings>(() =>
    repository.getSettings()
  );

  // Dados administrativos carregados apenas após autenticação válida
  const [adminState, setAdminState] = useState<DemoDatabaseState | null>(null);

  const [selectedServiceForQuote, setSelectedServiceForQuote] = useState<string>(
    SERVICE_CATEGORIES[0].name
  );
  const [privacyOpen, setPrivacyOpen] = useState(false);

  const refreshPublicSettings = useCallback(() => {
    setPublicSettings(repository.getSettings());
  }, []);

  const refreshAdminData = useCallback(() => {
    if (!adminSession) return;
    setAdminState(repository.getAllState());
    setPublicSettings(repository.getSettings());
  }, [adminSession]);

  useEffect(() => {
    if (adminSession) {
      setAdminState(repository.getAllState());
    } else {
      setAdminState(null);
    }
  }, [adminSession]);

  useEffect(() => {
    const handlePopState = () => {
      setViewMode(readInitialMode());
    };
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handlePopState);
    };
  }, []);

  const navigateToSection = (sectionId: string) => {
    const scroll = () => {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
    if (viewMode !== 'public') {
      setViewMode('public');
      window.history.pushState({}, '', '/');
      setTimeout(scroll, 60);
    } else {
      scroll();
    }
  };

  const handleOpenAdmin = () => {
    setViewMode('admin');
    window.history.pushState({}, '', '/admin');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleBackToPublic = () => {
    refreshPublicSettings();
    setViewMode('public');
    window.history.pushState({}, '', '/');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleSelectServiceForQuote = (serviceName: string) => {
    setSelectedServiceForQuote(serviceName);
    navigateToSection('orcamento');
  };

  if (viewMode === 'admin') {
    if (!adminSession || !adminState) {
      return (
        <AdminAuthGate
          officialLogoUrl={publicSettings.officialLogoUrl}
          onAuthenticated={(session) => {
            setAdminSession(session);
            setAdminState(repository.getAllState());
          }}
          onBackToPublic={handleBackToPublic}
        />
      );
    }

    return (
      <AdminShell
        session={adminSession}
        state={adminState}
        onRefresh={refreshAdminData}
        onLogout={() => {
          setAdminSession(null);
          setAdminState(null);
        }}
        onViewPublicSite={handleBackToPublic}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0C0F] text-[#F5F6F7] flex flex-col">
      <PublicHeader
        settings={publicSettings}
        onNavigateSection={navigateToSection}
        onOpenQuoteForm={() => navigateToSection('orcamento')}
      />

      <main className="flex-1">
        <PublicHero
          whatsappNumber={publicSettings.whatsappNumber}
          onRequestQuote={() => navigateToSection('orcamento')}
          onExploreServices={() => navigateToSection('servicos')}
          onOpenGallery={() => navigateToSection('galeria')}
        />

        <ServicesSection onSelectServiceForQuote={handleSelectServiceForQuote} />

        <CompanyGallerySection />

        <QuoteRequestSection
          preselectedService={selectedServiceForQuote}
          settings={publicSettings}
        />

        <AppointmentSection />

        <AboutSection settings={publicSettings} />

        <ContactSection settings={publicSettings} />
      </main>

      <PublicFooter
        settings={publicSettings}
        onNavigateSection={navigateToSection}
        onOpenPrivacy={() => setPrivacyOpen(true)}
        onOpenAdmin={handleOpenAdmin}
      />

      <PrivacyPolicyModal
        open={privacyOpen}
        onClose={() => setPrivacyOpen(false)}
      />
    </div>
  );
}
