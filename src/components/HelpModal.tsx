import React, { useState, useEffect } from 'react';
import { 
  X, 
  HelpCircle, 
  Cpu, 
  ShieldCheck, 
  Terminal, 
  BookOpen, 
  Key, 
  Sparkles, 
  Database, 
  ArrowRight,
  Send,
  Mail,
  MessageSquare,
  CheckCircle2,
  Inbox,
  Trash2,
  Clock,
  UserCheck,
  ChevronRight,
  AlertTriangle,
  Layers
} from 'lucide-react';
import { useTranslation } from '../lib/TranslationContext';
import { getHelpCenterPack } from '../lib/helpCenterTranslations';
import { QuantumAnimatedBackdrop } from './QuantumParticleCanvas';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToSection?: (sectionId: string) => void;
  currentUser?: {
    username: string;
    role: 'admin' | 'user';
  };
}

interface SupportTicket {
  id: string;
  senderEmail: string;
  senderName?: string;
  subject: string;
  message: string;
  timestamp: string;
  status: 'pending' | 'resolved';
}

const SUPPORT_STORAGE_KEY = 'spark_quantum_support_tickets';

export default function HelpModal({ 
  isOpen, 
  onClose, 
  onNavigateToSection,
  currentUser 
}: HelpModalProps) {
  const { t, language } = useTranslation();
  const helpPack = getHelpCenterPack(language);
  const [activeTab, setActiveTab] = useState<'guide' | 'contact' | 'inbox'>('contact');
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);
  const [selectedSubmoduleId, setSelectedSubmoduleId] = useState<string | null>(null);
  
  // Contact form state
  const [senderEmail, setSenderEmail] = useState('');
  const [subject, setSubject] = useState('agent_ai');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  // Admin tickets list
  const [tickets, setTickets] = useState<SupportTicket[]>(() => {
    try {
      const saved = localStorage.getItem(SUPPORT_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (isOpen) {
      // Reload tickets from storage
      try {
        const saved = localStorage.getItem(SUPPORT_STORAGE_KEY);
        if (saved) setTickets(JSON.parse(saved));
      } catch (e) {
        console.error('Error loading tickets', e);
      }
      setSubmittedSuccess(false);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!message.trim()) {
      setFormError(helpPack.inlineMessageError);
      return;
    }

    setIsSubmitting(true);

    const newTicket: SupportTicket = {
      id: 'REQ-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
      senderEmail: senderEmail.trim() || currentUser?.username || 'anonymous_user@quantum.net',
      senderName: currentUser?.username || 'User',
      subject: subject,
      message: message.trim(),
      timestamp: new Date().toLocaleString(),
      status: 'pending'
    };

    setTimeout(() => {
      const updated = [newTicket, ...tickets];
      setTickets(updated);
      try {
        localStorage.setItem(SUPPORT_STORAGE_KEY, JSON.stringify(updated));
      } catch (err) {
        console.error('Error saving ticket', err);
      }

      setIsSubmitting(false);
      setSubmittedSuccess(true);
      setMessage('');
      setSenderEmail('');
    }, 600);
  };

  const handleToggleResolved = (ticketId: string) => {
    const updated = tickets.map(ticket => 
      ticket.id === ticketId 
        ? { ...ticket, status: (ticket.status === 'pending' ? 'resolved' : 'pending') as 'pending' | 'resolved' } 
        : ticket
    );
    setTickets(updated);
    localStorage.setItem(SUPPORT_STORAGE_KEY, JSON.stringify(updated));
  };

  const handleDeleteTicket = (ticketId: string) => {
    const updated = tickets.filter(ticket => ticket.id !== ticketId);
    setTickets(updated);
    localStorage.setItem(SUPPORT_STORAGE_KEY, JSON.stringify(updated));
  };

  const formatSubject = (rawSubject: string) => {
    const matchedNew = helpPack.subjects.find((s) => s.value === rawSubject);
    if (matchedNew) return matchedNew.label;
    if (['subj_1', 'subj_2', 'subj_3', 'subj_4', 'subj_5'].includes(rawSubject)) {
      return t(`help_${rawSubject}`);
    }
    const legacyMap: Record<string, string> = {
      'Quantum Algorithm & Problem Request': 'help_subj_1',
      'IBM QPU Execution & Hardware Access': 'help_subj_2',
      'Post-Quantum Cryptography Integration': 'help_subj_3',
      'Enterprise BI & Dataset Optimization': 'help_subj_4',
      'Bug Report & Technical Assistance': 'help_subj_5'
    };
    return legacyMap[rawSubject] ? t(legacyMap[rawSubject]) : rawSubject;
  };

  const moduleIconMap: Record<string, React.ComponentType<{ className?: string }>> = {
    agent_ai: Database,
    cineca_dama: Cpu,
    ibm_gateway: Terminal,
    pqc_keys: Key,
    pqc_locker: ShieldCheck,
    cbom_scanner: ShieldCheck,
    cyber_hub: ShieldCheck,
    pqc_chat: MessageSquare,
  };

  const activeModule = helpPack.modules.find((m) => m.id === selectedModuleId) || null;
  const activeSubmodule =
    activeModule?.submodules.find((sm) => sm.id === selectedSubmoduleId) ||
    activeModule?.submodules[0] ||
    null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#140507]/90 backdrop-blur-md animate-fadeIn select-none text-white font-sans">
      <QuantumAnimatedBackdrop variant="red" />
      <div 
        className="relative z-10 w-full max-w-4xl max-h-[92vh] bg-gradient-to-b from-[#210a0f]/95 via-[#120609]/95 to-[#090305]/95 border border-red-500/35 rounded-2xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-cyan-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-black/50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-cyan-500/10 border border-cyan-500/30 rounded-2xl text-cyan-400 shadow-[0_0_15px_rgba(0,242,255,0.2)]">
              <HelpCircle className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-display font-bold uppercase tracking-wider text-white">
                  {t('help_header_title')}
                </h2>
                <span className="px-2 py-0.5 text-[9px] font-mono uppercase bg-cyan-500/15 text-cyan-300 border border-cyan-500/40 rounded-full font-bold">
                  Spark Quantum Engine
                </span>
              </div>
              <p className="text-[10px] sm:text-xs text-gray-400 font-mono">
                {t('help_header_sub')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
            {/* Tabs */}
            <div className="flex items-center p-1 bg-black/60 border border-white/10 rounded-xl">
              <button
                id="help-tab-contact-btn"
                onClick={() => setActiveTab('contact')}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'contact' 
                    ? 'bg-cyan-500 text-black shadow-[0_0_12px_rgba(0,242,255,0.4)]' 
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>{t('help_tab_contact')}</span>
              </button>

              <button
                id="help-tab-guide-btn"
                onClick={() => setActiveTab('guide')}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'guide' 
                    ? 'bg-cyan-500 text-black shadow-[0_0_12px_rgba(0,242,255,0.4)]' 
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>{t('help_tab_guide')}</span>
              </button>

              {currentUser?.role === 'admin' && (
                <button
                  id="help-tab-inbox-btn"
                  onClick={() => setActiveTab('inbox')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all flex items-center gap-1.5 relative cursor-pointer ${
                    activeTab === 'inbox' 
                      ? 'bg-cyan-500 text-black shadow-[0_0_12px_rgba(0,242,255,0.4)]' 
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Inbox className="w-3.5 h-3.5" />
                  <span>{t('help_tab_inbox')} ({tickets.length})</span>
                </button>
              )}
            </div>

            <button
              id="close-help-modal-btn"
              onClick={onClose}
              className="p-2 hover:bg-white/10 text-gray-400 hover:text-white rounded-xl transition-colors cursor-pointer ml-1"
              title={t('help_close_title')}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 font-mono text-xs text-gray-300 leading-relaxed scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
          
          {/* ================= TAB 1: CONTACT ADMINISTRATOR ================= */}
          {activeTab === 'contact' && (
            <div className="space-y-6 animate-fadeIn">
              {/* Intro Description */}
              <div className="p-4 sm:p-5 bg-gradient-to-r from-cyan-950/40 via-black/60 to-black/60 border border-cyan-500/30 rounded-2xl">
                <div className="flex items-center gap-2 text-cyan-300 font-bold uppercase tracking-wider text-xs mb-1.5">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  <span>{t('help_direct_submit_title')}</span>
                </div>
                <p className="text-gray-300 text-xs leading-relaxed font-sans">
                  {t('s_realq_intro')}
                </p>
              </div>

              {submittedSuccess ? (
                /* Success Feedback */
                <div className="p-6 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-center space-y-4 animate-fadeIn">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 mx-auto flex items-center justify-center shadow-[0_0_20px_rgba(52,211,153,0.3)]">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold uppercase tracking-wider text-white">
                      {t('requestSent')}
                    </h4>
                    <p className="text-xs text-emerald-300 mt-1 max-w-md mx-auto">
                      {t('help_sent_sub')}
                    </p>
                  </div>
                  <button
                    onClick={() => setSubmittedSuccess(false)}
                    className="px-6 py-2 bg-emerald-500 hover:bg-emerald-400 text-black font-bold uppercase text-xs rounded-xl transition-all shadow-lg cursor-pointer"
                  >
                    {t('help_send_another')}
                  </button>
                </div>
              ) : (
                /* Contact Form */
                <form onSubmit={handleSendMessage} className="space-y-4 bg-black/40 border border-white/10 p-5 sm:p-6 rounded-2xl">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <span className="text-white font-bold uppercase tracking-wider text-xs flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-cyan-400" />
                      {t('problemRequest')}
                    </span>
                    <span className="text-[10px] text-gray-400">{t('help_direct_dispatch')}</span>
                  </div>

                  {/* Subject selector */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-gray-400 uppercase tracking-wider font-bold">
                      {t('help_subject_label')}
                    </label>
                    <select
                      id="help-subject-select"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full bg-black/60 border border-white/10 rounded-xl p-3 text-xs text-white outline-none focus:border-cyan-400 transition-all font-mono"
                    >
                      {helpPack.subjects.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {formError && (
                    <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs font-mono text-red-300 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>{formError}</span>
                    </div>
                  )}

                  {/* Message box */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-gray-400 uppercase tracking-wider font-bold">
                      {t('problemRequest') || "Describe your problem or request"}
                    </label>
                    <textarea 
                      id="help-problem-textarea"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      required
                      placeholder={t('problemPlaceholder') || "Describe the computational challenge, algorithm, or question for the administrator..."}
                      className="w-full h-36 bg-black/60 border border-white/10 rounded-xl p-4 text-white text-xs placeholder:text-gray-600 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all resize-none shadow-inner outline-none font-mono leading-relaxed"
                    />
                  </div>

                  {/* Email & Submit */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2">
                    <div className="sm:col-span-8 relative">
                      <Mail className="w-4 h-4 text-gray-500 absolute left-3.5 top-3.5" />
                      <input 
                        id="help-sender-email"
                        type="email" 
                        value={senderEmail}
                        onChange={(e) => setSenderEmail(e.target.value)}
                        placeholder={t('emailPlaceholder') || "Your work email address (for reply)..."}
                        className="w-full bg-black/60 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white text-xs placeholder:text-gray-600 focus:border-cyan-400 outline-none font-mono"
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <button 
                        id="help-send-btn"
                        type="submit"
                        disabled={isSubmitting || !message.trim()}
                        className="w-full h-full min-h-[42px] bg-cyan-500 hover:bg-cyan-400 text-black font-black uppercase tracking-wider text-xs rounded-xl transition-all shadow-[0_0_20px_rgba(0,242,255,0.3)] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
                      >
                        {isSubmitting ? (
                          <span>{t('help_sending')}</span>
                        ) : (
                          <>
                            <Send className="w-3.5 h-3.5" />
                            <span>{t('help_send_btn')}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* ================= TAB 2: GUIDE & DOCUMENTATION (MODULES -> SUBMODULES) ================= */}
          {activeTab === 'guide' && (
            <div className="space-y-5 animate-fadeIn">
              {/* Quick Overview Card */}
              <div className="p-4 sm:p-5 bg-cyan-500/5 border border-cyan-500/20 rounded-2xl">
                <div className="flex items-center gap-2 text-cyan-300 font-bold uppercase tracking-wider text-xs mb-1.5">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  <span>{t('help_arch_title')}</span>
                </div>
                <p className="text-gray-300 text-xs leading-relaxed font-sans">
                  {t('help_arch_desc')}
                </p>
              </div>

              {/* Modules -> Submodules Navigator */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-black uppercase tracking-widest text-white flex items-center gap-2 font-mono">
                    <Layers className="w-4 h-4 text-cyan-400" />
                    <span>{activeModule ? activeModule.title : helpPack.allModulesHeading}</span>
                  </h3>
                  {activeModule ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedModuleId(null);
                        setSelectedSubmoduleId(null);
                      }}
                      className="text-[11px] font-mono text-cyan-400 hover:text-cyan-300 cursor-pointer"
                    >
                      ← {helpPack.backToModules}
                    </button>
                  ) : (
                    <span className="text-[11px] font-sans text-gray-400">
                      {helpPack.selectModuleHint}
                    </span>
                  )}
                </div>

                {!activeModule ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {helpPack.modules.map((mod) => {
                      const Icon = moduleIconMap[mod.id] || BookOpen;
                      return (
                        <button
                          key={mod.id}
                          id={`help-module-${mod.id}`}
                          type="button"
                          onClick={() => {
                            setSelectedModuleId(mod.id);
                            setSelectedSubmoduleId(mod.submodules[0]?.id || null);
                          }}
                          className="text-left p-4 bg-white/[0.025] border border-white/10 hover:border-cyan-500/50 hover:bg-cyan-500/[0.05] rounded-xl transition-all flex flex-col justify-between gap-3 cursor-pointer group"
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                                  <Icon className="w-4 h-4" />
                                </div>
                                <span className="font-bold text-white text-xs">{mod.title}</span>
                              </div>
                              <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-white/5 border border-white/10 text-gray-400 uppercase shrink-0">
                                {mod.tag}
                              </span>
                            </div>
                            <p className="text-[11px] text-gray-400 leading-relaxed font-sans">
                              {mod.description}
                            </p>
                          </div>
                          <div className="flex items-center justify-between text-[10px] font-mono text-cyan-400">
                            <span>{mod.submodules.length} {helpPack.submodulesHeading}</span>
                            <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    {/* Submodule list */}
                    <div className="md:col-span-5 space-y-2">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-gray-400 pb-1">
                        {helpPack.submodulesHeading}
                      </div>
                      {activeModule.submodules.map((sm) => {
                        const isActive = activeSubmodule?.id === sm.id;
                        return (
                          <button
                            key={sm.id}
                            type="button"
                            onClick={() => setSelectedSubmoduleId(sm.id)}
                            className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer space-y-1 ${
                              isActive
                                ? 'bg-cyan-500/15 border-cyan-400/60 text-white'
                                : 'bg-white/[0.025] border-white/10 text-gray-300 hover:bg-white/[0.05]'
                            }`}
                          >
                            <div className="text-xs font-bold flex items-center justify-between gap-2">
                              <span>{sm.title}</span>
                              <ChevronRight className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-cyan-300' : 'text-gray-500'}`} />
                            </div>
                            <p className="text-[11px] font-sans text-gray-400 leading-snug">
                              {sm.summary}
                            </p>
                          </button>
                        );
                      })}
                    </div>

                    {/* Submodule detail */}
                    <div className="md:col-span-7 bg-black/50 border border-white/10 rounded-xl p-4 sm:p-5 space-y-4">
                      {activeSubmodule && (
                        <>
                          <div className="space-y-1 pb-3 border-b border-white/10">
                            <h4 className="text-sm font-bold text-white font-sans">
                              {activeSubmodule.title}
                            </h4>
                            <p className="text-xs text-gray-400 font-sans">
                              {activeSubmodule.summary}
                            </p>
                          </div>
                          <ol className="space-y-2.5 text-xs font-sans text-gray-200 list-decimal list-inside leading-relaxed">
                            {activeSubmodule.steps.map((step, idx) => (
                              <li key={idx} className="pl-1">
                                {step}
                              </li>
                            ))}
                          </ol>
                          {onNavigateToSection && activeSubmodule.targetSection && (
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onNavigateToSection(activeSubmodule.targetSection!);
                              }}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/35 text-cyan-300 text-[11px] font-mono font-bold uppercase cursor-pointer transition-colors"
                            >
                              <span>{t('help_launch_module')}</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Unresolved issue CTA -> Contact Admin */}
              <div className="p-4 sm:p-5 bg-amber-950/20 border border-amber-400/30 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs font-bold text-amber-200 flex items-center gap-2 font-sans">
                    <MessageSquare className="w-4 h-4 text-amber-300 shrink-0" />
                    <span>{helpPack.unresolvedTitle}</span>
                  </div>
                  <p className="text-[11px] text-amber-100/80 font-sans leading-relaxed max-w-xl">
                    {helpPack.unresolvedDesc}
                  </p>
                </div>
                <button
                  id="help-guide-contact-cta"
                  type="button"
                  onClick={() => setActiveTab('contact')}
                  className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black text-xs font-mono font-bold uppercase whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  <span>{helpPack.unresolvedCta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* ================= TAB 3: ADMIN INBOX (VISIBLE TO ADMIN) ================= */}
          {activeTab === 'inbox' && currentUser?.role === 'admin' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="flex items-center justify-between pb-2 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <Inbox className="w-4 h-4 text-cyan-400" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                    {t('help_inbox_title')} ({tickets.length})
                  </h3>
                </div>
                <span className="text-[10px] text-gray-400">{t('help_inbox_portal')}</span>
              </div>

              {tickets.length === 0 ? (
                <div className="p-8 text-center border border-dashed border-white/10 rounded-2xl bg-black/20 text-gray-500">
                  <Inbox className="w-8 h-8 mx-auto mb-2 opacity-40" />
                  <p>{t('help_inbox_empty')}</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {tickets.map((ticket) => (
                    <div 
                      key={ticket.id}
                      className={`p-4 rounded-xl border transition-all ${
                        ticket.status === 'resolved' 
                          ? 'bg-white/[0.02] border-white/10 opacity-70' 
                          : 'bg-black/60 border-cyan-500/30 shadow-lg'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2 pb-2 border-b border-white/5">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-mono text-[9px] font-bold">
                            {ticket.id}
                          </span>
                          <span className="font-bold text-white text-xs">{formatSubject(ticket.subject)}</span>
                        </div>
                        <div className="flex items-center gap-2 text-[10px] text-gray-400">
                          <Clock className="w-3 h-3" />
                          <span>{ticket.timestamp}</span>
                        </div>
                      </div>

                      <p className="text-xs text-gray-200 whitespace-pre-wrap leading-relaxed mb-3 bg-black/40 p-3 rounded-lg border border-white/5 font-sans">
                        {ticket.message}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px]">
                        <div className="flex items-center gap-2 text-gray-400">
                          <Mail className="w-3.5 h-3.5 text-cyan-400" />
                          <span className="text-gray-300 font-bold">{ticket.senderEmail}</span>
                          {ticket.senderName && <span className="text-gray-500">({ticket.senderName})</span>}
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleToggleResolved(ticket.id)}
                            className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold transition-all cursor-pointer flex items-center gap-1 ${
                              ticket.status === 'resolved'
                                ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                                : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/20'
                            }`}
                          >
                            <UserCheck className="w-3 h-3" />
                            <span>{ticket.status === 'resolved' ? t('help_mark_pending') : t('help_mark_resolved')}</span>
                          </button>

                          <button
                            onClick={() => handleDeleteTicket(ticket.id)}
                            className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 transition-all cursor-pointer"
                            title={t('help_delete_req')}
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/10 bg-black/50 flex items-center justify-between text-xs font-mono">
          <div className="flex items-center gap-2 text-[10px] text-gray-500">
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
            <span>{t('help_footer')}</span>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-black font-bold uppercase text-xs rounded-xl transition-colors cursor-pointer"
          >
            {t('help_close')}
          </button>
        </div>
      </div>
    </div>
  );
}
