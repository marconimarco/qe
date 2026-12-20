import React, { useState, useEffect } from 'react';
import SectorSelector from './components/SectorSelector';
import QuantumDashboard from './components/QuantumDashboard';
import LanguageSelector from './components/LanguageSelector';
import IBMQuantumInterface from './components/IBMQuantumInterface';
import SendToDamaInterface from './components/SendToDamaInterface';
import PrivacyPolicyModal from './components/PrivacyPolicyModal';
import DisclaimerModal from './components/DisclaimerModal';
import HelpModal from './components/HelpModal';
import LoginScreen from './components/LoginScreen';
import AdminUserManagementModal from './components/AdminUserManagementModal';
import AccessDeniedModal from './components/AccessDeniedModal';
import TrialDisclaimerModal from './components/TrialDisclaimerModal';
import TestPage from './components/TestPage';
import AppLockScreen from './components/AppLockScreen';
import CyberQuantumHub from './components/CyberQuantumHub';
import { SectorId, SECTORS, LanguageCode } from './types';
import { TranslationProvider, useTranslation } from './lib/TranslationContext';
import { Layers, ShieldCheck, User, LogOut, Users, Crown, AlertTriangle, WifiOff } from 'lucide-react';
import { getCurrentSession, logoutUser, CurrentUserSession, isIconAllowedForUser, logUserAccess, initFirebaseAuthSync } from './services/authService';
import { PWAInstallProvider, usePWAInstall } from './lib/pwa/PWAInstallContext';
import { PWAInstallButton } from './components/pwa/PWAInstallButton';
import { getPwaUi } from './lib/pwa/pwaTranslations';
import { evaluateUserAppLicense, isLocalAppAllowedForUser } from './lib/appLicense';

export default function App() {
  const [currentLanguage, setCurrentLanguage] = useState<LanguageCode>(() => {
    try {
      const saved = localStorage.getItem('quantum_language');
      if (saved && ['it', 'en', 'zh', 'ja', 'ko', 'de', 'fr', 'es', 'ru', 'uk'].includes(saved)) {
        return saved as LanguageCode;
      }
    } catch {}
    return 'it';
  });

  const handleLanguageChange = (lang: LanguageCode) => {
    setCurrentLanguage(lang);
    try {
      localStorage.setItem('quantum_language', lang);
    } catch {}
  };

  const [currentUser, setCurrentUser] = useState<CurrentUserSession | null>(() => {
    return getCurrentSession();
  });

  // In-memory fallback map so trial acceptance works synchronously per-user even across login/logout
  const [acceptedTrialByUserId, setAcceptedTrialByUserId] = useState<Record<string, boolean>>({});

  const hasAcceptedTrial = (() => {
    if (!currentUser) return false;
    if (currentUser.role === 'admin') return true;
    if (acceptedTrialByUserId[currentUser.id]) return true;
    try {
      return localStorage.getItem(`trial_disclaimer_accepted_${currentUser.id}`) === 'true';
    } catch {
      return false;
    }
  })();

  const handleAcceptTrial = () => {
    if (currentUser) {
      try {
        localStorage.setItem(`trial_disclaimer_accepted_${currentUser.id}`, 'true');
      } catch {}
      setAcceptedTrialByUserId((prev) => ({ ...prev, [currentUser.id]: true }));
    }
  };

  // Keep currentUser state in sync in real time when permissions, storage, or Firestore change
  useEffect(() => {
    const unsubscribeFirebase = initFirebaseAuthSync();
    const handlePermissionsUpdated = () => {
      const freshSession = getCurrentSession();
      setCurrentUser(freshSession);
    };
    const handleSessionRevoked = () => {
      setCurrentUser(null);
    };

    window.addEventListener('quantum_user_permissions_updated', handlePermissionsUpdated);
    window.addEventListener('quantum_session_revoked', handleSessionRevoked);
    window.addEventListener('storage', handlePermissionsUpdated);

    return () => {
      unsubscribeFirebase();
      window.removeEventListener('quantum_user_permissions_updated', handlePermissionsUpdated);
      window.removeEventListener('quantum_session_revoked', handleSessionRevoked);
      window.removeEventListener('storage', handlePermissionsUpdated);
    };
  }, []);

  if (!currentUser) {
    return (
      <PWAInstallProvider>
        <TranslationProvider language={currentLanguage}>
          <LoginScreen onLoginSuccess={(user) => setCurrentUser(user)} />
        </TranslationProvider>
      </PWAInstallProvider>
    );
  }

  return (
    <PWAInstallProvider>
      <TranslationProvider language={currentLanguage}>
        <LicenseGate
          currentUser={currentUser}
          currentLanguage={currentLanguage}
          hasAcceptedTrial={hasAcceptedTrial}
          onAcceptTrial={handleAcceptTrial}
          onLogout={() => {
            logoutUser();
            setCurrentUser(null);
          }}
          onSessionUpdated={(updated) => setCurrentUser(updated)}
          setCurrentLanguage={handleLanguageChange}
        />
      </TranslationProvider>
    </PWAInstallProvider>
  );
}

function LicenseGate({
  currentUser,
  currentLanguage,
  hasAcceptedTrial,
  onAcceptTrial,
  onLogout,
  onSessionUpdated,
  setCurrentLanguage,
}: {
  currentUser: CurrentUserSession;
  currentLanguage: LanguageCode;
  hasAcceptedTrial: boolean;
  onAcceptTrial: () => void;
  onLogout: () => void;
  onSessionUpdated: (user: CurrentUserSession) => void;
  setCurrentLanguage: (lang: LanguageCode) => void;
}) {
  const { isInstalled, isOnline } = usePWAInstall();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const refresh = () => setTick((v) => v + 1);
    const intervalId = window.setInterval(refresh, 30000);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  void tick;
  const licenseEval = evaluateUserAppLicense(currentUser, {
    isDownloadedApp: isInstalled,
  });

  if (licenseEval.isLocked) {
    return (
      <AppLockScreen
        currentUser={currentUser}
        evaluation={licenseEval}
        language={currentLanguage}
        isOnline={isOnline}
        onUnlocked={() => setTick((v) => v + 1)}
        onLogout={onLogout}
      />
    );
  }

  // Non-admin only: Mandatory blocking Trial / Test Version Notice after login (no EULA/NDA/Privacy popup)
  if (currentUser.role !== 'admin' && !hasAcceptedTrial) {
    return (
      <TrialDisclaimerModal
        isFirstLoginFlow={false}
        onAccept={onAcceptTrial}
        onDecline={onLogout}
      />
    );
  }

  return (
    <AppContent
      currentLanguage={currentLanguage}
      setCurrentLanguage={setCurrentLanguage}
      currentUser={currentUser}
      onLogout={onLogout}
      onSessionUpdated={onSessionUpdated}
    />
  );
}

function AppContent({ 
  currentLanguage, 
  setCurrentLanguage,
  currentUser,
  onLogout,
  onSessionUpdated
}: { 
  currentLanguage: LanguageCode; 
  setCurrentLanguage: (lang: LanguageCode) => void;
  currentUser: CurrentUserSession;
  onLogout: () => void;
  onSessionUpdated: (user: CurrentUserSession) => void;
}) {
  const { t } = useTranslation();
  const { isOnline } = usePWAInstall();
  const pwaUi = getPwaUi(currentLanguage);
  
  // State management
  const [selectedSectorId, setSelectedSectorId] = useState<SectorId | null>(null);
  const [isSubMenuVisible, setIsSubMenuVisible] = useState(false);
  const [isIbmInterfaceOpen, setIsIbmInterfaceOpen] = useState(false);
  const [isDamaInterfaceOpen, setIsDamaInterfaceOpen] = useState(false);
  const [isCyberHubOpen, setIsCyberHubOpen] = useState(false);
  const [isTestPageOpen, setIsTestPageOpen] = useState(false);
  const [returnToSubMenu, setReturnToSubMenu] = useState<SectorId | null>(null);
  const [sharedQasm, setSharedQasm] = useState<string>('');

  // Privacy Policy modal state
  const [isPrivacyPolicyOpen, setIsPrivacyPolicyOpen] = useState(false);

  // Help modal state
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);

  // Disclaimer modal state
  const [isDisclaimerModalOpen, setIsDisclaimerModalOpen] = useState(false);

  // Trial / Beta Test Disclaimer modal state (on-demand review)
  const [isTrialDisclaimerOpen, setIsTrialDisclaimerOpen] = useState(false);

  // Admin User Management modal state
  const [isAdminUsersModalOpen, setIsAdminUsersModalOpen] = useState(false);

  // Access Denied modal state
  const [deniedModal, setDeniedModal] = useState<{ isOpen: boolean; iconId: string; iconName?: string } | null>(null);

  const handleAccessDenied = (iconId: string, iconName?: string) => {
    logUserAccess({
      userId: currentUser.id,
      username: currentUser.username,
      userRole: currentUser.role,
      type: 'access_denied',
      actionName: 'Tentativo di Accesso Bloccato (Permesso Mancante)',
      viewDetail: `Tentativo di apertura modulo protetto non autorizzato: ${iconName || iconId}`,
      targetId: iconId,
      allowedIconsSnapshot: currentUser.allowedIcons,
      allowedCategoriesSnapshot: currentUser.allowedAgentAiCategories
    });
    setDeniedModal({
      isOpen: true,
      iconId,
      iconName
    });
  };

  // Active view guard: if permissions are revoked, immediately eject and show access denied
  useEffect(() => {
    if (selectedSectorId && !isIconAllowedForUser(currentUser, selectedSectorId)) {
      setSelectedSectorId(null);
      handleAccessDenied(selectedSectorId, t(`s_${selectedSectorId}_name`));
    }
    if (isIbmInterfaceOpen && !isIconAllowedForUser(currentUser, 'send_to_ibm')) {
      setIsIbmInterfaceOpen(false);
      handleAccessDenied('send_to_ibm', t('s_send_to_ibm_name'));
    }
    if (isDamaInterfaceOpen && !isIconAllowedForUser(currentUser, 'send_to_dama')) {
      setIsDamaInterfaceOpen(false);
      handleAccessDenied('send_to_dama', t('s_send_to_dama_name'));
    }
    if (isCyberHubOpen && !isIconAllowedForUser(currentUser, 'cyber_hub')) {
      setIsCyberHubOpen(false);
      handleAccessDenied('cyber_hub', t('s_cyber_hub_name'));
    }
    if (isTestPageOpen && !isIconAllowedForUser(currentUser, 'agent_ai')) {
      setIsTestPageOpen(false);
      handleAccessDenied('agent_ai', t('s_agent_ai_name'));
    }
  }, [currentUser, selectedSectorId, isIbmInterfaceOpen, isDamaInterfaceOpen, isCyberHubOpen, isTestPageOpen]);

  const selectedSector = SECTORS.find(s => s.id === selectedSectorId);

  const handleSelectSector = (id: SectorId) => {
    if (!isIconAllowedForUser(currentUser, id)) {
      handleAccessDenied(id, t(`s_${id}_name`));
      return;
    }
    const sectorName = t(`s_${id}_name`);
    if (id === 'quantum_code' || id === 'send_to_ibm') {
      logUserAccess({
        userId: currentUser.id,
        username: currentUser.username,
        userRole: currentUser.role,
        type: 'view_page',
        actionName: 'Apertura IBM Quantum Interface',
        viewDetail: 'Visualizzazione ambiente Qiskit Runtime, circuiti quantistici e QASM 3.0',
        targetId: 'send_to_ibm',
        allowedIconsSnapshot: currentUser.allowedIcons,
        allowedCategoriesSnapshot: currentUser.allowedAgentAiCategories
      });
      setIsIbmInterfaceOpen(true);
    } else if (id === 'send_to_dama') {
      logUserAccess({
        userId: currentUser.id,
        username: currentUser.username,
        userRole: currentUser.role,
        type: 'view_page',
        actionName: 'Apertura Invia a Dama',
        viewDetail: 'Visualizzazione modulo dedicato Invia a Dama',
        targetId: 'send_to_dama',
        allowedIconsSnapshot: currentUser.allowedIcons,
        allowedCategoriesSnapshot: currentUser.allowedAgentAiCategories
      });
      setIsDamaInterfaceOpen(true);
    } else if (id === 'cyber_hub') {
      logUserAccess({
        userId: currentUser.id,
        username: currentUser.username,
        userRole: currentUser.role,
        type: 'view_page',
        actionName: 'Apertura CYBER IN QUANTUM HUB',
        viewDetail: 'Control room integrata per resilienza operativa, difesa AI e transizione PQC',
        targetId: 'cyber_hub',
        allowedIconsSnapshot: currentUser.allowedIcons,
        allowedCategoriesSnapshot: currentUser.allowedAgentAiCategories
      });
      setIsCyberHubOpen(true);
    } else if (id === 'realq') {
      logUserAccess({
        userId: currentUser.id,
        username: currentUser.username,
        userRole: currentUser.role,
        type: 'view_page',
        actionName: 'Apertura Specifiche e Guida RealQ',
        viewDetail: 'Visualizzazione documentazione tecnica e architettura quantistica',
        targetId: 'realq',
        allowedIconsSnapshot: currentUser.allowedIcons,
        allowedCategoriesSnapshot: currentUser.allowedAgentAiCategories
      });
      setIsHelpModalOpen(true);
    } else {
      logUserAccess({
        userId: currentUser.id,
        username: currentUser.username,
        userRole: currentUser.role,
        type: 'view_page',
        actionName: 'Apertura Modulo Applicativo',
        viewDetail: `Visualizzazione modulo: ${sectorName}`,
        targetId: id,
        allowedIconsSnapshot: currentUser.allowedIcons,
        allowedCategoriesSnapshot: currentUser.allowedAgentAiCategories
      });
      setSelectedSectorId(id);
    }
  };

  const handleBackFromDashboard = (forceHome?: boolean) => {
    const isReturningToPqcSubMenu =
      !forceHome &&
      Boolean(selectedSectorId) &&
      ['pqc_locker', 'pqc_keygen', 'pqc_chat', 'pqc_cbom'].includes(selectedSectorId as string);
    logUserAccess({
      userId: currentUser.id,
      username: currentUser.username,
      userRole: currentUser.role,
      type: 'view_page',
      actionName: isReturningToPqcSubMenu ? 'Ritorno al Menu Crittografia PQC' : 'Ritorno alla Schermata Principale',
      viewDetail: isReturningToPqcSubMenu
        ? 'Visualizzazione Menu PQC (Scelta tra Quantum Locker, Key-Gen, E2EE Chat e CBOM Scanner)'
        : 'Visualizzazione Dashboard Home (Panoramica Moduli Quantistici)',
      targetId: isReturningToPqcSubMenu ? 'pqc_group' : 'home',
      allowedIconsSnapshot: currentUser.allowedIcons,
      allowedCategoriesSnapshot: currentUser.allowedAgentAiCategories
    });
    if (isReturningToPqcSubMenu) {
      setReturnToSubMenu('pqc_group');
    } else {
      setReturnToSubMenu(null);
    }
    setSelectedSectorId(null);
  };

  const isHomePage = !selectedSector && !isIbmInterfaceOpen && !isDamaInterfaceOpen && !isCyberHubOpen && !isTestPageOpen;
  const isViewportLockedDashboardPage =
    selectedSector?.id === 'mitigation' || selectedSector?.id === 'pqc_chat';
  const isViewportLockedPage =
    (isHomePage && !isSubMenuVisible) ||
    isTestPageOpen ||
    isIbmInterfaceOpen ||
    isDamaInterfaceOpen ||
    isViewportLockedDashboardPage;

  return (
    <div 
      style={{ display: 'flex', flexDirection: 'column' }}
      className={`bg-quantum-bg selection:bg-quantum-primary selection:text-quantum-bg flex flex-col relative text-white ${
        isViewportLockedPage 
          ? 'h-screen max-h-screen overflow-hidden' 
          : 'min-h-screen overflow-x-hidden overflow-y-auto scrollbar-hide'
      }`}
    >
      
      {/* Dynamic flowing background gradients */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-quantum-primary/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-quantum-secondary/5 blur-[120px] rounded-full" />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.03]" />
      </div>

      {/* Privacy Policy Modal */}
      <PrivacyPolicyModal
        isOpen={isPrivacyPolicyOpen}
        onClose={() => setIsPrivacyPolicyOpen(false)}
        canEdit={currentUser.role === 'admin'}
        canDownload={currentUser.role === 'admin'}
      />

      {/* Help Modal */}
      <HelpModal
        isOpen={isHelpModalOpen}
        onClose={() => setIsHelpModalOpen(false)}
        currentUser={currentUser}
        onNavigateToSection={(sectionId) => {
          if (sectionId === 'agent_ai') {
            if (!isIconAllowedForUser(currentUser, 'agent_ai')) {
              handleAccessDenied('agent_ai', t('s_agent_ai_name'));
              return;
            }
            setIsTestPageOpen(true);
            return;
          }
          if (sectionId === 'pqc_group') {
            if (!isIconAllowedForUser(currentUser, 'pqc_group')) {
              handleAccessDenied('pqc_group', t('s_pqc_group_name'));
              return;
            }
            setSelectedSectorId(null);
            setIsIbmInterfaceOpen(false);
            setIsDamaInterfaceOpen(false);
            setIsCyberHubOpen(false);
            setIsTestPageOpen(false);
            setReturnToSubMenu('pqc_group');
            return;
          }
          handleSelectSector(sectionId as SectorId);
        }}
      />

      {/* Disclaimer Modal (Modifiable by Admin) */}
      <DisclaimerModal
        isOpen={isDisclaimerModalOpen}
        onClose={() => setIsDisclaimerModalOpen(false)}
        canEdit={currentUser.role === 'admin'}
      />

      {/* Trial / Beta Test Disclaimer Modal (informational on-demand via footer for non-admin users) */}
      {currentUser.role !== 'admin' && isTrialDisclaimerOpen && (
        <TrialDisclaimerModal
          readOnly={true}
          onClose={() => setIsTrialDisclaimerOpen(false)}
          onAccept={() => setIsTrialDisclaimerOpen(false)}
        />
      )}

      {/* Admin User Management Modal (Only for admins) */}
      {currentUser.role === 'admin' && (
        <AdminUserManagementModal
          isOpen={isAdminUsersModalOpen}
          onClose={() => setIsAdminUsersModalOpen(false)}
          currentUser={currentUser}
          onSessionUpdated={onSessionUpdated}
        />
      )}

      {/* Access Denied Modal */}
      {deniedModal && (
        <AccessDeniedModal
          isOpen={deniedModal.isOpen}
          onClose={() => setDeniedModal(null)}
          iconId={deniedModal.iconId}
          iconName={deniedModal.iconName}
          currentUser={currentUser}
        />
      )}

      {/* Elegant glassmorphism Top Header bar (overflow-visible to let language dropdown show cleanly) */}
      <header className="relative z-[100] w-full px-3 sm:px-6 pt-safe pb-2 sm:py-3 mx-auto max-w-7xl flex items-center justify-between gap-1.5 sm:gap-2 border-b border-white/5 bg-black/60 backdrop-blur-md overflow-visible shrink-0">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 shrink">
          <Layers className="w-4 h-4 sm:w-5 sm:h-5 text-quantum-primary animate-pulse shrink-0" />
          <span className="font-display font-black uppercase tracking-[0.08em] sm:tracking-[0.2em] text-[10px] sm:text-sm bg-gradient-to-r from-white via-gray-300 to-quantum-primary bg-clip-text text-transparent truncate max-w-[96px] min-[390px]:max-w-[140px] sm:max-w-none">
            {t('title')}
          </span>
        </div>

        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {/* Admin User Management Button */}
          {currentUser.role === 'admin' && (
            <button
              id="header-admin-users-btn"
              onClick={() => {
                logUserAccess({
                  userId: currentUser.id,
                  username: currentUser.username,
                  userRole: currentUser.role,
                  type: 'view_page',
                  actionName: 'Visualizzazione Console Gestione Utenti',
                  viewDetail: 'Pannello di controllo utenti, ruoli RBAC e registro audit log accessi ("Cosa Vede")',
                  targetId: 'user_management',
                  allowedIconsSnapshot: currentUser.allowedIcons,
                  allowedCategoriesSnapshot: currentUser.allowedAgentAiCategories
                });
                setIsAdminUsersModalOpen(true);
              }}
              className="flex items-center justify-center gap-1 px-2 sm:px-3 py-1.5 rounded-xl border border-quantum-primary/30 bg-quantum-primary/10 hover:bg-quantum-primary/20 text-quantum-primary text-[10px] sm:text-xs font-mono transition-all cursor-pointer shadow-[0_0_10px_rgba(0,242,255,0.15)] min-h-[38px] min-w-[38px] sm:min-h-[36px] sm:min-w-0"
              title="Apri pannello di controllo e gestione utenti"
            >
              <Users className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" />
              <span className="font-bold hidden md:inline">{t('user_management')}</span>
            </button>
          )}

          {/* Admin Disclaimer Button */}
          {currentUser.role === 'admin' && (
            <button
              id="header-admin-disclaimer-btn"
              onClick={() => {
                logUserAccess({
                  userId: currentUser.id,
                  username: currentUser.username,
                  userRole: currentUser.role,
                  type: 'view_page',
                  actionName: 'Apertura Note Legali (Disclaimer, EULA, NDA)',
                  viewDetail: 'Consultazione documentazione legale: General Disclaimer (88 Articoli), EULA e NDA',
                  targetId: 'disclaimer_modal',
                  allowedIconsSnapshot: currentUser.allowedIcons,
                  allowedCategoriesSnapshot: currentUser.allowedAgentAiCategories
                });
                setIsDisclaimerModalOpen(true);
              }}
              className="flex items-center justify-center gap-1 px-2 sm:px-3 py-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-[10px] sm:text-xs font-mono transition-all cursor-pointer shadow-[0_0_10px_rgba(245,158,11,0.15)] min-h-[38px] min-w-[38px] sm:min-h-[36px] sm:min-w-0"
              title="Visualizza e modifica Note Legali (General Disclaimer 88 Articoli, EULA e NDA)"
            >
              <AlertTriangle className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-amber-400 shrink-0" />
              <span className="font-bold hidden sm:inline">{t('disclaimer')}</span>
            </button>
          )}

          {/* Logged in User Profile badge */}
          <div className="flex items-center gap-1 px-2 sm:px-2.5 py-1.5 bg-white/[0.03] border border-white/10 rounded-xl text-[10px] sm:text-xs font-mono min-h-[38px] sm:min-h-[36px]">
            {currentUser.role === 'admin' ? (
              <Crown className="w-3.5 h-3.5 text-quantum-primary shrink-0" />
            ) : (
              <User className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
            )}
            <span className="text-white font-bold hidden min-[420px]:inline max-w-[78px] sm:max-w-[120px] truncate">
              {currentUser.username === 'admin' ? t('role_chief_officer') : currentUser.name.split(' ')[0]}
            </span>
            <span className={`px-1 py-0.5 text-[8px] sm:text-[9px] uppercase font-bold rounded ${
              currentUser.role === 'admin' 
                ? 'bg-quantum-primary/20 text-quantum-primary border border-quantum-primary/40' 
                : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
            }`}>
              {currentUser.role === 'admin' ? t('role_admin') : t('role_user')}
            </span>
          </div>

          {/* Compact PWA Install Button in Header (auto-hidden when standalone/installed or disabled by admin) */}
          {isHomePage && (
            <PWAInstallButton
              variant="header"
              canInstall={isLocalAppAllowedForUser(currentUser)}
            />
          )}

          {/* Language Selector (Always visible and synced across all pages) */}
          <LanguageSelector 
            currentLanguage={currentLanguage} 
            onLanguageChange={setCurrentLanguage} 
          />

          {/* Logout button (Highlighted and clearly visible on mobile) */}
          <button
            id="logout-btn"
            onClick={onLogout}
            className="flex items-center justify-center gap-1 px-2 sm:px-3 py-1.5 rounded-xl bg-red-500/15 hover:bg-red-500/25 active:bg-red-500/35 text-red-300 border border-red-500/40 hover:border-red-500/60 text-xs font-mono font-bold transition-all cursor-pointer shadow-[0_0_12px_rgba(239,68,68,0.15)] min-h-[38px] min-w-[38px] sm:min-h-[36px] sm:min-w-0"
            title="Sign out of session"
          >
            <LogOut className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-red-400 shrink-0" />
            <span className="hidden sm:inline">{t('logout')}</span>
          </button>
        </div>
      </header>

      {/* Main container area */}
      <main className={`relative z-10 flex-1 flex flex-col ${isViewportLockedPage ? 'min-h-0 overflow-hidden' : ''}`}>
        {isTestPageOpen ? (
          <TestPage 
            currentUser={currentUser}
            onBack={() => {
              logUserAccess({
                userId: currentUser.id,
                username: currentUser.username,
                userRole: currentUser.role,
                type: 'view_page',
                actionName: 'Chiusura Agent AI',
                viewDetail: 'Ritorno alla Schermata Principale dal portale Agent AI',
                targetId: 'home',
                allowedIconsSnapshot: currentUser.allowedIcons,
                allowedCategoriesSnapshot: currentUser.allowedAgentAiCategories
              });
              setIsTestPageOpen(false);
            }} 
            onOpenIbm={() => { 
              if (!isIconAllowedForUser(currentUser, 'send_to_ibm')) {
                handleAccessDenied('send_to_ibm', t('s_send_to_ibm_name'));
                return;
              }
              setIsTestPageOpen(false); 
              setIsIbmInterfaceOpen(true); 
            }} 
            setSharedQasm={setSharedQasm} 
          />
        ) : isIbmInterfaceOpen ? (
          <IBMQuantumInterface 
            onBack={() => {
              logUserAccess({
                userId: currentUser.id,
                username: currentUser.username,
                userRole: currentUser.role,
                type: 'view_page',
                actionName: 'Chiusura IBM Quantum Interface',
                viewDetail: 'Ritorno alla Schermata Principale',
                targetId: 'home',
                allowedIconsSnapshot: currentUser.allowedIcons,
                allowedCategoriesSnapshot: currentUser.allowedAgentAiCategories
              });
              setIsIbmInterfaceOpen(false);
            }} 
            initialCode={sharedQasm}
          />
        ) : isDamaInterfaceOpen ? (
          <SendToDamaInterface
            onBack={() => {
              logUserAccess({
                userId: currentUser.id,
                username: currentUser.username,
                userRole: currentUser.role,
                type: 'view_page',
                actionName: 'Chiusura Invia a Dama',
                viewDetail: 'Ritorno alla Schermata Principale dal modulo Invia a Dama',
                targetId: 'home',
                allowedIconsSnapshot: currentUser.allowedIcons,
                allowedCategoriesSnapshot: currentUser.allowedAgentAiCategories
              });
              setIsDamaInterfaceOpen(false);
            }}
          />
        ) : isCyberHubOpen ? (
          <CyberQuantumHub
            onBack={() => {
              logUserAccess({
                userId: currentUser.id,
                username: currentUser.username,
                userRole: currentUser.role,
                type: 'view_page',
                actionName: 'Chiusura CYBER IN QUANTUM HUB',
                viewDetail: 'Ritorno alla Schermata Principale da CYBER IN QUANTUM HUB',
                targetId: 'home',
                allowedIconsSnapshot: currentUser.allowedIcons,
                allowedCategoriesSnapshot: currentUser.allowedAgentAiCategories
              });
              setIsCyberHubOpen(false);
            }}
            onNavigateToTool={(target) => {
              setIsCyberHubOpen(false);
              if (target === 'agent_ai') {
                if (!isIconAllowedForUser(currentUser, 'agent_ai')) {
                  handleAccessDenied('agent_ai', t('s_agent_ai_name'));
                  return;
                }
                setIsTestPageOpen(true);
                return;
              }
              handleSelectSector(target as SectorId);
            }}
          />
        ) : selectedSector ? (
          <QuantumDashboard 
            sector={selectedSector} 
            onBack={handleBackFromDashboard}
            onSectorChange={handleSelectSector}
            onOpenHelp={() => {
              if (!isIconAllowedForUser(currentUser, 'realq')) {
                handleAccessDenied('realq', 'RealQ Quantum Support');
                return;
              }
              setIsHelpModalOpen(true);
            }}
          />
        ) : (
          <SectorSelector 
            currentUser={currentUser}
            onSelect={handleSelectSector}
            initialSubMenu={returnToSubMenu}
            onSubMenuToggle={setIsSubMenuVisible}
            onOpenIbm={() => {
              if (!isIconAllowedForUser(currentUser, 'send_to_ibm')) {
                handleAccessDenied('send_to_ibm', t('s_send_to_ibm_name'));
                return;
              }
              logUserAccess({
                userId: currentUser.id,
                username: currentUser.username,
                userRole: currentUser.role,
                type: 'view_page',
                actionName: 'Apertura IBM Quantum Interface',
                viewDetail: 'Visualizzazione ambiente Qiskit Runtime & QASM 3.0',
                targetId: 'send_to_ibm',
                allowedIconsSnapshot: currentUser.allowedIcons,
                allowedCategoriesSnapshot: currentUser.allowedAgentAiCategories
              });
              setIsIbmInterfaceOpen(true);
            }}
            onOpenHelp={() => {
              if (!isIconAllowedForUser(currentUser, 'realq')) {
                handleAccessDenied('realq', 'RealQ Quantum Support');
                return;
              }
              logUserAccess({
                userId: currentUser.id,
                username: currentUser.username,
                userRole: currentUser.role,
                type: 'view_page',
                actionName: 'Apertura Specifiche e Guida RealQ',
                viewDetail: 'Visualizzazione documentazione e architettura quantistica',
                targetId: 'realq',
                allowedIconsSnapshot: currentUser.allowedIcons,
                allowedCategoriesSnapshot: currentUser.allowedAgentAiCategories
              });
              setIsHelpModalOpen(true);
            }}
            onOpenTest={() => {
              if (!isIconAllowedForUser(currentUser, 'agent_ai')) {
                handleAccessDenied('agent_ai', t('s_agent_ai_name'));
                return;
              }
              logUserAccess({
                userId: currentUser.id,
                username: currentUser.username,
                userRole: currentUser.role,
                type: 'view_page',
                actionName: 'Apertura Agent AI',
                viewDetail: 'Visualizzazione Portale Centrale Agent AI (108 Scenari Quantistici)',
                targetId: 'agent_ai',
                allowedIconsSnapshot: currentUser.allowedIcons,
                allowedCategoriesSnapshot: currentUser.allowedAgentAiCategories
              });
              setIsTestPageOpen(true);
            }}
            onAccessDenied={handleAccessDenied}
          />
        )}
      </main>

      {/* Non-intrusive offline mode notice when connection is disconnected */}
      {!isOnline && (
        <div
          id="pwa-offline-banner"
          className="fixed bottom-14 left-4 z-40 flex items-center gap-2 rounded-xl border border-amber-400/40 bg-amber-950/90 px-3 py-2 text-xs font-sans font-medium text-amber-200 shadow-lg backdrop-blur-md"
        >
          <WifiOff className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          <span>{pwaUi.offlineBadgeLabel}</span>
        </div>
      )}

      {/* Footer / Status bar bar */}
      <footer className="fixed bottom-0 left-0 right-0 px-3 pt-2 pb-safe sm:p-4 flex justify-between items-center gap-2 bg-quantum-bg/92 backdrop-blur-md border-t border-white/10 z-20 select-none">
        <div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-wrap">
          <button
            id="privacy-policy-footer-btn"
            onClick={() => setIsPrivacyPolicyOpen(true)}
            className="text-[10px] text-quantum-primary hover:text-white font-mono uppercase tracking-[0.12em] sm:tracking-[0.25em] flex items-center gap-1.5 transition-all cursor-pointer group hover:bg-white/5 px-2.5 py-1.5 min-h-[34px] rounded-lg border border-quantum-primary/25 hover:border-quantum-primary/60 whitespace-nowrap"
            title="View and edit Privacy Policy (SPARK QUANTUM ENGINE)"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-quantum-primary group-hover:scale-110 transition-transform shrink-0" />
            <span className="border-b border-quantum-primary/40 group-hover:border-white font-bold">{t('privacy_policy')}</span>
          </button>

          {/* Trial / Beta Test Disclaimer shortcut in footer (non-admin users only) */}
          {currentUser.role !== 'admin' && (
            <button
              id="trial-disclaimer-footer-btn"
              onClick={() => setIsTrialDisclaimerOpen(true)}
              className="text-[10px] text-amber-400 hover:text-white font-mono uppercase tracking-[0.12em] sm:tracking-[0.25em] flex items-center gap-1.5 transition-all cursor-pointer group hover:bg-white/5 px-2.5 py-1.5 min-h-[34px] rounded-lg border border-amber-500/25 hover:border-amber-500/60 whitespace-nowrap"
              title={t('trial_disclaimer')}
            >
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400 group-hover:scale-110 transition-transform shrink-0" />
              <span className="border-b border-amber-400/40 group-hover:border-white font-bold">{t('trial_disclaimer')}</span>
            </button>
          )}

          {/* Quick mobile logout shortcut in footer */}
          <button
            id="footer-quick-logout-btn"
            onClick={onLogout}
            className="sm:hidden text-[10px] text-red-400 hover:text-red-300 font-mono uppercase flex items-center gap-1 transition-all cursor-pointer bg-red-500/10 px-2.5 py-1.5 min-h-[34px] rounded-lg border border-red-500/30 whitespace-nowrap"
            title="Sign out of session"
          >
            <LogOut className="w-3.5 h-3.5 text-red-400 shrink-0" />
            <span className="font-bold">{t('logout')}</span>
          </button>
        </div>
        <div className="hidden min-[460px]:block text-[9px] sm:text-[10px] text-quantum-primary font-mono uppercase tracking-[0.15em] sm:tracking-[0.3em] animate-pulse whitespace-nowrap shrink-0">
          {t('activeCore')}
        </div>
      </footer>
    </div>
  );
}
