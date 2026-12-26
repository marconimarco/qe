import React, { useEffect, useState } from 'react';
import {
  Key,
  Lock,
  User,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  Eye,
  EyeOff,
  Cpu,
  ShieldCheck,
  Cloud,
  UserPlus,
  CheckCircle2,
} from 'lucide-react';
import {
  checkCloudDirectoryInitialized,
  connectAdminCloudSync,
  loginUserAsync,
  hasRegisteredUsers,
  registerInitialAdmin,
  CurrentUserSession,
} from '../services/authService';
import { submitAccessRequest } from '../services/accessRequestService';
import { trShowcase } from '../lib/publicShowcaseI18n';
import { LanguageCode } from '../types';
import LanguageSelector from './LanguageSelector';
import QuantumParticleCanvas from './QuantumParticleCanvas';

interface LoginScreenProps {
  onLoginSuccess: (user: CurrentUserSession) => void;
  language?: LanguageCode;
  onLanguageChange?: (lang: LanguageCode) => void;
  onBackToLanding?: () => void;
}

export default function LoginScreen({
  onLoginSuccess,
  language = 'it',
  onLanguageChange,
  onBackToLanding,
}: LoginScreenProps) {
  const [hasLocalUsers] = useState<boolean>(() => hasRegisteredUsers());
  const [needsInitialSetup, setNeedsInitialSetup] = useState<boolean>(false);
  const [cloudCheckComplete, setCloudCheckComplete] = useState<boolean>(() => hasRegisteredUsers());
  const [cloudInitialized, setCloudInitialized] = useState<boolean>(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  // "Richiedi accesso" form state
  const [showAccessRequest, setShowAccessRequest] = useState(false);
  const [reqName, setReqName] = useState('');
  const [reqEmail, setReqEmail] = useState('');
  const [reqOrg, setReqOrg] = useState('');
  const [reqUse, setReqUse] = useState('');
  const [reqPrivacy, setReqPrivacy] = useState(false);
  const [reqSubmitting, setReqSubmitting] = useState(false);
  const [reqError, setReqError] = useState<string | null>(null);
  const [reqSuccess, setReqSuccess] = useState<'cloud' | 'local' | null>(null);

  const tr = (key: Parameters<typeof trShowcase>[1]) => trShowcase(language, key);

  useEffect(() => {
    if (hasLocalUsers) return;
    let cancelled = false;
    void checkCloudDirectoryInitialized()
      .then(({ initialized, authError }) => {
        if (cancelled) return;
        setCloudInitialized(initialized);
        setCloudCheckComplete(true);
        if (authError) {
          setErrorMessage(authError);
          return;
        }
        if (!initialized) {
          setNeedsInitialSetup(true);
        }
      })
      .catch(() => {
        if (cancelled) return;
        setCloudCheckComplete(true);
      });
    return () => {
      cancelled = true;
    };
  }, [hasLocalUsers]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!username.trim()) {
      setErrorMessage('Inserisci lo username.');
      return;
    }
    if (!password) {
      setErrorMessage('Inserisci la password.');
      return;
    }

    if (needsInitialSetup) {
      if (password.length < 6) {
        setErrorMessage('La password iniziale deve contenere almeno 6 caratteri.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMessage('Le due password non coincidono.');
        return;
      }
    }

    setIsLoading(true);
    try {
      const result = needsInitialSetup
        ? await registerInitialAdmin({ username, password })
        : await loginUserAsync(username, password);
      if (result.success && result.user) {
        setNeedsInitialSetup(false);
        onLoginSuccess(result.user);
      } else {
        setErrorMessage(result.message || 'Credenziali non valide.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleAdminLogin = async () => {
    setErrorMessage(null);
    setIsGoogleLoading(true);
    try {
      const res = await connectAdminCloudSync();
      if (res.success && res.session) {
        setNeedsInitialSetup(false);
        onLoginSuccess(res.session);
      } else {
        setErrorMessage(res.message || 'Accesso Google Admin non riuscito.');
      }
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleAccessRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReqError(null);
    const emailTrim = reqEmail.trim();
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrim);
    if (
      reqName.trim().length < 2 ||
      !emailValid ||
      reqOrg.trim().length < 2 ||
      reqUse.trim().length < 5 ||
      !reqPrivacy
    ) {
      setReqError(tr('reqErrValidation'));
      return;
    }

    setReqSubmitting(true);
    try {
      const res = await submitAccessRequest({
        fullName: reqName,
        email: emailTrim,
        organization: reqOrg,
        intendedUse: reqUse,
        privacyAccepted: reqPrivacy,
        language,
      });
      setReqSuccess(res.storage);
      setReqName('');
      setReqEmail('');
      setReqOrg('');
      setReqUse('');
      setReqPrivacy(false);
    } finally {
      setReqSubmitting(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-quantum-bg flex flex-col items-center justify-center px-4 py-6 sm:p-6 pt-safe pb-safe relative overflow-hidden select-none text-white font-sans">
      {/* Animated Quantum Particle / Atomic Molecular Canvas */}
      <QuantumParticleCanvas />

      {/* Top utility row (back to public page + language selector) */}
      {(onBackToLanding || onLanguageChange) && (
        <div className="relative z-20 w-full max-w-md flex items-center justify-between gap-2 mb-4">
          {onBackToLanding ? (
            <button
              id="login-back-to-landing-btn"
              type="button"
              onClick={onBackToLanding}
              className="inline-flex items-center gap-1.5 text-xs font-mono text-gray-300 hover:text-quantum-primary transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{tr('backToPublic')}</span>
            </button>
          ) : (
            <div />
          )}
          {onLanguageChange && (
            <LanguageSelector
              currentLanguage={language}
              onLanguageChange={onLanguageChange}
            />
          )}
        </div>
      )}

      {/* Ambient background glows */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-quantum-primary/10 blur-[150px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-quantum-secondary/10 blur-[140px] rounded-full" />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.03]" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Brand Header */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="inline-flex items-center justify-center p-3 sm:p-4 bg-white/[0.03] border border-quantum-primary/30 rounded-2xl sm:rounded-3xl shadow-[0_0_30px_rgba(0,242,255,0.15)] mb-3 sm:mb-4 backdrop-blur-md">
            <Cpu className="w-8 h-8 sm:w-10 sm:h-10 text-quantum-primary animate-pulse" />
          </div>
          <h1 className="text-lg sm:text-2xl font-display font-black uppercase tracking-[0.12em] sm:tracking-[0.25em] bg-gradient-to-r from-white via-gray-200 to-quantum-primary bg-clip-text text-transparent">
            Spark Quantum Engine
          </h1>
          <p className="text-[10px] sm:text-xs text-gray-400 font-mono tracking-wider sm:tracking-widest uppercase mt-1">
            B2B Enterprise Quantum Systems Gateway
          </p>
        </div>

        {/* Login / Access Request Box */}
        <div className="bg-gradient-to-b from-[#0f172a]/95 to-[#0b0f19]/95 border border-quantum-primary/50 rounded-3xl p-5 sm:p-8 shadow-2xl backdrop-blur-xl relative overflow-hidden login-pulse-border">
          {showAccessRequest ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-quantum-primary" />
                  <span className="text-xs font-display font-bold uppercase tracking-wider text-white">
                    {tr('requestAccessTitle')}
                  </span>
                </div>
              </div>

              {reqSuccess ? (
                <div className="space-y-4 py-2">
                  <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-400/30 flex items-start gap-2.5 text-xs text-emerald-200 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{reqSuccess === 'cloud' ? tr('reqSuccessCloud') : tr('reqSuccessLocal')}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setReqSuccess(null);
                      setShowAccessRequest(false);
                    }}
                    className="w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-mono text-white cursor-pointer transition-colors"
                  >
                    {tr('reqCancelBtn')}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleAccessRequestSubmit} className="space-y-3 select-text">
                  {reqError && (
                    <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl flex items-start gap-2 text-red-200 text-xs font-mono">
                      <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                      <span>{reqError}</span>
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-mono text-gray-300 mb-1">
                      {tr('reqNameLabel')} *
                    </label>
                    <input
                      type="text"
                      value={reqName}
                      onChange={(e) => setReqName(e.target.value)}
                      maxLength={120}
                      className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-quantum-primary/50 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono text-gray-300 mb-1">
                      {tr('reqEmailLabel')} *
                    </label>
                    <input
                      type="email"
                      value={reqEmail}
                      onChange={(e) => setReqEmail(e.target.value)}
                      maxLength={128}
                      className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-quantum-primary/50 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono text-gray-300 mb-1">
                      {tr('reqOrgLabel')} *
                    </label>
                    <input
                      type="text"
                      value={reqOrg}
                      onChange={(e) => setReqOrg(e.target.value)}
                      maxLength={160}
                      className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-quantum-primary/50 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono text-gray-300 mb-1">
                      {tr('reqUseLabel')} *
                    </label>
                    <textarea
                      value={reqUse}
                      onChange={(e) => setReqUse(e.target.value)}
                      rows={3}
                      maxLength={1000}
                      className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-quantum-primary/50 font-mono resize-none"
                    />
                  </div>

                  <label className="flex items-start gap-2.5 text-[11px] text-gray-300 leading-snug cursor-pointer">
                    <input
                      type="checkbox"
                      checked={reqPrivacy}
                      onChange={(e) => setReqPrivacy(e.target.checked)}
                      className="mt-0.5 accent-cyan-400"
                    />
                    <span>{tr('reqPrivacyLabel')}</span>
                  </label>

                  <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 text-[10px] text-gray-300 leading-relaxed">
                    {tr('reqDataDestNotice')}
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setReqError(null);
                        setShowAccessRequest(false);
                      }}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-gray-200 cursor-pointer transition-colors"
                    >
                      {tr('reqCancelBtn')}
                    </button>
                    <button
                      id="submit-access-request-btn"
                      type="submit"
                      disabled={reqSubmitting}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-quantum-primary to-cyan-400 hover:from-cyan-300 hover:to-quantum-primary text-black font-display font-bold uppercase tracking-wider text-xs cursor-pointer transition-all disabled:opacity-50"
                    >
                      {reqSubmitting ? '...' : tr('reqSubmitBtn')}
                    </button>
                  </div>
                </form>
              )}
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
                <div className="flex items-center gap-2">
                  {needsInitialSetup ? (
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Lock className="w-4 h-4 text-quantum-primary" />
                  )}
                  <span className="text-xs font-display font-bold uppercase tracking-wider text-white">
                    {needsInitialSetup ? 'Configurazione Iniziale Admin' : 'Secure Authentication'}
                  </span>
                </div>
                <span className="text-[10px] font-mono text-gray-400">PBKDF2-SHA512</span>
              </div>

              {needsInitialSetup && (
                <p className="mb-4 text-xs text-gray-300 leading-relaxed">
                  Primo avvio rilevato: crea il tuo account Amministratore personale. La password viene cifrata localmente con PBKDF2-HMAC-SHA512 (600.000 round).
                </p>
              )}

              {errorMessage && (
                <div className="mb-5 p-3.5 bg-red-500/10 border border-red-500/30 rounded-2xl flex items-center gap-2.5 text-red-200 text-xs font-mono animate-fadeIn">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-gray-400 mb-1.5 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-quantum-primary" />
                    <span>Username</span>
                  </label>
                  <input
                    id="login-username-input"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder={needsInitialSetup ? 'Scegli username admin...' : 'Enter your username...'}
                    className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3 text-base sm:text-sm text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-quantum-primary/50 focus:border-transparent transition-all font-mono min-h-[46px]"
                    autoComplete="username"
                    autoFocus
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-gray-400 mb-1.5 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Key className="w-3.5 h-3.5 text-quantum-primary" />
                      <span>Password</span>
                    </div>
                  </label>
                  <div className="relative">
                    <input
                      id="login-password-input"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={needsInitialSetup ? 'Password (min. 6 caratteri)...' : 'Enter your password...'}
                      className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3 pr-12 text-base sm:text-sm text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-quantum-primary/50 focus:border-transparent transition-all font-mono min-h-[46px]"
                      autoComplete={needsInitialSetup ? 'new-password' : 'current-password'}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white w-10 h-10 flex items-center justify-center rounded-lg transition-colors cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {needsInitialSetup && (
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-gray-400 mb-1.5 flex items-center gap-1.5">
                      <Key className="w-3.5 h-3.5 text-quantum-primary" />
                      <span>Conferma Password</span>
                    </label>
                    <input
                      id="login-confirm-password-input"
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Ripeti password..."
                      className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3 text-base sm:text-sm text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-quantum-primary/50 focus:border-transparent transition-all font-mono min-h-[46px]"
                      autoComplete="new-password"
                    />
                  </div>
                )}

                <button
                  id="submit-login-button"
                  type="submit"
                  disabled={isLoading || isGoogleLoading}
                  className="w-full mt-4 py-3.5 px-4 bg-gradient-to-r from-quantum-primary to-cyan-400 hover:from-cyan-300 hover:to-quantum-primary text-black font-display font-bold uppercase tracking-[0.15em] text-xs rounded-xl shadow-[0_0_20px_rgba(0,242,255,0.3)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                      <span>{needsInitialSetup ? 'Derivazione PBKDF2...' : 'Verifying Credentials...'}</span>
                    </>
                  ) : (
                    <>
                      <span>{needsInitialSetup ? 'Crea Account Admin e Accedi' : 'Access Dashboard'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                {/* Richiedi accesso */}
                <button
                  id="open-access-request-btn"
                  type="button"
                  onClick={() => {
                    setErrorMessage(null);
                    setReqError(null);
                    setReqSuccess(null);
                    setShowAccessRequest(true);
                  }}
                  className="w-full py-2.5 px-3 bg-quantum-primary/10 hover:bg-quantum-primary/20 border border-quantum-primary/40 text-quantum-primary font-mono text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>{tr('requestAccessBtn')}</span>
                </button>

                <div className="pt-3 border-t border-white/10 mt-4">
                  <button
                    type="button"
                    onClick={handleGoogleAdminLogin}
                    disabled={isLoading || isGoogleLoading}
                    className="w-full py-2.5 px-3 bg-white/[0.04] hover:bg-emerald-500/15 border border-white/10 hover:border-emerald-400/40 text-gray-300 hover:text-emerald-200 font-mono text-[11px] rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isGoogleLoading ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
                        <span>Connessione Admin Cloud...</span>
                      </>
                    ) : (
                      <>
                        <Cloud className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Admin: Entra con Google (Sync Cloud Automatico)</span>
                      </>
                    )}
                  </button>
                </div>

                {cloudCheckComplete && !hasLocalUsers && !cloudInitialized && (
                  <div className="pt-1 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setErrorMessage(null);
                        setNeedsInitialSetup((prev) => !prev);
                      }}
                      className="text-[11px] font-mono text-cyan-400/90 hover:text-cyan-300 underline cursor-pointer"
                    >
                      {needsInitialSetup
                        ? 'Hai già un account Cloud? Torna al Login'
                        : 'Nessun utente configurato? Crea primo Amministratore'}
                    </button>
                  </div>
                )}
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
