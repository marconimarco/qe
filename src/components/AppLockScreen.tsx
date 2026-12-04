import React, { useState } from 'react';
import { Lock, KeyRound, LogOut, AlertTriangle, CheckCircle2, ShieldAlert, Copy, Check, WifiOff } from 'lucide-react';
import { CurrentUserSession, logUserAccess } from '../services/authService';
import { verifyAndRedeemUnlockCode, LicenseEvaluation } from '../lib/appLicense';
import { ClassicalLang, resolveClassicalLang } from '../lib/classicalExecutionTranslations';
import { LanguageCode } from '../types';

interface AppLockScreenProps {
  currentUser: CurrentUserSession;
  evaluation: LicenseEvaluation;
  language: LanguageCode;
  isOnline: boolean;
  onUnlocked: () => void;
  onLogout: () => void;
}

interface LockCopy {
  badge: string;
  titleExpired: string;
  titleRevoked: string;
  subtitle: string;
  accountCardTitle: string;
  usernameLabel: string;
  userIdLabel: string;
  expiredOnLabel: string;
  copyDetails: string;
  copiedDetails: string;
  codeLabel: string;
  codePlaceholder: string;
  unlockButton: string;
  verifyingButton: string;
  offlineReady: string;
  logoutButton: string;
  errFormat: string;
  errSignature: string;
  errAlreadyUsed: string;
  errEmpty: string;
  successPrefix: string;
}

const LOCK_PACKS: Record<ClassicalLang, LockCopy> = {
  it: {
    badge: 'Accesso App Bloccato',
    titleExpired: 'Licenza dell’applicazione scaduta',
    titleRevoked: 'Applicazione bloccata dall’amministratore',
    subtitle:
      'Il periodo di utilizzo autorizzato per questa app sul tuo dispositivo è terminato. Chiedi all’amministratore un nuovo codice di sblocco indicando il tuo username.',
    accountCardTitle: 'Dati da comunicare all’amministratore',
    usernameLabel: 'Username',
    userIdLabel: 'ID Utente',
    expiredOnLabel: 'Scadenza',
    copyDetails: 'Copia dati',
    copiedDetails: 'Copiati',
    codeLabel: 'Chiave / Codice di sblocco',
    codePlaceholder: 'Es. QE-30D-W8K3-7M2P9Q',
    unlockButton: 'Sblocca Applicazione',
    verifyingButton: 'Verifica crittografica...',
    offlineReady: 'Verifica valida anche offline in modalità aereo',
    logoutButton: 'Esci / Cambia Account',
    errFormat: 'Formato chiave non valido. Usa il codice fornito dall’amministratore (es. QE-30D-XXXX-XXXXXX).',
    errSignature: 'Chiave non valida o non autorizzata per questo account.',
    errAlreadyUsed: 'Questo codice è già stato utilizzato su questo dispositivo. Richiedine uno nuovo.',
    errEmpty: 'Inserisci la chiave di sblocco ricevuta dall’amministratore.',
    successPrefix: 'App sbloccata con successo per',
  },
  en: {
    badge: 'App Access Locked',
    titleExpired: 'Application license expired',
    titleRevoked: 'Application locked by administrator',
    subtitle:
      'The authorized usage period for this installed app on your device has ended. Ask your administrator for a new unlock key using your username below.',
    accountCardTitle: 'Details to share with your administrator',
    usernameLabel: 'Username',
    userIdLabel: 'User ID',
    expiredOnLabel: 'Expired on',
    copyDetails: 'Copy details',
    copiedDetails: 'Copied',
    codeLabel: 'Unlock Key / Activation Code',
    codePlaceholder: 'e.g. QE-30D-W8K3-7M2P9Q',
    unlockButton: 'Unlock Application',
    verifyingButton: 'Verifying key...',
    offlineReady: 'Key verification works completely offline',
    logoutButton: 'Sign Out / Switch Account',
    errFormat: 'Invalid key format. Enter the code issued by your administrator (e.g. QE-30D-XXXX-XXXXXX).',
    errSignature: 'Invalid unlock key or mismatched user account.',
    errAlreadyUsed: 'This unlock code has already been used on this device. Request a new one.',
    errEmpty: 'Please enter the unlock key provided by your administrator.',
    successPrefix: 'Application unlocked successfully for',
  },
  fr: {
    badge: 'Accès Application Verrouillé',
    titleExpired: 'Licence de l’application expirée',
    titleRevoked: 'Application verrouillée par l’administrateur',
    subtitle:
      'La période d’utilisation autorisée pour cette application installée sur votre appareil est terminée. Demandez une nouvelle clé de déverrouillage à l’administrateur.',
    accountCardTitle: 'Informations à communiquer à l’administrateur',
    usernameLabel: 'Nom d’utilisateur',
    userIdLabel: 'ID Utilisateur',
    expiredOnLabel: 'Expiration',
    copyDetails: 'Copier',
    copiedDetails: 'Copié',
    codeLabel: 'Clé / Code de déverrouillage',
    codePlaceholder: 'Ex. QE-30D-W8K3-7M2P9Q',
    unlockButton: 'Déverrouiller l’application',
    verifyingButton: 'Vérification...',
    offlineReady: 'Vérification fonctionnelle même hors ligne',
    logoutButton: 'Déconnexion / Changer de compte',
    errFormat: 'Format de clé invalide. Saisissez le code fourni (ex. QE-30D-XXXX-XXXXXX).',
    errSignature: 'Clé de déverrouillage invalide pour ce compte.',
    errAlreadyUsed: 'Ce code a déjà été utilisé sur cet appareil. Demandez un nouveau code.',
    errEmpty: 'Veuillez saisir la clé de déverrouillage.',
    successPrefix: 'Application déverrouillée pour',
  },
  de: {
    badge: 'App-Zugang Gesperrt',
    titleExpired: 'Anwendungslizenz abgelaufen',
    titleRevoked: 'Anwendung vom Administrator gesperrt',
    subtitle:
      'Der autorisierte Nutzungszeitraum für diese auf Ihrem Gerät installierte App ist abgelaufen. Fordern Sie bei Ihrem Administrator einen neuen Freischaltschlüssel an.',
    accountCardTitle: 'Angaben für den Administrator',
    usernameLabel: 'Benutzername',
    userIdLabel: 'Benutzer-ID',
    expiredOnLabel: 'Abgelaufen am',
    copyDetails: 'Daten kopieren',
    copiedDetails: 'Kopiert',
    codeLabel: 'Freischaltschlüssel / Code',
    codePlaceholder: 'z. B. QE-30D-W8K3-7M2P9Q',
    unlockButton: 'Anwendung freischalten',
    verifyingButton: 'Schlüssel wird geprüft...',
    offlineReady: 'Funktioniert auch vollständig offline',
    logoutButton: 'Abmelden / Konto wechseln',
    errFormat: 'Ungültiges Schlüsselformat (z. B. QE-30D-XXXX-XXXXXX).',
    errSignature: 'Ungültiger Schlüssel für dieses Benutzerkonto.',
    errAlreadyUsed: 'Dieser Code wurde auf diesem Gerät bereits verwendet.',
    errEmpty: 'Bitte geben Sie den Freischaltschlüssel ein.',
    successPrefix: 'App erfolgreich freigeschaltet für',
  },
  es: {
    badge: 'Acceso Bloqueado',
    titleExpired: 'Licencia de la aplicación caducada',
    titleRevoked: 'Aplicación bloqueada por el administrador',
    subtitle:
      'El período de uso autorizado para esta app instalada en tu dispositivo ha finalizado. Solicita al administrador una nueva clave de desbloqueo.',
    accountCardTitle: 'Datos para el administrador',
    usernameLabel: 'Usuario',
    userIdLabel: 'ID de Usuario',
    expiredOnLabel: 'Vencimiento',
    copyDetails: 'Copiar datos',
    copiedDetails: 'Copiado',
    codeLabel: 'Clave / Código de desbloqueo',
    codePlaceholder: 'Ej. QE-30D-W8K3-7M2P9Q',
    unlockButton: 'Desbloquear Aplicación',
    verifyingButton: 'Verificando...',
    offlineReady: 'La verificación funciona incluso sin conexión',
    logoutButton: 'Cerrar sesión / Cambiar cuenta',
    errFormat: 'Formato inválido (ej. QE-30D-XXXX-XXXXXX).',
    errSignature: 'Clave inválida o no corresponde a esta cuenta.',
    errAlreadyUsed: 'Este código ya fue utilizado en este dispositivo.',
    errEmpty: 'Introduce la clave de desbloqueo.',
    successPrefix: 'Aplicación desbloqueada por',
  },
  ru: {
    badge: 'Доступ заблокирован',
    titleExpired: 'Срок лицензии приложения истёк',
    titleRevoked: 'Приложение заблокировано администратором',
    subtitle:
      'Разрешённый период использования установленного приложения истёк. Запросите у администратора новый ключ разблокировки.',
    accountCardTitle: 'Данные для администратора',
    usernameLabel: 'Имя пользователя',
    userIdLabel: 'ID пользователя',
    expiredOnLabel: 'Истекло',
    copyDetails: 'Копировать',
    copiedDetails: 'Скопировано',
    codeLabel: 'Ключ / Код разблокировки',
    codePlaceholder: 'Напр. QE-30D-W8K3-7M2P9Q',
    unlockButton: 'Разблокировать приложение',
    verifyingButton: 'Проверка...',
    offlineReady: 'Проверка работает полностью офлайн',
    logoutButton: 'Выйти / Сменить аккаунт',
    errFormat: 'Неверный формат ключа (напр. QE-30D-XXXX-XXXXXX).',
    errSignature: 'Неверный ключ разблокировки для этого аккаунта.',
    errAlreadyUsed: 'Этот код уже использован на данном устройстве.',
    errEmpty: 'Введите ключ разблокировки.',
    successPrefix: 'Приложение разблокировано на',
  },
  uk: {
    badge: 'Доступ заблоковано',
    titleExpired: 'Термін дії ліцензії закінчився',
    titleRevoked: 'Додаток заблоковано адміністратором',
    subtitle:
      'Дозволений період використання встановленого додатка завершився. Запитайте у адміністратора новий ключ розблокування.',
    accountCardTitle: 'Дані для адміністратора',
    usernameLabel: 'Ім’я користувача',
    userIdLabel: 'ID користувача',
    expiredOnLabel: 'Закінчилась',
    copyDetails: 'Копіювати',
    copiedDetails: 'Скопійовано',
    codeLabel: 'Ключ / Код розблокування',
    codePlaceholder: 'Напр. QE-30D-W8K3-7M2P9Q',
    unlockButton: 'Розблокувати додаток',
    verifyingButton: 'Перевірка...',
    offlineReady: 'Перевірка працює навіть офлайн',
    logoutButton: 'Вийти / Змінити акаунт',
    errFormat: 'Невірний формат ключа (напр. QE-30D-XXXX-XXXXXX).',
    errSignature: 'Недійсний ключ розблокування для цього облікового запису.',
    errAlreadyUsed: 'Цей код уже використано на цьому пристрої.',
    errEmpty: 'Введіть ключ розблокування.',
    successPrefix: 'Додаток розблоковано на',
  },
  zh: {
    badge: '应用访问已锁定',
    titleExpired: '应用使用期限已到期',
    titleRevoked: '应用已被管理员锁定',
    subtitle:
      '此设备上安装的应用授权使用期已结束。请提供您的用户名向管理员申请新的解锁密钥。',
    accountCardTitle: '请向管理员提供以下信息',
    usernameLabel: '用户名',
    userIdLabel: '用户 ID',
    expiredOnLabel: '到期时间',
    copyDetails: '复制信息',
    copiedDetails: '已复制',
    codeLabel: '解锁密钥 / 激活码',
    codePlaceholder: '例如 QE-30D-W8K3-7M2P9Q',
    unlockButton: '解锁应用',
    verifyingButton: '正在验证...',
    offlineReady: '密钥验证支持完全离线工作',
    logoutButton: '退出 / 切换账号',
    errFormat: '密钥格式无效（示例：QE-30D-XXXX-XXXXXX）。',
    errSignature: '此账号的解锁密钥无效。',
    errAlreadyUsed: '此激活码已在此设备上使用过，请申请新密钥。',
    errEmpty: '请输入管理员提供的解锁密钥。',
    successPrefix: '应用已成功解锁，有效期：',
  },
  ja: {
    badge: 'アクセスロック中',
    titleExpired: 'アプリの利用期限が終了しました',
    titleRevoked: '管理者によりアプリがロックされました',
    subtitle:
      'この端末にインストールされたアプリの利用期限が切れています。下記のユーザー名を管理者に伝えて新しい解除キーを取得してください。',
    accountCardTitle: '管理者に伝えるアカウント情報',
    usernameLabel: 'ユーザー名',
    userIdLabel: 'ユーザーID',
    expiredOnLabel: '有効期限',
    copyDetails: 'コピー',
    copiedDetails: 'コピー済',
    codeLabel: '解除キー / アクティベーションコード',
    codePlaceholder: '例: QE-30D-W8K3-7M2P9Q',
    unlockButton: 'アプリを解除する',
    verifyingButton: '検証中...',
    offlineReady: 'オフライン環境でも解除キーの検証が可能',
    logoutButton: 'ログアウト / アカウント切替',
    errFormat: 'キーの形式が正しくありません (例: QE-30D-XXXX-XXXXXX)。',
    errSignature: 'このアカウントに対して無効な解除キーです。',
    errAlreadyUsed: 'このコードは既に使用済みです。新しいコードを取得してください。',
    errEmpty: '解除キーを入力してください。',
    successPrefix: 'アプリのロックを解除しました（有効日数：',
  },
  ko: {
    badge: '앱 접근 잠금',
    titleExpired: '앱 사용 기간이 만료되었습니다',
    titleRevoked: '관리자에 의해 앱이 잠겼습니다',
    subtitle:
      '이 기기에 설치된 앱의 승인된 사용 기간이 종료되었습니다. 아래 사용자 이름을 관리자에게 전달하여 새 잠금 해제 키를 요청하세요.',
    accountCardTitle: '관리자에게 전달할 계정 정보',
    usernameLabel: '사용자 이름',
    userIdLabel: '사용자 ID',
    expiredOnLabel: '만료 일시',
    copyDetails: '정보 복사',
    copiedDetails: '복사됨',
    codeLabel: '잠금 해제 키 / 활성화 코드',
    codePlaceholder: '예: QE-30D-W8K3-7M2P9Q',
    unlockButton: '앱 잠금 해제',
    verifyingButton: '확인 중...',
    offlineReady: '오프라인 환경에서도 키 검증이 가능합니다',
    logoutButton: '로그아웃 / 계정 전환',
    errFormat: '잘못된 키 형식입니다 (예: QE-30D-XXXX-XXXXXX).',
    errSignature: '이 계정에 유효하지 않은 잠금 해제 키입니다.',
    errAlreadyUsed: '이 코드는 이미 사용되었습니다. 새 코드를 요청하세요.',
    errEmpty: '관리자로부터 받은 잠금 해제 키를 입력하세요.',
    successPrefix: '앱 잠금이 해제되었습니다:',
  },
};

export default function AppLockScreen({
  currentUser,
  evaluation,
  language,
  isOnline,
  onUnlocked,
  onLogout,
}: AppLockScreenProps) {
  const copy = LOCK_PACKS[resolveClassicalLang(language)] ?? LOCK_PACKS.it;
  const [codeInput, setCodeInput] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [copiedInfo, setCopiedInfo] = useState(false);

  const handleCopyAccountDetails = () => {
    const info = `Username: @${currentUser.username}\nID: ${currentUser.id}\nEmail: ${currentUser.email}`;
    navigator.clipboard?.writeText(info);
    setCopiedInfo(true);
    setTimeout(() => setCopiedInfo(false), 2000);
  };

  const handleSubmitUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!codeInput.trim()) {
      setErrorMsg(copy.errEmpty);
      return;
    }

    setIsVerifying(true);
    try {
      const res = await verifyAndRedeemUnlockCode(currentUser, codeInput);
      if (!res.success) {
        if (res.reason === 'invalid_format' || res.reason === 'invalid_days') {
          setErrorMsg(copy.errFormat);
        } else if (res.reason === 'already_used') {
          setErrorMsg(copy.errAlreadyUsed);
        } else {
          setErrorMsg(copy.errSignature);
        }
        return;
      }

      logUserAccess({
        userId: currentUser.id,
        username: currentUser.username,
        userRole: currentUser.role,
        type: 'action',
        actionName: 'Sblocco Licenza App Scaricata',
        viewDetail: `Inserita chiave valida per ${res.daysGranted} giorni (nuova scadenza: ${res.expiresAt})`,
        targetId: 'app_license_unlock',
      });

      const daysSuffix =
        resolveClassicalLang(language) === 'it'
          ? `${res.daysGranted} giorni`
          : `${res.daysGranted} days`;
      setSuccessMsg(`${copy.successPrefix} ${daysSuffix}`);
      setTimeout(() => {
        onUnlocked();
      }, 650);
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#030712] text-white flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-lg rounded-3xl bg-[#0b1220] border border-amber-500/35 shadow-2xl overflow-hidden">
        {/* Top bar */}
        <div className="px-6 py-5 border-b border-white/10 bg-amber-950/20 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-amber-500/15 border border-amber-400/40 text-amber-300">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-amber-300 font-bold block">
                {copy.badge}
              </span>
              <h1 className="text-base sm:text-lg font-display font-bold text-white leading-tight">
                {evaluation.reason === 'revoked' ? copy.titleRevoked : copy.titleExpired}
              </h1>
            </div>
          </div>

          {!isOnline && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-[10px] font-mono text-gray-300">
              <WifiOff className="w-3 h-3 text-cyan-300" />
              Offline
            </span>
          )}
        </div>

        <div className="p-6 space-y-5">
          <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
            {copy.subtitle}
          </p>

          {/* Account identification card for admin */}
          <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2.5 font-mono text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-wider text-cyan-300 font-bold flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5" />
                {copy.accountCardTitle}
              </span>
              <button
                type="button"
                onClick={handleCopyAccountDetails}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border border-white/10 text-[10px] cursor-pointer"
              >
                {copiedInfo ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedInfo ? copy.copiedDetails : copy.copyDetails}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
              <div className="p-2 rounded-xl bg-white/[0.03] border border-white/5">
                <span className="text-gray-500 block text-[10px]">{copy.usernameLabel}</span>
                <strong className="text-white">@{currentUser.username}</strong>
              </div>
              <div className="p-2 rounded-xl bg-white/[0.03] border border-white/5">
                <span className="text-gray-500 block text-[10px]">{copy.userIdLabel}</span>
                <strong className="text-cyan-300 break-all">{currentUser.id}</strong>
              </div>
              {evaluation.expiresAt && (
                <div className="sm:col-span-2 p-2 rounded-xl bg-amber-950/20 border border-amber-500/20 flex items-center justify-between">
                  <span className="text-amber-200/80 text-[10px]">{copy.expiredOnLabel}</span>
                  <strong className="text-amber-300">
                    {new Date(evaluation.expiresAt).toLocaleString()}
                  </strong>
                </div>
              )}
            </div>
          </div>

          {/* Unlock Form */}
          <form onSubmit={handleSubmitUnlock} className="space-y-3">
            <div>
              <label className="block text-[11px] font-mono uppercase text-gray-400 mb-1.5">
                {copy.codeLabel}
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-cyan-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                  placeholder={copy.codePlaceholder}
                  autoComplete="off"
                  spellCheck={false}
                  className="w-full bg-black/60 border border-cyan-500/35 focus:border-cyan-400 rounded-xl pl-10 pr-4 py-3 text-sm font-mono tracking-wider text-white placeholder:text-gray-600 focus:outline-none focus:ring-1 focus:ring-cyan-400 uppercase"
                />
              </div>
              <p className="mt-1.5 text-[11px] text-gray-400 font-mono">
                {copy.offlineReady}
              </p>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-200 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-200 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
              <button
                type="submit"
                disabled={isVerifying}
                className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-quantum-primary to-cyan-400 hover:from-cyan-300 hover:to-quantum-primary text-black font-display font-bold uppercase text-xs tracking-wider transition-all cursor-pointer disabled:opacity-60"
              >
                {isVerifying ? copy.verifyingButton : copy.unlockButton}
              </button>

              <button
                type="button"
                onClick={onLogout}
                className="py-3 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 hover:text-white font-mono text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{copy.logoutButton}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
