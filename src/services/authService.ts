import { auth } from '../firebase';
import {
  authenticateUserViaCloudDirectory,
  checkCloudDirectoryInitialized,
  ensureAnonymousFirebaseSession,
  firebaseSignOut,
  hashPasswordWithSalt,
  isFirebaseAdminActive,
  signInWithGoogleAndResolveUser,
  subscribeFirestoreDirectory,
  subscribeSingleAuthDirectoryEntry,
  syncAllLocalUsersToCloud,
  syncCreateAccessLog,
  syncCreateOrUpdateAppUser,
  syncDeleteAccessLogs,
  syncDeleteAppUser,
  syncSelfAgreementsToFirestore,
  verifyPasswordAgainstHash,
} from './firebaseSync';
export { checkCloudDirectoryInitialized };
import {
  AppLockScope,
  clearLocalUnlockForUser,
  generateLicenseSecret,
  generateUnlockCodeForUser,
} from '../lib/appLicense';
import {
  getAllAdminCredentialPasswords,
  removeAdminCredentialPassword,
  saveAdminCredentialPassword,
} from '../lib/adminCredentialVault';
export { getAllAdminCredentialPasswords };

export type UserRole = 'admin' | 'user';
export type UserStatus = 'active' | 'suspended';

export interface AppIconPermission {
  id: string;
  name: string;
  category: 'core' | 'quantum' | 'security' | 'system';
  icon: string;
  description: string;
}

export interface AgentAiCategoryPermission {
  id: string;
  name: string;
  icon: string;
  scenarioCount: number;
  description: string;
}

export const ALL_AGENT_AI_CATEGORIES: AgentAiCategoryPermission[] = [
  {
    id: "Finanza e Mercati",
    name: "Finanza e Mercati",
    icon: "💼",
    scenarioCount: 26,
    description: "Hedging, QUBO, stima rischio Basel IV, pricing derivati, AML e scoring creditizio."
  },
  {
    id: "Logistica e Supply Chain",
    name: "Logistica e Supply Chain",
    icon: "🚚",
    scenarioCount: 18,
    description: "Vehicle routing (VRPTW), bin packing 3D, cross-docking, QML scarto fresco, markdown pricing e knapsack scaffale."
  },
  {
    id: "Energia e Utilities",
    name: "Energia e Utilities",
    icon: "⚡",
    scenarioCount: 12,
    description: "Unit commitment (OPF), posizionamento turbine eoliche, smart charging V2G e microgrid."
  },
  {
    id: "Chimica, Farmaceutica e Materiali",
    name: "Chimica, Farmaceutica e Materiali",
    icon: "🧪",
    scenarioCount: 15,
    description: "VQE per molecole complesse, drug screening enzimatico, superconduttori e folding peptidico."
  },
  {
    id: "Produzione e Manifattura",
    name: "Produzione e Manifattura",
    icon: "⚙️",
    scenarioCount: 9,
    description: "Job-shop scheduling CNC, cutting stock lamiere/vetro e bilanciamento linee robotizzate."
  },
  {
    id: "Sicurezza, Telecomunicazioni e Reti",
    name: "Sicurezza, Telecomunicazioni e Reti",
    icon: "🛡️",
    scenarioCount: 11,
    description: "Protocolli QKD, routing 5G/6G core, allocazione frequenze e crittografia post-quantum."
  },
  {
    id: "Sanità e Genomica",
    name: "Sanità e Genomica",
    icon: "🧬",
    scenarioCount: 22,
    description: "Screening Grover farmaci, radioterapia oncologica (IGRT), GWAS diagnostica e triage."
  }
];

export const ALL_AGENT_AI_CATEGORY_IDS: string[] = ALL_AGENT_AI_CATEGORIES.map(c => c.id);

export const ALL_APP_ICONS: AppIconPermission[] = [
  {
    id: 'agent_ai',
    name: 'Agent AI (Portale Centrale)',
    category: 'core',
    icon: 'Cpu',
    description: 'Compilazione quantistica deterministica, esecuzione scenari e test E2E.'
  },
  {
    id: 'send_to_ibm',
    name: 'IBM Quantum Interface',
    category: 'quantum',
    icon: 'Terminal',
    description: 'Accesso a Qiskit Runtime, invio circuiti hardware e calibrazione QASM 3.0.'
  },
  {
    id: 'send_to_dama',
    name: 'Cineca DAMA',
    category: 'quantum',
    icon: 'Send',
    description: 'Modulo dedicato per l’invio e l’integrazione operativa con Dama.'
  },
  {
    id: 'mitigation',
    name: 'Noise Management',
    category: 'quantum',
    icon: 'ShieldCheck',
    description: 'Protocollo di cancellazione rumore NISQ e dynamical decoupling XY4.'
  },
  {
    id: 'pqc_group',
    name: 'Suite Post-Quantum (PQC)',
    category: 'security',
    icon: 'Lock',
    description: 'Suite di sicurezza NIST: Crypto-Locker, Key-Gen e Quantum-Safe Chat.'
  },
  {
    id: 'cyber_hub',
    name: 'CYBER QUANTUM HUB',
    category: 'security',
    icon: 'Radar',
    description: 'Control room integrata per resilienza operativa, difesa AI e transizione post-quantistica.'
  },
  {
    id: 'realq',
    name: 'Specifiche e Guida RealQ',
    category: 'system',
    icon: 'HelpCircle',
    description: 'Documentazione tecnica e architettura dell ecosistema quantistico.'
  },
  {
    id: 'api_key',
    name: 'Configurazione Google API Key',
    category: 'system',
    icon: 'Key',
    description: 'Gestione e configurazione credenziali Google AI Studio.'
  }
];

export const ALL_APP_ICON_IDS: string[] = ALL_APP_ICONS.map(i => i.id);

export interface AuthUser {
  id: string;
  username: string;
  password: string; // Local-only plaintext when created locally; empty when synced from Firestore
  passwordHash?: string;
  passwordSalt?: string;
  hasCloudPassword?: boolean;
  syncedFromCloud?: boolean;
  uid?: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  lastLogin?: string;
  hasAcceptedAgreements?: boolean;
  acceptedAgreementsTimestamp?: string;
  allowedIcons?: string[]; // Array of allowed icon IDs
  allowedAgentAiCategories?: string[]; // Array of allowed Agent AI category IDs
  appLicenseDays?: number; // Duration in days configured by Admin (0 = immediately locked)
  appLicenseExpiresAt?: string; // ISO expiry timestamp
  appLicenseSecret?: string; // Per-user HMAC signing secret for offline unlock keys
  appLockScope?: AppLockScope; // 'downloaded_only' (default) | 'always'
  appUnlockCounter?: number; // Epoch counter incremented on Admin revocation
  allowLocalApp?: boolean; // Whether user can install and run the local/offline downloadable PWA (default true)
  dailyLimitMinutes?: number; // Daily navigation cap in minutes for non-admin users (0/undefined = unlimited, max 1440)
}

export interface CurrentUserSession {
  id: string;
  username: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  lastLogin?: string;
  hasAcceptedAgreements?: boolean;
  acceptedAgreementsTimestamp?: string;
  allowedIcons?: string[];
  allowedAgentAiCategories?: string[];
  appLicenseDays?: number;
  appLicenseExpiresAt?: string;
  appLicenseSecret?: string;
  appLockScope?: AppLockScope;
  appUnlockCounter?: number;
  allowLocalApp?: boolean;
  dailyLimitMinutes?: number;
}

const USERS_STORAGE_KEY = 'spark_quantum_users_db_v1';
const SESSION_STORAGE_KEY = 'spark_quantum_auth_session_v1';

const pendingHashJobs = new Map<string, Promise<void>>();

export function getStoredUsers(): AuthUser[] {
  try {
    reconcileAndSanitizeStorage();
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return [];
    }

    let needsSave = false;
    for (const u of parsed) {
      if (u.allowedAgentAiCategories === undefined) {
        u.allowedAgentAiCategories = ALL_AGENT_AI_CATEGORY_IDS;
        needsSave = true;
      }
    }

    if (needsSave) {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(parsed));
    }

    return parsed;
  } catch {
    return [];
  }
}

export function hasRegisteredUsers(): boolean {
  return getStoredUsers().length > 0;
}

export function saveStoredUsers(users: AuthUser[]): void {
  const sanitized = users.map((u) => ({
    ...u,
    password: '', // Never persist plaintext passwords in localStorage or Firestore
  }));
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(sanitized));
}

export function getCurrentSession(): CurrentUserSession | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const session: CurrentUserSession = JSON.parse(raw);
    
    // Always synchronize session with freshest user record from USERS_STORAGE_KEY
    const users = getStoredUsers();
    const freshUser = users.find(u => 
      u.id === session.id || 
      (u.username && session.username && u.username.trim().toLowerCase() === session.username.trim().toLowerCase())
    );
    
    if (freshUser) {
      const updatedSession: CurrentUserSession = {
        ...session,
        id: freshUser.id,
        username: freshUser.username,
        name: freshUser.name,
        email: freshUser.email,
        role: freshUser.role,
        status: freshUser.status,
        hasAcceptedAgreements: freshUser.role === 'admin' ? true : Boolean(freshUser.hasAcceptedAgreements),
        allowedIcons: freshUser.allowedIcons !== undefined 
          ? freshUser.allowedIcons 
          : (freshUser.role === 'admin' ? ALL_APP_ICON_IDS : []),
        allowedAgentAiCategories: freshUser.allowedAgentAiCategories !== undefined
          ? freshUser.allowedAgentAiCategories
          : (freshUser.role === 'admin' ? ALL_AGENT_AI_CATEGORY_IDS : []),
        appLicenseDays: freshUser.appLicenseDays,
        appLicenseExpiresAt: freshUser.appLicenseExpiresAt,
        appLicenseSecret: freshUser.appLicenseSecret,
        appLockScope: freshUser.appLockScope,
        appUnlockCounter: freshUser.appUnlockCounter,
        allowLocalApp: freshUser.role === 'admin' ? true : freshUser.allowLocalApp !== false,
        dailyLimitMinutes: freshUser.role === 'admin' ? 0 : freshUser.dailyLimitMinutes,
      };
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(updatedSession));
      return updatedSession;
    }
    return session;
  } catch {
    return null;
  }
}

export function setCurrentSession(user: AuthUser | null): void {
  if (!user) {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    return;
  }
  const sessionUser: CurrentUserSession = {
    id: user.id,
    username: user.username,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    createdAt: user.createdAt,
    lastLogin: new Date().toISOString(),
    hasAcceptedAgreements: user.role === 'admin' ? true : Boolean(user.hasAcceptedAgreements),
    acceptedAgreementsTimestamp: user.acceptedAgreementsTimestamp,
    allowedIcons: user.allowedIcons ?? ALL_APP_ICON_IDS,
    allowedAgentAiCategories: user.allowedAgentAiCategories ?? ALL_AGENT_AI_CATEGORY_IDS,
    appLicenseDays: user.appLicenseDays,
    appLicenseExpiresAt: user.appLicenseExpiresAt,
    appLicenseSecret: user.appLicenseSecret,
    appLockScope: user.appLockScope,
    appUnlockCounter: user.appUnlockCounter,
    allowLocalApp: user.role === 'admin' ? true : user.allowLocalApp !== false,
    dailyLimitMinutes: user.role === 'admin' ? 0 : user.dailyLimitMinutes,
  };
  localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionUser));
}

export function acceptAgreementsForUser(userId: string): { success: boolean; session?: CurrentUserSession } {
  const users = getStoredUsers();
  const index = users.findIndex(u => u.id === userId);
  if (index === -1) return { success: false };

  const timestamp = new Date().toISOString();
  users[index] = {
    ...users[index],
    hasAcceptedAgreements: true,
    acceptedAgreementsTimestamp: timestamp
  };

  saveStoredUsers(users);
  setCurrentSession(users[index]);
  void syncSelfAgreementsToFirestore(userId, timestamp).catch((err) =>
    console.error('Firestore agreement sync failed:', err)
  );

  return {
    success: true,
    session: {
      id: users[index].id,
      username: users[index].username,
      name: users[index].name,
      email: users[index].email,
      role: users[index].role,
      status: users[index].status,
      createdAt: users[index].createdAt,
      lastLogin: users[index].lastLogin,
      hasAcceptedAgreements: true,
      acceptedAgreementsTimestamp: timestamp,
      allowedIcons: users[index].allowedIcons ?? ALL_APP_ICON_IDS,
      allowedAgentAiCategories: users[index].allowedAgentAiCategories ?? ALL_AGENT_AI_CATEGORY_IDS,
      appLicenseDays: users[index].appLicenseDays,
      appLicenseExpiresAt: users[index].appLicenseExpiresAt,
      appLicenseSecret: users[index].appLicenseSecret,
      appLockScope: users[index].appLockScope,
      appUnlockCounter: users[index].appUnlockCounter,
      allowLocalApp: users[index].role === 'admin' ? true : users[index].allowLocalApp !== false,
      dailyLimitMinutes: users[index].role === 'admin' ? 0 : users[index].dailyLimitMinutes,
    }
  };
}

export async function registerInitialAdmin(params: {
  username: string;
  password: string;
  name?: string;
  email?: string;
}): Promise<{ success: boolean; message?: string; user?: CurrentUserSession }> {
  const existingUsers = getStoredUsers();
  if (existingUsers.length > 0) {
    return {
      success: false,
      message: 'Esiste già almeno un account configurato. Accedi con username e password.',
    };
  }

  const username = params.username.trim();
  const cleanPassword = params.password;
  if (!username || username.length < 2) {
    return { success: false, message: 'Lo username deve contenere almeno 2 caratteri.' };
  }
  if (!cleanPassword || cleanPassword.length < 6) {
    return { success: false, message: 'La password iniziale deve contenere almeno 6 caratteri.' };
  }

  const { passwordHash, passwordSalt } = await hashPasswordWithSalt(cleanPassword);
  const nowIso = new Date().toISOString();
  const newAdmin: AuthUser = {
    id: `usr_admin_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    username,
    password: '',
    passwordHash,
    passwordSalt,
    hasCloudPassword: true,
    name: (params.name || '').trim() || 'Amministratore',
    email: ((params.email || '').trim() || `${username}@sparkquantum.internal`).toLowerCase(),
    role: 'admin',
    status: 'active',
    createdAt: nowIso,
    lastLogin: nowIso,
    hasAcceptedAgreements: true,
    allowedIcons: ALL_APP_ICON_IDS,
    allowedAgentAiCategories: ALL_AGENT_AI_CATEGORY_IDS,
    appLicenseDays: 3650,
    appLicenseExpiresAt: new Date(Date.now() + 3650 * 24 * 60 * 60 * 1000).toISOString(),
    appLicenseSecret: generateLicenseSecret(),
    appLockScope: 'downloaded_only',
    appUnlockCounter: 0,
    allowLocalApp: true,
  };

  await saveAdminCredentialPassword(newAdmin.id, cleanPassword);
  saveStoredUsers([newAdmin]);
  setCurrentSession(newAdmin);
  void ensureAnonymousFirebaseSession();
  void syncCreateOrUpdateAppUser(newAdmin).catch((err) =>
    console.error('Firestore initial admin sync failed:', err)
  );

  logUserAccess({
    userId: newAdmin.id,
    username: newAdmin.username,
    userRole: 'admin',
    type: 'login',
    actionName: 'Configurazione Iniziale Amministratore (PBKDF2-SHA512)',
    viewDetail: 'Creazione primo account amministratore locale protetto con PBKDF2-HMAC-SHA512 (600.000 iterazioni)',
    targetId: 'auth_initial_admin',
    allowedIconsSnapshot: ALL_APP_ICON_IDS,
    allowedCategoriesSnapshot: ALL_AGENT_AI_CATEGORY_IDS,
  });

  return {
    success: true,
    user: getCurrentSession() ?? undefined,
  };
}

function upsertCloudUserIntoLocal(cloudUser: AuthUser): AuthUser {
  const users = getStoredUsers();
  const norm = cloudUser.username.trim().toLowerCase();
  const idx = users.findIndex(
    (u) => u.id === cloudUser.id || u.username.trim().toLowerCase() === norm
  );
  let merged: AuthUser;
  if (idx !== -1) {
    const prev = users[idx];
    merged = {
      ...prev,
      ...cloudUser,
      name: prev.name && prev.name !== prev.username ? prev.name : cloudUser.name,
      email:
        prev.email && !prev.email.endsWith('@sparkquantum.internal')
          ? prev.email
          : cloudUser.email,
      appLicenseSecret: prev.appLicenseSecret || cloudUser.appLicenseSecret,
      password: '',
      syncedFromCloud: true,
    };
    users[idx] = merged;
  } else {
    merged = { ...cloudUser, password: '', syncedFromCloud: true };
    users.push(merged);
  }
  saveStoredUsers(users);
  return merged;
}

export async function loginUserAsync(
  usernameInput: string,
  passwordInput: string
): Promise<{ success: boolean; message?: string; user?: CurrentUserSession }> {
  const normalizedUsername = usernameInput.trim().toLowerCase();
  if (pendingHashJobs.size > 0) {
    await Promise.allSettled(Array.from(pendingHashJobs.values()));
  }

  // 1. Check Cloud Directory (/auth_directory/{lookupHash}) first for cross-host sync (AI Studio, GitHub Pages, Vercel)
  let cloudResult: Awaited<ReturnType<typeof authenticateUserViaCloudDirectory>> | null = null;
  try {
    cloudResult = await authenticateUserViaCloudDirectory(usernameInput, passwordInput);
  } catch (err) {
    console.warn('Cloud directory lookup fallback to local:', err);
  }

  if (cloudResult?.status === 'authenticated' && cloudResult.user) {
    const syncedUser = upsertCloudUserIntoLocal(cloudResult.user);
    const now = new Date().toISOString();
    syncedUser.lastLogin = now;
    setCurrentSession(syncedUser);

    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('quantum_user_permissions_updated', {
          detail: { username: syncedUser.username },
        })
      );
    }

    logUserAccess({
      userId: syncedUser.id,
      username: syncedUser.username,
      userRole: syncedUser.role,
      type: 'login',
      actionName: 'Accesso al Portale (Cloud Sync + PBKDF2-SHA512)',
      viewDetail: `Accesso sincronizzato da Cloud Firestore. Permessi attivi: ${
        syncedUser.role === 'admin'
          ? 'Amministratore Totale'
          : `${syncedUser.allowedIcons?.length ?? ALL_APP_ICON_IDS.length} Icone e ${
              syncedUser.allowedAgentAiCategories?.length ?? ALL_AGENT_AI_CATEGORY_IDS.length
            } Categorie AI`
      }`,
      targetId: 'auth_login_cloud',
      allowedIconsSnapshot: syncedUser.allowedIcons ?? (syncedUser.role === 'admin' ? ALL_APP_ICON_IDS : []),
      allowedCategoriesSnapshot: syncedUser.allowedAgentAiCategories ?? ALL_AGENT_AI_CATEGORY_IDS,
    });

    return {
      success: true,
      user: getCurrentSession() ?? undefined,
    };
  }

  if (cloudResult?.status === 'invalid_password') {
    return {
      success: false,
      message: `Password errata per l'utente "${usernameInput.trim()}". Riprova prestando attenzione a maiuscole e minuscole.`,
    };
  }

  if (cloudResult?.status === 'suspended') {
    const localUsers = getStoredUsers();
    const sIdx = localUsers.findIndex(
      (u) => u.username.trim().toLowerCase() === normalizedUsername
    );
    if (sIdx !== -1) {
      localUsers[sIdx].status = 'suspended';
      saveStoredUsers(localUsers);
    }
    return { success: false, message: "Questo account è stato sospeso dall'amministratore." };
  }

  // 2. Local fallback (offline PWA or local-only admin before Cloud connection)
  const users = getStoredUsers();
  if (users.length === 0) {
    if (cloudResult?.status === 'auth_disabled' && cloudResult.errorMessage) {
      return { success: false, message: cloudResult.errorMessage };
    }
    if (cloudResult?.status === 'not_found' && cloudResult.directoryInitialized) {
      return {
        success: false,
        message: `Username "${usernameInput.trim()}" non trovato nel database Cloud.`,
      };
    }
    return {
      success: false,
      message: 'Nessun account registrato: completa la configurazione iniziale amministratore.',
    };
  }

  const userIndex = users.findIndex(
    (u) =>
      u.username.trim().toLowerCase() === normalizedUsername ||
      (u.email && u.email.trim().toLowerCase() === normalizedUsername)
  );

  if (userIndex === -1) {
    if (cloudResult?.status === 'auth_disabled' && cloudResult.errorMessage) {
      return { success: false, message: cloudResult.errorMessage };
    }
    if (cloudResult?.status === 'not_found' && cloudResult.directoryInitialized) {
      return {
        success: false,
        message: `Username "${usernameInput.trim()}" non trovato nel database Cloud.`,
      };
    }
    return {
      success: false,
      message: `Username "${usernameInput.trim()}" non trovato nel sistema.`,
    };
  }

  const user = users[userIndex];
  if (cloudResult?.status === 'not_found' && cloudResult.directoryInitialized && user.syncedFromCloud) {
    // Account was deleted from Cloud Firestore
    const pruned = users.filter((_, i) => i !== userIndex);
    saveStoredUsers(pruned);
    return {
      success: false,
      message: `L'account "${usernameInput.trim()}" non è più attivo nel Cloud.`,
    };
  }

  let verified = false;
  if (user.passwordHash && user.passwordSalt) {
    verified =
      (await verifyPasswordAgainstHash(passwordInput, user.passwordHash, user.passwordSalt)) ||
      (await verifyPasswordAgainstHash(passwordInput.trim(), user.passwordHash, user.passwordSalt));
  }

  if (!verified) {
    return {
      success: false,
      message: `Password errata per l'utente "${user.username}". Riprova prestando attenzione a maiuscole e minuscole.`,
    };
  }

  if (user.status === 'suspended') {
    return { success: false, message: "Questo account è stato sospeso dall'amministratore." };
  }

  const now = new Date().toISOString();
  users[userIndex] = { ...user, password: '', lastLogin: now };
  saveStoredUsers(users);
  setCurrentSession(users[userIndex]);
  void ensureAnonymousFirebaseSession();

  logUserAccess({
    userId: user.id,
    username: user.username,
    userRole: user.role,
    type: 'login',
    actionName: 'Accesso al Portale (PBKDF2-SHA512 Verificato)',
    viewDetail: `Accesso autorizzato alla piattaforma. Permessi attivi: ${
      user.role === 'admin'
        ? 'Amministratore Totale'
        : `${user.allowedIcons?.length ?? ALL_APP_ICON_IDS.length} Icone e ${user.allowedAgentAiCategories?.length ?? ALL_AGENT_AI_CATEGORY_IDS.length} Categorie AI`
    }`,
    targetId: 'auth_login',
    allowedIconsSnapshot: user.allowedIcons ?? (user.role === 'admin' ? ALL_APP_ICON_IDS : []),
    allowedCategoriesSnapshot: user.allowedAgentAiCategories ?? ALL_AGENT_AI_CATEGORY_IDS,
  });

  return {
    success: true,
    user: {
      id: user.id,
      username: user.username,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      createdAt: user.createdAt,
      lastLogin: now,
      hasAcceptedAgreements: user.role === 'admin' ? true : Boolean(user.hasAcceptedAgreements),
      acceptedAgreementsTimestamp: user.acceptedAgreementsTimestamp,
      allowedIcons: user.allowedIcons ?? ALL_APP_ICON_IDS,
      allowedAgentAiCategories: user.allowedAgentAiCategories ?? ALL_AGENT_AI_CATEGORY_IDS,
      appLicenseDays: user.appLicenseDays,
      appLicenseExpiresAt: user.appLicenseExpiresAt,
      appLicenseSecret: user.appLicenseSecret,
      appLockScope: user.appLockScope,
      appUnlockCounter: user.appUnlockCounter,
      allowLocalApp: user.role === 'admin' ? true : user.allowLocalApp !== false,
      dailyLimitMinutes: user.role === 'admin' ? 0 : user.dailyLimitMinutes,
    },
  };
}

export async function loginWithGoogle(): Promise<{
  success: boolean;
  message?: string;
  user?: CurrentUserSession;
}> {
  const res = await signInWithGoogleAndResolveUser();
  if (!res.success || !res.session || !res.matchedUser) {
    return { success: false, message: res.message };
  }

  // Merge user into local directory so permission guards & modals work seamlessly
  const users = getStoredUsers();
  const idx = users.findIndex(
    (u) =>
      u.id === res.matchedUser!.id ||
      u.email.trim().toLowerCase() === res.matchedUser!.email.trim().toLowerCase()
  );
  if (idx !== -1) {
    users[idx] = {
      ...users[idx],
      ...res.matchedUser,
      password: users[idx].password || '',
    };
  } else {
    users.push(res.matchedUser);
  }
  saveStoredUsers(users);
  setCurrentSession(res.matchedUser);

  logUserAccess({
    userId: res.session.id,
    username: res.session.username,
    userRole: res.session.role,
    type: 'login',
    actionName: 'Accesso Google + Cloud Firestore',
    viewDetail: `Autenticazione Google verificata (${res.session.email}). Ruolo: ${res.session.role.toUpperCase()}`,
    targetId: 'auth_google_login',
    allowedIconsSnapshot: res.session.allowedIcons ?? [],
    allowedCategoriesSnapshot: res.session.allowedAgentAiCategories ?? [],
  });

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('quantum_user_permissions_updated', { detail: { username: res.session.username } })
    );
  }

  return { success: true, user: res.session };
}

export async function connectAdminCloudSync(): Promise<{
  success: boolean;
  message: string;
  syncedCount?: number;
  session?: CurrentUserSession;
}> {
  const preUsers = getStoredUsers();
  const googleRes = await loginWithGoogle();
  if (!googleRes.success) {
    return {
      success: false,
      message: googleRes.message || 'Accesso Google Admin non completato.',
    };
  }

  if (!isFirebaseAdminActive()) {
    return {
      success: false,
      message: 'Solo l\'account Google amministratore autorizzato può attivare la sincronizzazione Cloud.',
    };
  }

  try {
    const mergedMap = new Map<string, AuthUser>();
    for (const u of [...preUsers, ...getStoredUsers()]) {
      if (u.username && u.username.trim().length >= 2) {
        const existing = mergedMap.get(u.id);
        mergedMap.set(
          u.id,
          existing
            ? {
                ...existing,
                ...u,
                passwordHash: u.passwordHash || existing.passwordHash,
                passwordSalt: u.passwordSalt || existing.passwordSalt,
                hasCloudPassword: Boolean(u.hasCloudPassword || existing.hasCloudPassword),
                name: u.name && u.name !== u.username ? u.name : existing.name,
                email:
                  u.email && !u.email.endsWith('@sparkquantum.internal') ? u.email : existing.email,
              }
            : u
        );
      }
    }
    const mergedList = Array.from(mergedMap.values());
    saveStoredUsers(mergedList);
    const { syncedCount } = await syncAllLocalUsersToCloud(mergedList);
    if (syncedCount > 0) {
      saveStoredUsers(
        getStoredUsers().map((u) =>
          u.passwordHash && u.passwordSalt ? { ...u, syncedFromCloud: true } : u
        )
      );
    }
    return {
      success: true,
      syncedCount,
      session: googleRes.user,
      message: `Cloud Firestore connesso! ${syncedCount} utenti sincronizzati e disponibili su AI Studio, GitHub Pages e Vercel.`,
    };
  } catch (err: any) {
    return {
      success: false,
      message: err?.message || 'Errore durante la sincronizzazione iniziale degli utenti su Firestore.',
    };
  }
}

export async function forceSyncLocalUsersToCloud(): Promise<{
  success: boolean;
  message: string;
  syncedCount?: number;
}> {
  if (!isFirebaseAdminActive()) {
    return {
      success: false,
      message: 'Connetti prima l\'account Admin Google per sincronizzare su Cloud Firestore.',
    };
  }
  try {
    const { syncedCount } = await syncAllLocalUsersToCloud(getStoredUsers());
    if (syncedCount > 0) {
      saveStoredUsers(
        getStoredUsers().map((u) =>
          u.passwordHash && u.passwordSalt ? { ...u, syncedFromCloud: true } : u
        )
      );
    }
    return {
      success: true,
      syncedCount,
      message: `Sincronizzati ${syncedCount} utenti nel Cloud (attivi su AI Studio, GitHub Pages e Vercel).`,
    };
  } catch (err: any) {
    return {
      success: false,
      message: err?.message || 'Errore durante la sincronizzazione su Cloud Firestore.',
    };
  }
}

export function logoutUser(): void {
  const session = getCurrentSession();
  localStorage.removeItem(SESSION_STORAGE_KEY);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('quantum_session_logout'));
  }
  if (session) {
    const currentLogs = getStoredUserAccessLogs();
    const nowIso = new Date().toISOString();
    const newLog: UserAccessLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      userId: session.id,
      username: session.username,
      userRole: session.role,
      timestamp: nowIso,
      type: 'logout',
      actionName: 'Disconnessione Utente (Logout)',
      viewDetail: 'Chiusura sessione di lavoro e disconnessione dalla piattaforma',
      targetId: 'auth_logout',
      ipAddress:
        typeof window !== 'undefined' && window.location.hostname === 'localhost'
          ? '127.0.0.1 (Locale)'
          : 'Client Web Autenticato',
      deviceInfo:
        typeof navigator !== 'undefined' ? `${navigator.userAgent.slice(0, 45)}...` : 'Browser Web',
    };
    saveStoredUserAccessLogs([newLog, ...currentLogs]);
    void syncCreateAccessLog(newLog)
      .catch(() => {})
      .finally(() => {
        void firebaseSignOut();
      });
  } else {
    void firebaseSignOut();
  }
}

export function createNewUser(
  currentUserRole: UserRole,
  data: {
    username: string;
    password: string;
    name: string;
    email: string;
    role: UserRole;
    status: UserStatus;
    allowedIcons?: string[];
    allowedAgentAiCategories?: string[];
    appLicenseDays?: number;
    appLockScope?: AppLockScope;
    allowLocalApp?: boolean;
    dailyLimitMinutes?: number;
  },
  options?: { skipBackgroundSync?: boolean }
): { success: boolean; message: string; user?: AuthUser } {
  if (currentUserRole !== 'admin') {
    return { success: false, message: 'Solo gli amministratori possono creare nuovi utenti.' };
  }

  const username = data.username.trim();
  if (!username || username.length < 2) {
    return { success: false, message: 'Lo username deve contenere almeno 2 caratteri.' };
  }

  const cleanPassword = data.password.trim();
  if (!cleanPassword || cleanPassword.length < 3) {
    return { success: false, message: 'La password deve contenere almeno 3 caratteri.' };
  }

  const allowLocalApp = data.role === 'admin' ? true : data.allowLocalApp !== false;
  const rawLicenseDays =
    typeof data.appLicenseDays === 'number' && Number.isFinite(data.appLicenseDays)
      ? Math.max(0, Math.min(3650, Math.round(data.appLicenseDays)))
      : 30;
  const licenseDays = allowLocalApp ? rawLicenseDays : 0;
  const lockScope: AppLockScope = data.appLockScope === 'always' ? 'always' : 'downloaded_only';
  const dailyLimitMinutes =
    data.role === 'admin'
      ? 0
      : typeof data.dailyLimitMinutes === 'number' && Number.isFinite(data.dailyLimitMinutes)
      ? Math.max(0, Math.min(1440, Math.round(data.dailyLimitMinutes)))
      : 60;
  const licenseExpiresAt =
    licenseDays === 0
      ? new Date(Date.now() - 1000).toISOString()
      : new Date(Date.now() + licenseDays * 24 * 60 * 60 * 1000).toISOString();

  const users = getStoredUsers();
  const existingIndex = users.findIndex(u => u.username.trim().toLowerCase() === username.toLowerCase());
  
  if (existingIndex !== -1) {
    // If user already exists, update attributes and hash new password with PBKDF2-SHA512
    const targetId = users[existingIndex].id;
    users[existingIndex] = {
      ...users[existingIndex],
      username,
      password: '',
      hasCloudPassword: true,
      name: data.name.trim() || users[existingIndex].name,
      email: data.email.trim() || users[existingIndex].email,
      role: data.role,
      status: data.status,
      hasAcceptedAgreements: data.role === 'admin' ? true : (users[existingIndex].hasAcceptedAgreements ?? false),
      allowedIcons: data.allowedIcons !== undefined
        ? data.allowedIcons
        : (data.role === 'admin' ? ALL_APP_ICON_IDS : []),
      allowedAgentAiCategories: data.allowedAgentAiCategories !== undefined
        ? data.allowedAgentAiCategories
        : (data.role === 'admin' ? ALL_AGENT_AI_CATEGORY_IDS : ALL_AGENT_AI_CATEGORY_IDS),
      appLicenseDays: !allowLocalApp ? 0 : (data.appLicenseDays !== undefined ? licenseDays : (users[existingIndex].appLicenseDays ?? 30)),
      appLicenseExpiresAt: !allowLocalApp ? licenseExpiresAt : (data.appLicenseDays !== undefined ? licenseExpiresAt : (users[existingIndex].appLicenseExpiresAt ?? licenseExpiresAt)),
      appLicenseSecret: users[existingIndex].appLicenseSecret || generateLicenseSecret(),
      appLockScope: data.appLockScope ?? users[existingIndex].appLockScope ?? 'downloaded_only',
      appUnlockCounter: users[existingIndex].appUnlockCounter ?? 0,
      allowLocalApp,
      dailyLimitMinutes: data.role === 'admin' ? 0 : (data.dailyLimitMinutes !== undefined ? dailyLimitMinutes : (users[existingIndex].dailyLimitMinutes ?? 60)),
    };
    saveStoredUsers(users);
    const updateJob = hashPasswordWithSalt(cleanPassword)
      .then(async ({ passwordHash, passwordSalt }) => {
        await saveAdminCredentialPassword(targetId, cleanPassword);
        const latestUsers = getStoredUsers();
        const idx = latestUsers.findIndex((u) => u.id === targetId);
        if (idx !== -1) {
          latestUsers[idx].password = '';
          latestUsers[idx].passwordHash = passwordHash;
          latestUsers[idx].passwordSalt = passwordSalt;
          latestUsers[idx].hasCloudPassword = true;
          saveStoredUsers(latestUsers);
          if (!options?.skipBackgroundSync) {
            void syncCreateOrUpdateAppUser(latestUsers[idx]).catch((err) =>
              console.error('Firestore user update sync failed:', err)
            );
          }
        }
      })
      .finally(() => {
        pendingHashJobs.delete(targetId);
      });
    pendingHashJobs.set(targetId, updateJob);

    const session = getCurrentSession();
    if (session && (session.id === targetId || session.username.trim().toLowerCase() === username.toLowerCase())) {
      setCurrentSession(users[existingIndex]);
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('quantum_user_permissions_updated', { detail: { username } }));
    }

    return { success: true, message: `Utente "${username}" già presente: credenziali PBKDF2 e permessi aggiornati!`, user: users[existingIndex] };
  }

  const newUser: AuthUser = {
    id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    username,
    password: '',
    hasCloudPassword: true,
    syncedFromCloud: false,
    name: data.name.trim() || username,
    email: (data.email.trim() || `${username}@sparkquantum.internal`).toLowerCase(),
    role: data.role,
    status: data.status,
    createdAt: new Date().toISOString(),
    hasAcceptedAgreements: data.role === 'admin',
    allowedIcons: data.allowedIcons !== undefined
      ? data.allowedIcons
      : (data.role === 'admin' ? ALL_APP_ICON_IDS : []),
    allowedAgentAiCategories: data.allowedAgentAiCategories !== undefined
      ? data.allowedAgentAiCategories
      : (data.role === 'admin' ? ALL_AGENT_AI_CATEGORY_IDS : ALL_AGENT_AI_CATEGORY_IDS),
    appLicenseDays: licenseDays,
    appLicenseExpiresAt: licenseExpiresAt,
    appLicenseSecret: generateLicenseSecret(),
    appLockScope: lockScope,
    appUnlockCounter: 0,
    allowLocalApp,
    dailyLimitMinutes,
  };

  users.push(newUser);
  saveStoredUsers(users);
  const hashJob = hashPasswordWithSalt(cleanPassword)
    .then(async ({ passwordHash, passwordSalt }) => {
      await saveAdminCredentialPassword(newUser.id, cleanPassword);
      const latestUsers = getStoredUsers();
      const idx = latestUsers.findIndex((u) => u.id === newUser.id);
      if (idx !== -1) {
        latestUsers[idx].password = '';
        latestUsers[idx].passwordHash = passwordHash;
        latestUsers[idx].passwordSalt = passwordSalt;
        latestUsers[idx].hasCloudPassword = true;
        saveStoredUsers(latestUsers);
      }
      if (!options?.skipBackgroundSync) {
        void syncCreateOrUpdateAppUser({ ...newUser, passwordHash, passwordSalt, hasCloudPassword: true }).catch(
          (err) => console.error('Firestore new user sync failed:', err)
        );
      }
    })
    .finally(() => {
      pendingHashJobs.delete(newUser.id);
    });
  pendingHashJobs.set(newUser.id, hashJob);

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('quantum_user_permissions_updated', { detail: { username } }));
  }

  return { success: true, message: `Utente ${username} creato con successo.`, user: newUser };
}

export async function createNewUserAsync(
  currentUserRole: UserRole,
  data: {
    username: string;
    password: string;
    name: string;
    email: string;
    role: UserRole;
    status: UserStatus;
    allowedIcons?: string[];
    allowedAgentAiCategories?: string[];
    appLicenseDays?: number;
    appLockScope?: AppLockScope;
    allowLocalApp?: boolean;
    dailyLimitMinutes?: number;
  }
): Promise<{ success: boolean; message: string; user?: AuthUser; syncedToCloud?: boolean }> {
  const res = createNewUser(currentUserRole, data, { skipBackgroundSync: true });
  if (!res.success || !res.user) {
    return res;
  }

  const job = pendingHashJobs.get(res.user.id);
  if (job) {
    await Promise.allSettled([job]);
  }

  const latestUser =
    getStoredUsers().find((u) => u.id === res.user!.id) || res.user;

  if (isFirebaseAdminActive()) {
    try {
      const synced = await syncCreateOrUpdateAppUser(latestUser);
      if (synced) {
        const currentList = getStoredUsers();
        const uIdx = currentList.findIndex((u) => u.id === latestUser.id);
        if (uIdx !== -1) {
          currentList[uIdx].syncedFromCloud = true;
          saveStoredUsers(currentList);
        }
      }
      return {
        success: true,
        syncedToCloud: synced,
        user: latestUser,
        message: synced
          ? `Utente "${latestUser.username}" salvato e sincronizzato su Cloud Firestore (AI Studio, GitHub Pages e Vercel).`
          : res.message,
      };
    } catch (err: any) {
      return {
        success: true,
        syncedToCloud: false,
        user: latestUser,
        message: `Utente "${latestUser.username}" salvato in locale, ma la sincronizzazione Cloud ha riportato: ${err?.message || 'errore Firestore'}.`,
      };
    }
  }

  return {
    success: true,
    syncedToCloud: false,
    user: latestUser,
    message: `Utente "${latestUser.username}" salvato SOLO IN LOCALE (non ancora visibile su Vercel o GitHub): clicca "Connetti Cloud Admin (Google)" in alto per sincronizzarlo.`,
  };
}

export function updateExistingUser(
  currentUserRole: UserRole,
  userId: string,
  updates: Partial<Omit<AuthUser, 'id' | 'createdAt'>>,
  options?: { skipBackgroundSync?: boolean }
): { success: boolean; message: string } {
  if (currentUserRole !== 'admin') {
    return { success: false, message: 'Solo gli amministratori possono modificare gli utenti.' };
  }

  const users = getStoredUsers();
  const index = users.findIndex(u => u.id === userId);
  if (index === -1) {
    return { success: false, message: 'Utente non trovato.' };
  }

  // Check username uniqueness if changed
  if (updates.username) {
    const usernameConflict = users.some(
      u => u.id !== userId && u.username.toLowerCase() === updates.username!.trim().toLowerCase()
    );
    if (usernameConflict) {
      return { success: false, message: `Lo username "${updates.username}" è già in uso.` };
    }
  }

  const prev = users[index];
  const newRole = updates.role ?? prev.role;
  const resolvedAllowLocalApp =
    newRole === 'admin'
      ? true
      : updates.allowLocalApp !== undefined
      ? updates.allowLocalApp
      : prev.allowLocalApp !== false;

  let nextLicenseDays =
    updates.appLicenseDays !== undefined
      ? Math.max(0, Math.min(3650, Math.round(updates.appLicenseDays)))
      : prev.appLicenseDays ?? 30;
  let nextLicenseExpiresAt = updates.appLicenseExpiresAt ?? prev.appLicenseExpiresAt;
  let nextUnlockCounter = updates.appUnlockCounter ?? prev.appUnlockCounter ?? 0;

  if (newRole !== 'admin') {
    if (!resolvedAllowLocalApp) {
      nextLicenseDays = 0;
      nextLicenseExpiresAt = new Date(Date.now() - 1000).toISOString();
      if (prev.allowLocalApp !== false) {
        nextUnlockCounter = nextUnlockCounter + 1;
        clearLocalUnlockForUser(userId);
      }
    } else if (
      updates.allowLocalApp === true &&
      prev.allowLocalApp === false
    ) {
      nextLicenseDays = nextLicenseDays > 0 ? nextLicenseDays : 30;
      nextLicenseExpiresAt = new Date(Date.now() + nextLicenseDays * 24 * 60 * 60 * 1000).toISOString();
    } else if (updates.appLicenseDays !== undefined && updates.appLicenseExpiresAt === undefined) {
      nextLicenseExpiresAt =
        nextLicenseDays === 0
          ? new Date(Date.now() - 1000).toISOString()
          : new Date(Date.now() + nextLicenseDays * 24 * 60 * 60 * 1000).toISOString();
      if (nextLicenseDays === 0 && (prev.appLicenseDays ?? 0) > 0) {
        nextUnlockCounter = nextUnlockCounter + 1;
        clearLocalUnlockForUser(userId);
      }
    }
  }

  const changedPlainPassword =
    updates.password && updates.password.trim().length >= 3 ? updates.password.trim() : undefined;

  users[index] = {
    ...prev,
    ...updates,
    username: updates.username ? updates.username.trim() : prev.username,
    name: updates.name ? updates.name.trim() : prev.name,
    email: updates.email ? updates.email.trim() : prev.email,
    password: '',
    allowedIcons: updates.allowedIcons !== undefined
      ? updates.allowedIcons
      : (prev.allowedIcons !== undefined ? prev.allowedIcons : (newRole === 'admin' ? ALL_APP_ICON_IDS : [])),
    allowedAgentAiCategories: updates.allowedAgentAiCategories !== undefined
      ? updates.allowedAgentAiCategories
      : (prev.allowedAgentAiCategories !== undefined ? prev.allowedAgentAiCategories : (newRole === 'admin' ? ALL_AGENT_AI_CATEGORY_IDS : ALL_AGENT_AI_CATEGORY_IDS)),
    allowLocalApp: resolvedAllowLocalApp,
    dailyLimitMinutes:
      newRole === 'admin'
        ? 0
        : updates.dailyLimitMinutes !== undefined
        ? Math.max(0, Math.min(1440, Math.round(updates.dailyLimitMinutes)))
        : prev.dailyLimitMinutes,
    appLicenseDays: nextLicenseDays,
    appLicenseExpiresAt: nextLicenseExpiresAt,
    appLicenseSecret: prev.appLicenseSecret || generateLicenseSecret(),
    appLockScope: updates.appLockScope ?? prev.appLockScope ?? 'downloaded_only',
    appUnlockCounter: nextUnlockCounter,
  };

  saveStoredUsers(users);
  if (changedPlainPassword) {
    const updatePwJob = hashPasswordWithSalt(changedPlainPassword)
      .then(async ({ passwordHash, passwordSalt }) => {
        await saveAdminCredentialPassword(userId, changedPlainPassword);
        const latest = getStoredUsers();
        const idx = latest.findIndex((u) => u.id === userId);
        if (idx !== -1) {
          latest[idx].password = '';
          latest[idx].passwordHash = passwordHash;
          latest[idx].passwordSalt = passwordSalt;
          latest[idx].hasCloudPassword = true;
          saveStoredUsers(latest);
          if (!options?.skipBackgroundSync) {
            void syncCreateOrUpdateAppUser(latest[idx], undefined, prev.username).catch((err) =>
              console.error('Firestore updateExistingUser sync failed:', err)
            );
          }
        }
      })
      .finally(() => {
        pendingHashJobs.delete(userId);
      });
    pendingHashJobs.set(userId, updatePwJob);
  } else if (!options?.skipBackgroundSync) {
    void syncCreateOrUpdateAppUser(users[index], undefined, prev.username).catch((err) =>
      console.error('Firestore updateExistingUser sync failed:', err)
    );
  }

  // If the updated user is the current logged-in user, refresh session
  const session = getCurrentSession();
  if (session && (session.id === userId || session.username.trim().toLowerCase() === users[index].username.trim().toLowerCase())) {
    setCurrentSession(users[index]);
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('quantum_user_permissions_updated', { detail: { username: users[index].username } }));
  }

  return { success: true, message: 'Utente aggiornato con successo.' };
}

export async function updateExistingUserAsync(
  currentUserRole: UserRole,
  userId: string,
  updates: Partial<Omit<AuthUser, 'id' | 'createdAt'>>,
  previousUsername?: string
): Promise<{ success: boolean; message: string; syncedToCloud?: boolean }> {
  const res = updateExistingUser(currentUserRole, userId, updates, { skipBackgroundSync: true });
  if (!res.success) return res;

  const job = pendingHashJobs.get(userId);
  if (job) {
    await Promise.allSettled([job]);
  }

  const latestUser = getStoredUsers().find((u) => u.id === userId);
  if (latestUser && isFirebaseAdminActive()) {
    try {
      const synced = await syncCreateOrUpdateAppUser(latestUser, undefined, previousUsername);
      if (synced) {
        const currentList = getStoredUsers();
        const uIdx = currentList.findIndex((u) => u.id === userId);
        if (uIdx !== -1) {
          currentList[uIdx].syncedFromCloud = true;
          saveStoredUsers(currentList);
        }
      }
      return {
        success: true,
        syncedToCloud: synced,
        message: synced
          ? `Utente "${latestUser.username}" aggiornato e sincronizzato su Cloud Firestore.`
          : res.message,
      };
    } catch (err: any) {
      return {
        success: true,
        syncedToCloud: false,
        message: `Modifica salvata in locale, ma errore sync Cloud: ${err?.message || 'errore Firestore'}.`,
      };
    }
  }

  return {
    success: true,
    syncedToCloud: false,
    message: `Utente aggiornato SOLO IN LOCALE: clicca "Connetti Cloud Admin (Google)" per propagare su Vercel e GitHub.`,
  };
}

export function isIconAllowedForUser(user: CurrentUserSession | AuthUser | null, iconId: string): boolean {
  if (!user) return false;
  // Admins always have access to all icons
  if (user.role === 'admin') return true;

  // Always consult stored users to get the live, updated permissions
  try {
    const storedUsers = getStoredUsers();
    const freshUser = storedUsers.find(
      u => u.id === user.id || (u.username && user.username && u.username.trim().toLowerCase() === user.username.trim().toLowerCase())
    );
    if (freshUser) {
      if (freshUser.role === 'admin') return true;
      if (freshUser.allowedIcons !== undefined) {
        const allowed = freshUser.allowedIcons;
        if (allowed.includes(iconId)) return true;
        if (['pqc_locker', 'pqc_keygen', 'pqc_chat', 'pqc_cbom'].includes(iconId)) {
          return allowed.includes('pqc_group');
        }
        return false;
      }
    }
  } catch {
    // fallback to provided user object
  }

  // If allowedIcons is not defined on user, default to false (restrict by default)
  if (!user.allowedIcons || !Array.isArray(user.allowedIcons)) return false;
  if (user.allowedIcons.includes(iconId)) return true;
  if (['pqc_locker', 'pqc_keygen', 'pqc_chat', 'pqc_cbom'].includes(iconId)) {
    return user.allowedIcons.includes('pqc_group');
  }
  return false;
}

export function isAgentAiCategoryAllowedForUser(
  user: CurrentUserSession | AuthUser | null, 
  categoryId: string
): boolean {
  if (!user) return false;
  // Admins always have access to all Agent AI categories
  if (user.role === 'admin') return true;

  // Always consult stored users to get the live, updated permissions
  try {
    const storedUsers = getStoredUsers();
    const freshUser = storedUsers.find(
      u => u.id === user.id || (u.username && user.username && u.username.trim().toLowerCase() === user.username.trim().toLowerCase())
    );
    if (freshUser) {
      if (freshUser.role === 'admin') return true;
      if (freshUser.allowedAgentAiCategories !== undefined) {
        return freshUser.allowedAgentAiCategories.includes(categoryId);
      }
    }
  } catch {
    // fallback to provided user object
  }

  if (!user.allowedAgentAiCategories || !Array.isArray(user.allowedAgentAiCategories)) return false;
  return user.allowedAgentAiCategories.includes(categoryId);
}

export function updateUserIconPermissions(
  currentUserRole: UserRole,
  targetUserId: string,
  allowedIcons: string[]
): { success: boolean; message: string } {
  if (currentUserRole !== 'admin') {
    return { success: false, message: 'Solo gli amministratori possono gestire i permessi delle icone.' };
  }

  const users = getStoredUsers();
  const index = users.findIndex(u => u.id === targetUserId);
  if (index === -1) {
    return { success: false, message: 'Utente non trovato.' };
  }

  users[index].allowedIcons = allowedIcons;
  saveStoredUsers(users);
  void syncCreateOrUpdateAppUser(users[index]).catch((err) =>
    console.error('Firestore icon permissions sync failed:', err)
  );

  // If target is current user or session matches username, update session
  const session = getCurrentSession();
  if (session && (session.id === targetUserId || (session.username && users[index].username && session.username.trim().toLowerCase() === users[index].username.trim().toLowerCase()))) {
    setCurrentSession(users[index]);
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('quantum_user_permissions_updated', { detail: { username: users[index].username } }));
  }

  return { success: true, message: 'Permessi icone aggiornati con successo.' };
}

export function updateUserAgentAiCategoryPermissions(
  currentUserRole: UserRole,
  targetUserId: string,
  allowedCategories: string[]
): { success: boolean; message: string } {
  if (currentUserRole !== 'admin') {
    return { success: false, message: 'Solo gli amministratori possono gestire i permessi delle categorie.' };
  }

  const users = getStoredUsers();
  const index = users.findIndex(u => u.id === targetUserId);
  if (index === -1) {
    return { success: false, message: 'Utente non trovato.' };
  }

  users[index].allowedAgentAiCategories = allowedCategories;
  saveStoredUsers(users);
  void syncCreateOrUpdateAppUser(users[index]).catch((err) =>
    console.error('Firestore category permissions sync failed:', err)
  );

  // If target is current user or session matches username, update session
  const session = getCurrentSession();
  if (session && (session.id === targetUserId || (session.username && users[index].username && session.username.trim().toLowerCase() === users[index].username.trim().toLowerCase()))) {
    setCurrentSession(users[index]);
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('quantum_user_permissions_updated', { detail: { username: users[index].username } }));
  }

  return { success: true, message: 'Permessi categorie Agent AI aggiornati con successo.' };
}

export function updateUserAppLicense(
  currentUserRole: UserRole,
  targetUserId: string,
  params: {
    days: number;
    scope: AppLockScope;
    action: 'unlock_online' | 'lock_and_revoke' | 'save_settings';
  }
): { success: boolean; message: string; user?: AuthUser } {
  if (currentUserRole !== 'admin') {
    return { success: false, message: 'Solo gli amministratori possono gestire la licenza e il blocco app.' };
  }

  const users = getStoredUsers();
  const index = users.findIndex((u) => u.id === targetUserId);
  if (index === -1) {
    return { success: false, message: 'Utente non trovato.' };
  }

  const target = users[index];
  const safeDays = Math.max(0, Math.min(3650, Math.round(params.days)));
  const currentCounter = Math.max(0, Math.round(target.appUnlockCounter ?? 0));
  const secret = target.appLicenseSecret || generateLicenseSecret();

  let nextExpiresAt = target.appLicenseExpiresAt;
  let nextDays = safeDays;
  let nextCounter = currentCounter;
  let nextAllowLocalApp = target.role === 'admin' ? true : target.allowLocalApp !== false;

  if (params.action === 'lock_and_revoke' || safeDays === 0) {
    nextDays = 0;
    nextExpiresAt = new Date(Date.now() - 1000).toISOString();
    nextCounter = currentCounter + 1;
    nextAllowLocalApp = target.role === 'admin' ? true : false;
    clearLocalUnlockForUser(targetUserId);
  } else if (params.action === 'unlock_online') {
    nextExpiresAt = new Date(Date.now() + safeDays * 24 * 60 * 60 * 1000).toISOString();
    nextAllowLocalApp = true;
  } else {
    // save_settings: update configured days and expiresAt proportionally if already missing
    if (!nextExpiresAt) {
      nextExpiresAt = new Date(Date.now() + safeDays * 24 * 60 * 60 * 1000).toISOString();
    }
  }

  users[index] = {
    ...target,
    appLicenseDays: nextDays,
    appLicenseExpiresAt: nextExpiresAt,
    appLicenseSecret: secret,
    appLockScope: params.scope,
    appUnlockCounter: nextCounter,
    allowLocalApp: nextAllowLocalApp,
  };

  saveStoredUsers(users);
  void syncCreateOrUpdateAppUser(users[index]).catch((err) =>
    console.error('Firestore license sync failed:', err)
  );

  const session = getCurrentSession();
  if (
    session &&
    (session.id === targetUserId ||
      (session.username &&
        users[index].username &&
        session.username.trim().toLowerCase() === users[index].username.trim().toLowerCase()))
  ) {
    setCurrentSession(users[index]);
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('quantum_user_permissions_updated', { detail: { username: users[index].username } })
    );
  }

  const msg =
    params.action === 'lock_and_revoke' || nextDays === 0
      ? `App locale disabilitata e bloccata per @${users[index].username}. I codici precedenti sono stati revocati.`
      : params.action === 'unlock_online'
      ? `App locale abilitata e licenza di @${users[index].username} estesa per ${nextDays} giorni.`
      : `Impostazioni licenza (${nextDays} gg) aggiornate per @${users[index].username}.`;

  return { success: true, message: msg, user: users[index] };
}

export function toggleUserLocalAppAccess(
  currentUserRole: UserRole,
  targetUserId: string,
  enabled: boolean,
  daysIfEnabling = 30,
  scope?: AppLockScope
): { success: boolean; message: string; user?: AuthUser } {
  if (currentUserRole !== 'admin') {
    return { success: false, message: 'Solo gli amministratori possono abilitare o disabilitare l\'app locale.' };
  }

  const users = getStoredUsers();
  const index = users.findIndex((u) => u.id === targetUserId);
  if (index === -1) {
    return { success: false, message: 'Utente non trovato.' };
  }

  const target = users[index];
  if (target.role === 'admin') {
    return { success: false, message: 'Gli account Amministratore hanno sempre accesso abilitato.' };
  }

  const resolvedScope: AppLockScope = scope ?? (target.appLockScope === 'always' ? 'always' : 'downloaded_only');
  const secret = target.appLicenseSecret || generateLicenseSecret();
  const currentCounter = Math.max(0, Math.round(target.appUnlockCounter ?? 0));

  if (!enabled) {
    users[index] = {
      ...target,
      allowLocalApp: false,
      appLicenseDays: 0,
      appLicenseExpiresAt: new Date(Date.now() - 1000).toISOString(),
      appLicenseSecret: secret,
      appLockScope: resolvedScope,
      appUnlockCounter: currentCounter + 1,
    };
    clearLocalUnlockForUser(targetUserId);
  } else {
    const safeDays = Math.max(1, Math.min(3650, Math.round(
      target.appLicenseDays && target.appLicenseDays > 0 ? target.appLicenseDays : daysIfEnabling
    )));
    users[index] = {
      ...target,
      allowLocalApp: true,
      appLicenseDays: safeDays,
      appLicenseExpiresAt: new Date(Date.now() + safeDays * 24 * 60 * 60 * 1000).toISOString(),
      appLicenseSecret: secret,
      appLockScope: resolvedScope,
      appUnlockCounter: currentCounter,
    };
  }

  saveStoredUsers(users);
  void syncCreateOrUpdateAppUser(users[index]).catch((err) =>
    console.error('Firestore local app toggle sync failed:', err)
  );

  const session = getCurrentSession();
  if (
    session &&
    (session.id === targetUserId ||
      (session.username &&
        users[index].username &&
        session.username.trim().toLowerCase() === users[index].username.trim().toLowerCase()))
  ) {
    setCurrentSession(users[index]);
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('quantum_user_permissions_updated', { detail: { username: users[index].username } })
    );
  }

  return {
    success: true,
    user: users[index],
    message: enabled
      ? `App installabile in locale ABILITATA per @${users[index].username} (${users[index].appLicenseDays} gg).`
      : `App installabile in locale DISABILITATA e bloccata per @${users[index].username}.`,
  };
}

export async function generateUnlockKeyForUserAdmin(
  currentUserRole: UserRole,
  targetUserId: string,
  days: number,
  scope?: AppLockScope
): Promise<{ success: boolean; code?: string; message: string; user?: AuthUser }> {
  if (currentUserRole !== 'admin') {
    return { success: false, message: 'Solo gli amministratori possono generare chiavi di sblocco.' };
  }

  const safeDays = Math.max(1, Math.min(3650, Math.round(days)));
  const users = getStoredUsers();
  const index = users.findIndex((u) => u.id === targetUserId);
  if (index === -1) {
    return { success: false, message: 'Utente non trovato.' };
  }

  const target = users[index];
  if (!target.appLicenseSecret || target.allowLocalApp === false || (scope && scope !== target.appLockScope)) {
    users[index] = {
      ...target,
      allowLocalApp: true,
      appLicenseSecret: target.appLicenseSecret || generateLicenseSecret(),
      appLockScope: scope ?? target.appLockScope ?? 'downloaded_only',
      appUnlockCounter: target.appUnlockCounter ?? 0,
      appLicenseDays: target.appLicenseDays && target.appLicenseDays > 0 ? target.appLicenseDays : safeDays,
    };
    saveStoredUsers(users);
    void syncCreateOrUpdateAppUser(users[index]).catch((err) =>
      console.error('Firestore license secret sync failed:', err)
    );
  }

  const code = await generateUnlockCodeForUser(users[index], safeDays);
  return {
    success: true,
    code,
    message: `Chiave di sblocco valida ${safeDays} giorni generata per @${users[index].username}.`,
    user: users[index],
  };
}

export function getIconPermissionDetails(iconId: string): AppIconPermission | undefined {
  return ALL_APP_ICONS.find(i => i.id === iconId);
}

export function deleteExistingUser(
  currentUserRole: UserRole,
  currentUserId: string,
  userIdToDelete: string
): { success: boolean; message: string } {
  if (currentUserRole !== 'admin') {
    return { success: false, message: 'Solo gli amministratori possono eliminare utenti.' };
  }

  if (currentUserId === userIdToDelete) {
    return { success: false, message: 'Non puoi eliminare il tuo stesso account amministratore attivo.' };
  }

  const users = getStoredUsers();
  const targetUser = users.find(u => u.id === userIdToDelete);
  if (!targetUser) {
    return { success: false, message: 'Utente non trovato.' };
  }

  // Prevent deleting the last admin
  const adminCount = users.filter(u => u.role === 'admin').length;
  if (targetUser.role === 'admin' && adminCount <= 1) {
    return { success: false, message: 'Impossibile eliminare l\'unico amministratore rimasto.' };
  }

  const updated = users.filter(u => u.id !== userIdToDelete);
  saveStoredUsers(updated);
  removeAdminCredentialPassword(userIdToDelete);
  void syncDeleteAppUser(userIdToDelete, targetUser.username).catch((err) =>
    console.error('Firestore delete user sync failed:', err)
  );

  return { success: true, message: `Utente ${targetUser.username} eliminato con successo.` };
}

export function resetUsersDatabase(): void {
  const session = getCurrentSession();
  const currentUsers = getStoredUsers();
  const preservedAdmins = currentUsers.filter(
    (u) => u.role === 'admin' && (session ? u.id === session.id : true)
  );
  for (const u of currentUsers) {
    if (!preservedAdmins.some((p) => p.id === u.id)) {
      removeAdminCredentialPassword(u.id);
    }
  }
  saveStoredUsers(preservedAdmins);
}

// =====================================================================
// REGISTRO LOG ACCESSI ED AUDIT ATTIVITÀ ("COSA VEDE OGNI UTENTE")
// =====================================================================

export type AccessLogType = 'login' | 'logout' | 'view_page' | 'action' | 'access_denied';

export interface UserAccessLog {
  id: string;
  userId: string;
  username: string;
  userRole: UserRole;
  timestamp: string; // ISO String
  type: AccessLogType;
  actionName: string;
  viewDetail: string; // Descrizione parlante di cosa vede l'utente
  targetId?: string; // id modulo/icona/categoria
  ipAddress?: string;
  deviceInfo?: string;
  allowedIconsSnapshot?: string[];
  allowedCategoriesSnapshot?: string[];
  metadata?: Record<string, any>;
}

const ACCESS_LOGS_STORAGE_KEY = 'spark_quantum_user_access_logs_v1';
const ACCESS_LOGS_SYNC_KEY = 'spark_quantum_logs_synced_v6';

let legacyMigrationStarted = false;

export function reconcileAndSanitizeStorage(): void {
  try {
    const rawLogs = localStorage.getItem(ACCESS_LOGS_STORAGE_KEY);
    const rawUsers = localStorage.getItem(USERS_STORAGE_KEY);

    let logs: UserAccessLog[] = rawLogs ? JSON.parse(rawLogs) : [];
    if (!Array.isArray(logs)) logs = [];

    let users: AuthUser[] = rawUsers ? JSON.parse(rawUsers) : [];
    if (!Array.isArray(users)) users = [];

    let logsChanged = false;
    let usersChanged = false;

    // Remove legacy demo/seed accounts and seed logs
    const prevLogLen = logs.length;
    logs = logs.filter(
      (l) => !String(l.id || '').startsWith('log_seed_') && l.targetId !== 'medical_screening' && l.targetId !== 'domino_map'
    );
    if (logs.length !== prevLogLen) logsChanged = true;

    const prevUsersLen = users.length;
    users = users.filter((u) => u.id !== 'usr_demo_003');
    if (users.length !== prevUsersLen) usersChanged = true;

    const legacyUsersToHash: Array<{ id: string; plain: string }> = [];
    for (const u of users) {
      if (u.role === 'admin' && !u.hasAcceptedAgreements) {
        u.hasAcceptedAgreements = true;
        usersChanged = true;
      }
      if (Array.isArray(u.allowedIcons) && u.allowedIcons.includes('medical_screening')) {
        u.allowedIcons = u.allowedIcons.filter((id) => id !== 'medical_screening');
        usersChanged = true;
      }
      // If a legacy local user record still holds plaintext password without PBKDF2 hash, schedule background upgrade
      if (u.password && (!u.passwordHash || !u.passwordHash.startsWith('pbkdf2_sha512$'))) {
        legacyUsersToHash.push({ id: u.id, plain: u.password });
      }
    }

    if (legacyUsersToHash.length > 0 && !legacyMigrationStarted && typeof window !== 'undefined' && window.crypto?.subtle) {
      legacyMigrationStarted = true;
      void (async () => {
        for (const item of legacyUsersToHash) {
          await saveAdminCredentialPassword(item.id, item.plain);
          const { passwordHash, passwordSalt } = await hashPasswordWithSalt(item.plain);
          const cur = localStorage.getItem(USERS_STORAGE_KEY);
          if (!cur) continue;
          const parsed: AuthUser[] = JSON.parse(cur);
          const idx = parsed.findIndex((x) => x.id === item.id);
          if (idx !== -1) {
            parsed[idx].passwordHash = passwordHash;
            parsed[idx].passwordSalt = passwordSalt;
            parsed[idx].password = '';
            parsed[idx].hasCloudPassword = true;
            localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(parsed));
          }
        }
      })();
    }

    logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    if (logsChanged || !rawLogs) {
      localStorage.setItem(ACCESS_LOGS_STORAGE_KEY, JSON.stringify(logs));
    }
    if (usersChanged) {
      saveStoredUsers(users);
    }
    localStorage.setItem(ACCESS_LOGS_SYNC_KEY, 'true');
  } catch (e) {
    console.error('Errore reconcileAndSanitizeStorage:', e);
  }
}

export function getStoredUserAccessLogs(): UserAccessLog[] {
  try {
    reconcileAndSanitizeStorage();
    const raw = localStorage.getItem(ACCESS_LOGS_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.sort((a: UserAccessLog, b: UserAccessLog) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  } catch {
    return [];
  }
}

export function saveStoredUserAccessLogs(logs: UserAccessLog[]): void {
  try {
    const capped = logs.slice(0, 500);
    localStorage.setItem(ACCESS_LOGS_STORAGE_KEY, JSON.stringify(capped));
  } catch (e) {
    console.error('Errore salvataggio log accessi:', e);
  }
}

export function logUserAccess(entry: Omit<UserAccessLog, 'id' | 'timestamp'>): UserAccessLog {
  const currentLogs = getStoredUserAccessLogs();
  const nowIso = new Date().toISOString();
  const newLog: UserAccessLog = {
    ...entry,
    id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
    timestamp: nowIso,
    ipAddress: entry.ipAddress || (typeof window !== 'undefined' && window.location.hostname === 'localhost' ? '127.0.0.1 (Locale)' : 'Client Web Autenticato'),
    deviceInfo: entry.deviceInfo || (typeof navigator !== 'undefined' ? `${navigator.userAgent.slice(0, 45)}...` : 'Browser Web')
  };

  const updatedLogs = [newLog, ...currentLogs];
  saveStoredUserAccessLogs(updatedLogs);
  void syncCreateAccessLog(newLog).catch((err) =>
    console.error('Firestore access log sync failed:', err)
  );

  try {
    const rawUsers = localStorage.getItem(USERS_STORAGE_KEY);
    if (rawUsers) {
      const users: AuthUser[] = JSON.parse(rawUsers);
      const uIdx = users.findIndex((u) => u.id === entry.userId);
      if (uIdx !== -1) {
        if (entry.type === 'login' || !users[uIdx].lastLogin) {
          users[uIdx].lastLogin = nowIso;
          saveStoredUsers(users);
        }
      }
    }
  } catch {
    // ignore
  }

  return newLog;
}

export function getUserAccessLogs(userId?: string): UserAccessLog[] {
  const allLogs = getStoredUserAccessLogs();
  if (!userId || userId === 'all') {
    return allLogs;
  }
  return allLogs.filter((log) => log.userId === userId);
}

export function clearUserAccessLogs(userId?: string): void {
  if (!userId || userId === 'all') {
    saveStoredUserAccessLogs([]);
  } else {
    const current = getStoredUserAccessLogs();
    const filtered = current.filter((l) => l.userId !== userId);
    saveStoredUserAccessLogs(filtered);
  }
  void syncDeleteAccessLogs(userId === 'all' ? undefined : userId).catch((err) =>
    console.error('Firestore clear access logs failed:', err)
  );
}

export function resetDefaultAccessLogs(): void {
  saveStoredUserAccessLogs([]);
}

export function exportUserAccessLogsAsJson(userId?: string): string {
  const logs = getUserAccessLogs(userId);
  return JSON.stringify(logs, null, 2);
}

export function exportUserAccessLogsAsCsv(userId?: string): string {
  const logs = getUserAccessLogs(userId);
  const headers = ['Data_Ora_ISO', 'Data_Ora_Formattata', 'ID_Utente', 'Username', 'Ruolo', 'Tipo_Evento', 'Azione_Effettuata', 'Cosa_Vede_Nell_App', 'Target_ID', 'IP_Dispositivo'];

  const rows = logs.map((l) => {
    const d = new Date(l.timestamp);
    const formattedDate = `${d.toLocaleDateString('it-IT')} ${d.toLocaleTimeString('it-IT')}`;
    return [
      `"${l.timestamp}"`,
      `"${formattedDate}"`,
      `"${l.userId}"`,
      `"${l.username}"`,
      `"${l.userRole}"`,
      `"${l.type}"`,
      `"${(l.actionName || '').replace(/"/g, '""')}"`,
      `"${(l.viewDetail || '').replace(/"/g, '""')}"`,
      `"${l.targetId || ''}"`,
      `"${l.ipAddress || ''}"`
    ].join(',');
  });

  return [headers.join(','), ...rows].join('\n');
}

const FIRESTORE_MIGRATED_KEY = 'spark_firestore_users_migrated_v1';

export function initFirebaseAuthSync(): () => void {
  let unsubSingleUser: (() => void) | null = null;
  let subscribedUsername = '';
  let watcherGen = 0;
  let isWatcherPending = false;
  let isDisposed = false;

  const detachSingleUserWatcher = () => {
    watcherGen += 1;
    subscribedUsername = '';
    isWatcherPending = false;
    if (unsubSingleUser) {
      unsubSingleUser();
      unsubSingleUser = null;
    }
  };

  const attachSingleUserWatcher = () => {
    const session = getCurrentSession();
    if (!session || isFirebaseAdminActive()) {
      detachSingleUserWatcher();
      return;
    }
    const norm = session.username.trim().toLowerCase();
    if (norm === subscribedUsername && ((unsubSingleUser && auth.currentUser) || isWatcherPending)) {
      return;
    }
    detachSingleUserWatcher();
    const myGen = watcherGen;
    subscribedUsername = norm;
    isWatcherPending = true;
    void subscribeSingleAuthDirectoryEntry(
      session.username,
      (entry) => {
        if (isDisposed || myGen !== watcherGen) return;
        const current = getCurrentSession();
        if (!current || current.username.trim().toLowerCase() !== norm) return;

        if (!entry) {
          // Removed from Cloud directory
          if (current.role !== 'admin') {
            const pruned = getStoredUsers().filter(
              (u) => u.id !== current.id && u.username.trim().toLowerCase() !== norm
            );
            saveStoredUsers(pruned);
            localStorage.removeItem(SESSION_STORAGE_KEY);
            detachSingleUserWatcher();
            if (typeof window !== 'undefined') {
              window.dispatchEvent(new CustomEvent('quantum_session_revoked'));
            }
          }
          return;
        }

        if (entry.status === 'suspended') {
          upsertCloudUserIntoLocal(entry);
          localStorage.removeItem(SESSION_STORAGE_KEY);
          detachSingleUserWatcher();
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('quantum_session_revoked'));
          }
          return;
        }

        const synced = upsertCloudUserIntoLocal(entry);
        setCurrentSession(synced);
        if (typeof window !== 'undefined') {
          window.dispatchEvent(
            new CustomEvent('quantum_user_permissions_updated', {
              detail: { username: synced.username },
            })
          );
        }
      },
      () => isDisposed || myGen !== watcherGen || !getCurrentSession()
    )
      .then((unsub) => {
        if (myGen === watcherGen) {
          isWatcherPending = false;
        }
        if (isDisposed || myGen !== watcherGen || !getCurrentSession() || !auth.currentUser) {
          unsub();
          return;
        }
        unsubSingleUser = unsub;
      })
      .catch(() => {
        if (myGen === watcherGen) {
          isWatcherPending = false;
        }
      });
  };

  const unsubDir = subscribeFirestoreDirectory({
    onAuthChange: (fbUser) => {
      if (!fbUser) {
        detachSingleUserWatcher();
        if (getCurrentSession()) {
          attachSingleUserWatcher();
        }
      } else {
        attachSingleUserWatcher();
      }
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('quantum_user_permissions_updated'));
      }
    },
    onCloudUsers: (cloudUsers, isFullDirectory) => {
      const localUsers = getStoredUsers();
      const localById = new Map(localUsers.map((u) => [u.id, u]));

      if (isFullDirectory) {
        const alreadyMigrated = localStorage.getItem(FIRESTORE_MIGRATED_KEY) === 'true';
        const cloudIds = new Set(cloudUsers.map((u) => u.id));
        if (!alreadyMigrated) {
          localStorage.setItem(FIRESTORE_MIGRATED_KEY, 'true');
          for (const localU of localUsers) {
            if (!cloudIds.has(localU.id)) {
              void syncCreateOrUpdateAppUser(localU).catch(() => {});
            }
          }
        }

        if (cloudUsers.length > 0) {
          const merged: AuthUser[] = cloudUsers.map((cu) => {
            const existingLocal = localById.get(cu.id);
            return {
              ...cu,
              passwordHash: cu.passwordHash || existingLocal?.passwordHash || '',
              passwordSalt: cu.passwordSalt || existingLocal?.passwordSalt || '',
              password: '',
              syncedFromCloud: true,
            };
          });
          for (const lu of localUsers) {
            if (!merged.some((m) => m.id === lu.id)) {
              if (!alreadyMigrated || !lu.syncedFromCloud) {
                merged.push(lu);
              } else {
                removeAdminCredentialPassword(lu.id);
              }
            }
          }
          saveStoredUsers(merged);
        }
      } else if (cloudUsers.length > 0) {
        for (const cu of cloudUsers) {
          const idx = localUsers.findIndex(
            (u) =>
              u.id === cu.id ||
              (u.email && cu.email && u.email.trim().toLowerCase() === cu.email.trim().toLowerCase())
          );
          if (idx !== -1) {
            localUsers[idx] = {
              ...localUsers[idx],
              ...cu,
              password: localUsers[idx].password || '',
              syncedFromCloud: true,
            };
          } else {
            localUsers.push({ ...cu, syncedFromCloud: true });
          }
        }
        saveStoredUsers(localUsers);
      }

      getCurrentSession();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('quantum_user_permissions_updated'));
      }
    },
    onCloudLogs: (cloudLogs) => {
      if (cloudLogs.length === 0) return;
      const localLogs = getStoredUserAccessLogs();
      const map = new Map<string, UserAccessLog>();
      for (const l of localLogs) map.set(l.id, l);
      for (const cl of cloudLogs) map.set(cl.id, cl);
      const merged = Array.from(map.values()).sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
      saveStoredUserAccessLogs(merged);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('quantum_user_permissions_updated'));
      }
    },
  });

  attachSingleUserWatcher();
  const handleLocalSessionChange = () => {
    attachSingleUserWatcher();
  };
  const handleLogoutTeardown = () => {
    detachSingleUserWatcher();
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('quantum_user_permissions_updated', handleLocalSessionChange);
    window.addEventListener('quantum_session_logout', handleLogoutTeardown);
  }

  return () => {
    isDisposed = true;
    detachSingleUserWatcher();
    if (typeof window !== 'undefined') {
      window.removeEventListener('quantum_user_permissions_updated', handleLocalSessionChange);
      window.removeEventListener('quantum_session_logout', handleLogoutTeardown);
    }
    unsubDir();
  };
}

export function isCloudFirestoreSessionActive(): boolean {
  return Boolean(auth.currentUser && auth.currentUser.emailVerified);
}

export function isCloudAdminSessionActive(): boolean {
  return isFirebaseAdminActive();
}


