import { signInAnonymously, signInWithPopup, signOut, onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
  writeBatch,
  Timestamp,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  BOOTSTRAPPED_ADMIN_EMAIL,
  OperationType,
  handleFirestoreError,
} from '../firebase';
import {
  DEFAULT_PBKDF2_ITERATIONS,
  bytesToHex as kdfBytesToHex,
  derivePasswordKeyBytes,
  hexToBytes as kdfHexToBytes,
} from '../lib/pqc/passwordKdf';
import type {
  AuthUser,
  CurrentUserSession,
  UserAccessLog,
  UserRole,
  UserStatus,
} from './authService';

const ALL_ICONS_FALLBACK = [
  'agent_ai',
  'send_to_ibm',
  'send_to_dama',
  'mitigation',
  'pqc_group',
  'cyber_hub',
  'realq',
  'api_key',
];

const ALL_CATEGORIES_FALLBACK = [
  'Finanza e Mercati',
  'Logistica e Supply Chain',
  'Energia e Utilities',
  'Chimica, Farmaceutica e Materiali',
  'Produzione e Manifattura',
  'Sicurezza, Telecomunicazioni e Reti',
  'Sanità e Genomica',
];

function clampString(value: string | undefined | null, maxLen: number, fallback = ''): string {
  const s = typeof value === 'string' ? value.trim() : '';
  if (!s) return fallback;
  return s.slice(0, maxLen);
}

export function sanitizeFirestoreId(raw: string, fallbackPrefix = 'id'): string {
  const cleaned = (raw || '').replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 120);
  if (cleaned.length >= 2) return cleaned;
  return `${fallbackPrefix}_${Date.now()}`;
}

const PBKDF2_HASH_PREFIX = 'pbkdf2_sha512';

function constantTimeEqualHex(aHex: string, bHex: string): boolean {
  if (aHex.length !== bHex.length) return false;
  let diff = 0;
  for (let i = 0; i < aHex.length; i++) {
    diff |= aHex.charCodeAt(i) ^ bHex.charCodeAt(i);
  }
  return diff === 0;
}

export async function hashPasswordWithSalt(
  plainPassword: string,
  existingSalt?: string,
  iterations: number = DEFAULT_PBKDF2_ITERATIONS
): Promise<{ passwordHash: string; passwordSalt: string }> {
  const salt =
    existingSalt && existingSalt.length >= 8
      ? existingSalt.slice(0, 64)
      : kdfBytesToHex(window.crypto.getRandomValues(new Uint8Array(16)));

  const saltBytes = /^[0-9a-fA-F]{16,}$/.test(salt) && salt.length % 2 === 0
    ? kdfHexToBytes(salt)
    : new TextEncoder().encode(salt);

  const derived = await derivePasswordKeyBytes({
    password: plainPassword,
    salt: saltBytes,
    iterations,
    outputBytes: 32,
  });

  // Format length: "pbkdf2_sha512$600000$" (21) + 64 hex = 85 chars (fits Firestore <= 128 limit)
  return {
    passwordHash: `${PBKDF2_HASH_PREFIX}$${iterations}$${kdfBytesToHex(derived)}`,
    passwordSalt: salt,
  };
}

export async function verifyPasswordAgainstHash(
  plainPassword: string,
  passwordHash: string,
  passwordSalt: string
): Promise<boolean> {
  if (!passwordHash || !passwordSalt) return false;
  if (passwordHash.startsWith(`${PBKDF2_HASH_PREFIX}$`)) {
    const parts = passwordHash.split('$');
    if (parts.length !== 3) return false;
    const iterations = Number(parts[1]);
    const expectedHex = parts[2].toLowerCase();
    if (!Number.isFinite(iterations) || iterations < 10_000 || iterations > 5_000_000) {
      return false;
    }
    const { passwordHash: computed } = await hashPasswordWithSalt(
      plainPassword,
      passwordSalt,
      iterations
    );
    const computedHex = computed.split('$')[2]?.toLowerCase() || '';
    return constantTimeEqualHex(computedHex, expectedHex);
  }
  return false;
}

function toIsoString(val: unknown): string {
  if (typeof val === 'string' && val.trim()) return val;
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (val && typeof (val as any).toDate === 'function') {
    return (val as any).toDate().toISOString();
  }
  return new Date().toISOString();
}

export function mapDocToAuthUser(data: Record<string, any>): AuthUser {
  return {
    id: String(data.id || ''),
    username: String(data.username || ''),
    password: '', // Never stored in plaintext in Firestore
    passwordHash: typeof data.passwordHash === 'string' ? data.passwordHash : '',
    passwordSalt: typeof data.passwordSalt === 'string' ? data.passwordSalt : '',
    hasCloudPassword: Boolean(data.hasCloudPassword),
    uid: typeof data.uid === 'string' ? data.uid : '',
    name: String(data.name || data.username || ''),
    email: String(data.email || ''),
    role: data.role === 'admin' ? 'admin' : 'user',
    status: data.status === 'suspended' ? 'suspended' : 'active',
    createdAt: toIsoString(data.createdAt),
    lastLogin: typeof data.lastLogin === 'string' && data.lastLogin ? data.lastLogin : undefined,
    hasAcceptedAgreements: data.role === 'admin' ? true : Boolean(data.hasAcceptedAgreements),
    acceptedAgreementsTimestamp:
      typeof data.acceptedAgreementsTimestamp === 'string' && data.acceptedAgreementsTimestamp
        ? data.acceptedAgreementsTimestamp
        : undefined,
    allowedIcons: Array.isArray(data.allowedIcons) ? data.allowedIcons : [],
    allowedAgentAiCategories: Array.isArray(data.allowedAgentAiCategories)
      ? data.allowedAgentAiCategories
      : [],
    appLicenseDays:
      typeof data.appLicenseDays === 'number' && Number.isFinite(data.appLicenseDays)
        ? Math.max(0, Math.min(3650, Math.round(data.appLicenseDays)))
        : undefined,
    appLicenseExpiresAt:
      typeof data.appLicenseExpiresAt === 'string' && data.appLicenseExpiresAt
        ? data.appLicenseExpiresAt
        : undefined,
    appLicenseSecret:
      typeof data.appLicenseSecret === 'string' && data.appLicenseSecret
        ? data.appLicenseSecret
        : undefined,
    appLockScope: data.appLockScope === 'always' ? 'always' : 'downloaded_only',
    appUnlockCounter:
      typeof data.appUnlockCounter === 'number' && Number.isFinite(data.appUnlockCounter)
        ? Math.max(0, Math.round(data.appUnlockCounter))
        : 0,
    allowLocalApp: data.allowLocalApp !== false,
    dailyLimitMinutes:
      typeof data.dailyLimitMinutes === 'number' && Number.isFinite(data.dailyLimitMinutes)
        ? Math.max(0, Math.min(1440, Math.round(data.dailyLimitMinutes)))
        : undefined,
  };
}

export function mapDocToAccessLog(data: Record<string, any>): UserAccessLog {
  return {
    id: String(data.id || ''),
    userId: String(data.userId || ''),
    username: String(data.username || ''),
    userRole: data.userRole === 'admin' ? 'admin' : 'user',
    timestamp: String(data.timestamp || toIsoString(data.createdAt)),
    type: data.type || 'action',
    actionName: String(data.actionName || ''),
    viewDetail: String(data.viewDetail || ''),
    targetId: typeof data.targetId === 'string' ? data.targetId : undefined,
    ipAddress: typeof data.ipAddress === 'string' ? data.ipAddress : undefined,
    deviceInfo: typeof data.deviceInfo === 'string' ? data.deviceInfo : undefined,
  };
}

export function isFirebaseAdminActive(): boolean {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return false;
  return (user.email || '').toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();
}

export async function computeUsernameLookupHash(username: string): Promise<string> {
  const normalized = (username || '').trim().toLowerCase();
  const data = new TextEncoder().encode(`spark-auth-lookup-v1:${normalized}`);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', data);
  return kdfBytesToHex(new Uint8Array(digest));
}

export async function ensureAuthMetaInitialized(): Promise<void> {
  if (!isFirebaseAdminActive()) return;
  try {
    await setDoc(doc(db, 'auth_meta', 'directory_status'), {
      initialized: true,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'auth_meta/directory_status');
  }
}

export async function syncAuthDirectoryEntryForUser(
  user: AuthUser,
  passwordHash: string,
  passwordSalt: string,
  previousUsername?: string
): Promise<void> {
  if (!isFirebaseAdminActive()) return;

  if (
    previousUsername &&
    previousUsername.trim().toLowerCase() !== user.username.trim().toLowerCase()
  ) {
    try {
      const oldHash = await computeUsernameLookupHash(previousUsername);
      await deleteDoc(doc(db, 'auth_directory', oldHash));
    } catch {
      // ignore if absent
    }
  }

  if (
    !passwordHash ||
    !passwordSalt ||
    !passwordHash.startsWith(`${PBKDF2_HASH_PREFIX}$`)
  ) {
    return;
  }

  const lookupHash = await computeUsernameLookupHash(user.username);
  const userId = sanitizeFirestoreId(user.id, 'usr');
  const dirRef = doc(db, 'auth_directory', lookupHash);
  const path = `auth_directory/${lookupHash}`;

  const allowedIcons = (Array.isArray(user.allowedIcons) ? user.allowedIcons : [])
    .slice(0, 20)
    .map((s) => String(s));
  const allowedAgentAiCategories = (
    Array.isArray(user.allowedAgentAiCategories) ? user.allowedAgentAiCategories : []
  )
    .slice(0, 20)
    .map((s) => String(s));

  const licenseDays =
    typeof user.appLicenseDays === 'number' && Number.isFinite(user.appLicenseDays)
      ? Math.max(0, Math.min(3650, Math.round(user.appLicenseDays)))
      : 30;
  const licenseExpiresAt = clampString(user.appLicenseExpiresAt, 64, '');
  const lockScope = user.appLockScope === 'always' ? 'always' : 'downloaded_only';
  const unlockCounter =
    typeof user.appUnlockCounter === 'number' && Number.isFinite(user.appUnlockCounter)
      ? Math.max(0, Math.min(1000000, Math.round(user.appUnlockCounter)))
      : 0;
  const allowLocalApp = user.role === 'admin' ? true : user.allowLocalApp !== false;
  const dailyLimitMinutes =
    user.role === 'admin'
      ? 0
      : typeof user.dailyLimitMinutes === 'number' && Number.isFinite(user.dailyLimitMinutes)
      ? Math.max(0, Math.min(1440, Math.round(user.dailyLimitMinutes)))
      : 0;

  try {
    const existingDir = await getDoc(dirRef);
    if (existingDir.exists() && existingDir.data()?.userId !== userId) {
      await deleteDoc(dirRef);
    }

    await setDoc(dirRef, {
      lookupHash,
      userId,
      role: (user.role === 'admin' ? 'admin' : 'user') as UserRole,
      status: (user.status === 'suspended' ? 'suspended' : 'active') as UserStatus,
      passwordHash: clampString(passwordHash, 128, ''),
      passwordSalt: clampString(passwordSalt, 64, ''),
      hasAcceptedAgreements: user.role === 'admin' ? true : Boolean(user.hasAcceptedAgreements),
      allowedIcons,
      allowedAgentAiCategories,
      appLicenseDays: licenseDays,
      appLicenseExpiresAt: licenseExpiresAt,
      appLockScope: lockScope,
      appUnlockCounter: unlockCounter,
      allowLocalApp,
      dailyLimitMinutes,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

const pendingAdminDocEnsures = new Map<string, Promise<void>>();

export async function ensureBootstrappedAdminDoc(fbUser: FirebaseUser): Promise<void> {
  if (!fbUser.emailVerified || (fbUser.email || '').toLowerCase() !== BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()) {
    return;
  }
  const existingJob = pendingAdminDocEnsures.get(fbUser.uid);
  if (existingJob) {
    return existingJob;
  }

  const job = (async () => {
    const adminRef = doc(db, 'admins', fbUser.uid);
    try {
      let exists = false;
      try {
        const serverSnap = await getDocFromServer(adminRef);
        exists = serverSnap.exists();
      } catch {
        const cacheSnap = await getDoc(adminRef);
        exists = cacheSnap.exists();
      }
      if (!exists) {
        await setDoc(adminRef, {
          email: (fbUser.email || BOOTSTRAPPED_ADMIN_EMAIL).toLowerCase(),
          createdBy: fbUser.uid,
          createdAt: serverTimestamp(),
        });
      }
    } catch (error) {
      // Because firestore.rules grants bootstrapped admin email direct admin privileges via
      // isBootstrappedAdminEmail(), a transient or race write failure on admins/{uid} must not block login.
      console.warn('Non-blocking admins doc sync warning:', error);
    } finally {
      pendingAdminDocEnsures.delete(fbUser.uid);
    }
  })();

  pendingAdminDocEnsures.set(fbUser.uid, job);
  return job;
}

export async function syncCreateOrUpdateAppUser(
  user: AuthUser,
  plainPassword?: string,
  previousUsername?: string
): Promise<boolean> {
  const fbUser = auth.currentUser;
  if (!fbUser || !fbUser.emailVerified || !isFirebaseAdminActive()) return false;

  const userId = sanitizeFirestoreId(user.id, 'usr');
  const path = `app_users/${userId}`;
  const ref = doc(db, 'app_users', userId);

  let passwordHash = user.passwordHash || '';
  let passwordSalt = user.passwordSalt || '';
  let hasCloudPassword = Boolean(user.hasCloudPassword || (passwordHash && passwordSalt));

  if (plainPassword && plainPassword.trim().length >= 3) {
    const hashed = await hashPasswordWithSalt(plainPassword.trim());
    passwordHash = hashed.passwordHash;
    passwordSalt = hashed.passwordSalt;
    hasCloudPassword = true;
  }

  const allowedIcons = (Array.isArray(user.allowedIcons) ? user.allowedIcons : [])
    .slice(0, 20)
    .map((s) => String(s));
  const allowedAgentAiCategories = (
    Array.isArray(user.allowedAgentAiCategories) ? user.allowedAgentAiCategories : []
  )
    .slice(0, 20)
    .map((s) => String(s));

  try {
    const existingSnap = await getDoc(ref);
    const licenseDays =
      typeof user.appLicenseDays === 'number' && Number.isFinite(user.appLicenseDays)
        ? Math.max(0, Math.min(3650, Math.round(user.appLicenseDays)))
        : 30;
    const licenseExpiresAt = clampString(user.appLicenseExpiresAt, 64, '');
    const licenseSecret = clampString(user.appLicenseSecret, 64, '');
    const lockScope = user.appLockScope === 'always' ? 'always' : 'downloaded_only';
    const unlockCounter =
      typeof user.appUnlockCounter === 'number' && Number.isFinite(user.appUnlockCounter)
        ? Math.max(0, Math.min(1000000, Math.round(user.appUnlockCounter)))
        : 0;
    const allowLocalApp = user.role === 'admin' ? true : user.allowLocalApp !== false;
    const dailyLimitMinutes =
      user.role === 'admin'
        ? 0
        : typeof user.dailyLimitMinutes === 'number' && Number.isFinite(user.dailyLimitMinutes)
        ? Math.max(0, Math.min(1440, Math.round(user.dailyLimitMinutes)))
        : 0;

    if (!existingSnap.exists()) {
      const payload = {
        id: userId,
        username: clampString(user.username, 64, 'user'),
        name: clampString(user.name || user.username, 128, 'User'),
        email: clampString((user.email || `${user.username}@sparkquantum.internal`).toLowerCase(), 128),
        role: (user.role === 'admin' ? 'admin' : 'user') as UserRole,
        status: (user.status === 'suspended' ? 'suspended' : 'active') as UserStatus,
        passwordHash: clampString(passwordHash, 128, ''),
        passwordSalt: clampString(passwordSalt, 64, ''),
        hasCloudPassword,
        hasAcceptedAgreements: user.role === 'admin' ? true : Boolean(user.hasAcceptedAgreements),
        acceptedAgreementsTimestamp: clampString(user.acceptedAgreementsTimestamp, 64, ''),
        allowedIcons,
        allowedAgentAiCategories,
        appLicenseDays: licenseDays,
        appLicenseExpiresAt: licenseExpiresAt,
        appLicenseSecret: licenseSecret,
        appLockScope: lockScope,
        appUnlockCounter: unlockCounter,
        allowLocalApp,
        dailyLimitMinutes,
        uid: clampString(user.uid, 128, ''),
        createdByUid: fbUser.uid,
        lastLogin: clampString(user.lastLogin, 64, ''),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(ref, payload);
    } else {
      const existingData = existingSnap.data();
      if (!passwordHash && typeof existingData?.passwordHash === 'string') {
        passwordHash = existingData.passwordHash;
      }
      if (!passwordSalt && typeof existingData?.passwordSalt === 'string') {
        passwordSalt = existingData.passwordSalt;
      }
      if (!hasCloudPassword && passwordHash && passwordSalt) {
        hasCloudPassword = true;
      }

      const updatePayload: Record<string, unknown> = {
        username: clampString(user.username, 64, 'user'),
        name: clampString(user.name || user.username, 128, 'User'),
        email: clampString((user.email || `${user.username}@sparkquantum.internal`).toLowerCase(), 128),
        role: user.role === 'admin' ? 'admin' : 'user',
        status: user.status === 'suspended' ? 'suspended' : 'active',
        hasAcceptedAgreements: user.role === 'admin' ? true : Boolean(user.hasAcceptedAgreements),
        acceptedAgreementsTimestamp: clampString(user.acceptedAgreementsTimestamp, 64, ''),
        allowedIcons,
        allowedAgentAiCategories,
        appLicenseDays: licenseDays,
        appLicenseExpiresAt: licenseExpiresAt,
        appLicenseSecret: licenseSecret,
        appLockScope: lockScope,
        appUnlockCounter: unlockCounter,
        allowLocalApp,
        dailyLimitMinutes,
        lastLogin: clampString(user.lastLogin, 64, ''),
        updatedAt: serverTimestamp(),
      };
      if (hasCloudPassword && passwordHash && passwordSalt) {
        updatePayload.passwordHash = clampString(passwordHash, 128, '');
        updatePayload.passwordSalt = clampString(passwordSalt, 64, '');
        updatePayload.hasCloudPassword = true;
      }
      await updateDoc(ref, updatePayload);
    }

    await syncAuthDirectoryEntryForUser(
      user,
      passwordHash,
      passwordSalt,
      previousUsername
    );
    await ensureAuthMetaInitialized();
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function syncSelfAgreementsToFirestore(
  userId: string,
  acceptedAtIso: string
): Promise<void> {
  const fbUser = auth.currentUser;
  if (!fbUser || !fbUser.emailVerified) return;

  const cleanId = sanitizeFirestoreId(userId, 'usr');
  const path = `app_users/${cleanId}`;
  try {
    const snap = await getDoc(doc(db, 'app_users', cleanId));
    if (!snap.exists()) return;
    await updateDoc(doc(db, 'app_users', cleanId), {
      hasAcceptedAgreements: true,
      acceptedAgreementsTimestamp: clampString(acceptedAtIso, 64),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function syncDeleteAppUser(userId: string, username?: string): Promise<boolean> {
  const fbUser = auth.currentUser;
  if (!fbUser || !fbUser.emailVerified || !isFirebaseAdminActive()) return false;

  const cleanId = sanitizeFirestoreId(userId, 'usr');
  const path = `app_users/${cleanId}`;
  try {
    const snap = await getDoc(doc(db, 'app_users', cleanId));
    const resolvedUsername =
      username || (snap.exists() ? String(snap.data()?.username || '') : '');
    if (snap.exists()) {
      await deleteDoc(doc(db, 'app_users', cleanId));
    }
    if (resolvedUsername.trim()) {
      const lookupHash = await computeUsernameLookupHash(resolvedUsername);
      try {
        await deleteDoc(doc(db, 'auth_directory', lookupHash));
      } catch {
        // ignore if already deleted
      }
    }
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function syncAllLocalUsersToCloud(users: AuthUser[]): Promise<{
  syncedCount: number;
  skippedCount: number;
}> {
  if (!isFirebaseAdminActive()) {
    throw new Error('Sessione Google Admin (mrcmrcn@gmail.com) non attiva.');
  }
  let syncedCount = 0;
  let skippedCount = 0;
  for (const u of users) {
    const ok = await syncCreateOrUpdateAppUser(u);
    if (ok) syncedCount += 1;
    else skippedCount += 1;
  }
  if (syncedCount > 0) {
    await ensureAuthMetaInitialized();
  }
  return { syncedCount, skippedCount };
}

export async function syncCreateAccessLog(log: UserAccessLog): Promise<void> {
  const fbUser = auth.currentUser;
  if (!fbUser || !fbUser.emailVerified) return;

  const logId = sanitizeFirestoreId(log.id, 'log');
  const cleanUserId = sanitizeFirestoreId(log.userId, 'usr');
  const path = `access_logs/${logId}`;

  const payload: Record<string, unknown> = {
    id: logId,
    uid: fbUser.uid,
    userId: cleanUserId,
    username: clampString(log.username, 64, 'user'),
    userRole: log.userRole === 'admin' ? 'admin' : 'user',
    timestamp: clampString(log.timestamp, 64, new Date().toISOString()),
    type: log.type,
    actionName: clampString(log.actionName, 200, 'Azione Piattaforma'),
    viewDetail: clampString(log.viewDetail, 500, 'Operazione applicativa'),
    createdAt: serverTimestamp(),
  };

  if (log.targetId) payload.targetId = clampString(log.targetId, 128);
  if (log.ipAddress) payload.ipAddress = clampString(log.ipAddress, 128);
  if (log.deviceInfo) payload.deviceInfo = clampString(log.deviceInfo, 160);

  try {
    await setDoc(doc(db, 'access_logs', logId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function syncDeleteAccessLogs(userId?: string): Promise<void> {
  const fbUser = auth.currentUser;
  if (!fbUser || !fbUser.emailVerified || !isFirebaseAdminActive()) return;

  const path = 'access_logs';
  try {
    const q = userId
      ? query(collection(db, path), where('userId', '==', sanitizeFirestoreId(userId, 'usr')))
      : collection(db, path);
    const snap = await getDocs(q);
    if (snap.empty) return;
    const batch = writeBatch(db);
    snap.docs.slice(0, 400).forEach((d) => batch.delete(d.ref));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function signInWithGoogleAndResolveUser(): Promise<{
  success: boolean;
  session?: CurrentUserSession;
  matchedUser?: AuthUser;
  message?: string;
}> {
  try {
    const cred = await signInWithPopup(auth, googleProvider);
    const fbUser = cred.user;
    if (!fbUser || !fbUser.email || !fbUser.emailVerified) {
      await signOut(auth);
      return {
        success: false,
        message: 'Account Google non verificato. Usa un account Google con email verificata.',
      };
    }

    const emailLower = fbUser.email.trim().toLowerCase();
    const nowIso = new Date().toISOString();

    if (emailLower === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()) {
      await ensureBootstrappedAdminDoc(fbUser);

      // Find or create the super-admin record in app_users
      const adminSnap = await getDocs(
        query(collection(db, 'app_users'), where('email', '==', emailLower))
      );

      let adminUser: AuthUser;
      if (!adminSnap.empty) {
        adminUser = mapDocToAuthUser(adminSnap.docs[0].data());
        try {
          await updateDoc(adminSnap.docs[0].ref, {
            uid: fbUser.uid,
            lastLogin: nowIso,
            updatedAt: serverTimestamp(),
          });
        } catch (updateErr) {
          console.warn('Legacy admin doc partial update failed, refreshing normalized admin profile:', updateErr);
          try {
            const existingData = adminSnap.docs[0].data();
            await setDoc(adminSnap.docs[0].ref, {
              id: adminSnap.docs[0].id,
              username: clampString(adminUser.username, 64, 'admin'),
              name: clampString(adminUser.name || fbUser.displayName || 'Super Admin', 128, 'Super Admin'),
              email: emailLower,
              role: 'admin',
              status: 'active',
              passwordHash: clampString(existingData?.passwordHash, 128, ''),
              passwordSalt: clampString(existingData?.passwordSalt, 64, ''),
              hasCloudPassword: Boolean(existingData?.hasCloudPassword),
              hasAcceptedAgreements: true,
              acceptedAgreementsTimestamp: clampString(existingData?.acceptedAgreementsTimestamp, 64, nowIso),
              allowedIcons: ALL_ICONS_FALLBACK,
              allowedAgentAiCategories: ALL_CATEGORIES_FALLBACK,
              uid: fbUser.uid,
              createdByUid: clampString(existingData?.createdByUid, 128, fbUser.uid),
              lastLogin: nowIso,
              createdAt: existingData?.createdAt || serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          } catch (fallbackErr) {
            console.warn('Non-blocking admin profile sync warning:', fallbackErr);
          }
        }
      } else {
        const adminId = `usr_admin_${sanitizeFirestoreId(fbUser.uid.slice(0, 12), 'adm')}`;
        adminUser = {
          id: adminId,
          username: (fbUser.email.split('@')[0] || 'admin').slice(0, 64),
          password: '',
          passwordHash: '',
          passwordSalt: '',
          hasCloudPassword: false,
          uid: fbUser.uid,
          name: clampString(fbUser.displayName || 'Super Admin', 128, 'Super Admin'),
          email: emailLower,
          role: 'admin',
          status: 'active',
          createdAt: nowIso,
          lastLogin: nowIso,
          hasAcceptedAgreements: true,
          allowedIcons: ALL_ICONS_FALLBACK,
          allowedAgentAiCategories: ALL_CATEGORIES_FALLBACK,
        };
        await setDoc(doc(db, 'app_users', adminId), {
          id: adminId,
          username: adminUser.username,
          name: adminUser.name,
          email: emailLower,
          role: 'admin',
          status: 'active',
          passwordHash: '',
          passwordSalt: '',
          hasCloudPassword: false,
          hasAcceptedAgreements: true,
          acceptedAgreementsTimestamp: nowIso,
          allowedIcons: ALL_ICONS_FALLBACK,
          allowedAgentAiCategories: ALL_CATEGORIES_FALLBACK,
          uid: fbUser.uid,
          createdByUid: fbUser.uid,
          lastLogin: nowIso,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      const session: CurrentUserSession = {
        id: adminUser.id,
        username: adminUser.username,
        name: adminUser.name,
        email: adminUser.email,
        role: 'admin',
        status: 'active',
        createdAt: adminUser.createdAt,
        lastLogin: nowIso,
        hasAcceptedAgreements: true,
        allowedIcons: ALL_ICONS_FALLBACK,
        allowedAgentAiCategories: ALL_CATEGORIES_FALLBACK,
        allowLocalApp: true,
      };
      return { success: true, session, matchedUser: adminUser };
    }

    // Standard / Admin-created user via Google Sign-In
    const q = query(collection(db, 'app_users'), where('email', '==', emailLower));
    const snap = await getDocs(q);

    if (snap.empty) {
      await signOut(auth);
      return {
        success: false,
        message: `L'email "${emailLower}" non è ancora autorizzata su Spark Quantum. Chiedi all'amministratore (${BOOTSTRAPPED_ADMIN_EMAIL}) di creare un utente con questa email nella Console Utenti.`,
      };
    }

    const userDoc = snap.docs[0];
    const matchedUser = mapDocToAuthUser(userDoc.data());

    if (matchedUser.status === 'suspended') {
      await signOut(auth);
      return {
        success: false,
        message: 'Questo account è stato sospeso dall\'amministratore.',
      };
    }

    // Link UID on first Google login or update lastLogin
    if (!matchedUser.uid) {
      await updateDoc(userDoc.ref, {
        uid: fbUser.uid,
        lastLogin: nowIso,
        updatedAt: serverTimestamp(),
      });
      matchedUser.uid = fbUser.uid;
    } else {
      await updateDoc(userDoc.ref, {
        lastLogin: nowIso,
        updatedAt: serverTimestamp(),
      });
    }
    matchedUser.lastLogin = nowIso;

    if (matchedUser.role === 'admin') {
      try {
        const adminRef = doc(db, 'admins', fbUser.uid);
        const adminCheck = await getDoc(adminRef);
        if (!adminCheck.exists()) {
          // Only admins can create /admins/{uid}; skip silently if self is not bootstrapped
        }
      } catch {
        // non-blocking
      }
    }

    const session: CurrentUserSession = {
      id: matchedUser.id,
      username: matchedUser.username,
      name: matchedUser.name,
      email: matchedUser.email,
      role: matchedUser.role,
      status: matchedUser.status,
      createdAt: matchedUser.createdAt,
      lastLogin: nowIso,
      hasAcceptedAgreements:
        matchedUser.role === 'admin' ? true : Boolean(matchedUser.hasAcceptedAgreements),
      acceptedAgreementsTimestamp: matchedUser.acceptedAgreementsTimestamp,
      allowedIcons: matchedUser.allowedIcons ?? [],
      allowedAgentAiCategories: matchedUser.allowedAgentAiCategories ?? [],
      appLicenseDays: matchedUser.appLicenseDays,
      appLicenseExpiresAt: matchedUser.appLicenseExpiresAt,
      appLicenseSecret: matchedUser.appLicenseSecret,
      appLockScope: matchedUser.appLockScope,
      appUnlockCounter: matchedUser.appUnlockCounter,
      allowLocalApp: matchedUser.role === 'admin' ? true : matchedUser.allowLocalApp !== false,
      dailyLimitMinutes: matchedUser.role === 'admin' ? 0 : matchedUser.dailyLimitMinutes,
    };

    return { success: true, session, matchedUser };
  } catch (err: any) {
    if (err?.code === 'auth/popup-closed-by-user' || err?.code === 'auth/cancelled-popup-request') {
      return { success: false, message: 'Accesso Google annullato.' };
    }
    if (err?.code === 'auth/popup-blocked') {
      return {
        success: false,
        message:
          'Popup Google bloccato dal browser: consenti i popup per questo sito (o apri l\'app in una nuova scheda) e riprova.',
      };
    }
    if (err?.code === 'auth/unauthorized-domain') {
      return {
        success: false,
        message:
          `Dominio (${typeof window !== 'undefined' ? window.location.hostname : ''}) non autorizzato in Firebase Console -> Authentication -> Settings -> Authorized domains.`,
      };
    }
    console.error('Google Sign-In error:', err);
    return {
      success: false,
      message: err?.message || 'Errore durante autenticazione Google / Firestore.',
    };
  }
}

let pendingAnonymousSignIn: Promise<{
  ok: boolean;
  errorCode?: string;
  errorMessage?: string;
}> | null = null;

/**
 * Opens a transparent technical Firebase Anonymous Auth session solely for
 * the zero-plaintext E2EE PQC chat relay when the user logged in with an
 * application username/password (no Google account required).
 * Never overwrites an already-active Google/verified Firebase session.
 */
export async function ensureAnonymousFirebaseSession(): Promise<{
  ok: boolean;
  errorCode?: string;
  errorMessage?: string;
}> {
  if (typeof (auth as any).authStateReady === 'function') {
    try {
      await (auth as any).authStateReady();
    } catch {
      // ignore
    }
  }
  if (auth.currentUser) {
    return { ok: true };
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return {
      ok: false,
      errorCode: 'offline',
      errorMessage: 'Connessione internet assente: impossibile collegarsi al relay Cloud Firestore.',
    };
  }
  if (!pendingAnonymousSignIn) {
    pendingAnonymousSignIn = signInAnonymously(auth)
      .then(() => ({ ok: true }))
      .catch((err: any) => {
        const code = String(err?.code || '');
        const isAnonDisabled =
          code === 'auth/admin-restricted-operation' || code === 'auth/operation-not-allowed';
        return {
          ok: false,
          errorCode: code,
          errorMessage: isAnonDisabled
            ? "Provider Anonymous non ancora abilitato in Firebase Authentication: attiva 'Anonymous' in Firebase Console -> Authentication -> Sign-in method per usare la Chat E2EE su host statici senza account Google."
            : err?.message || 'Impossibile aprire la sessione tecnica Firebase per la chat.',
        };
      })
      .finally(() => {
        pendingAnonymousSignIn = null;
      });
  }
  return pendingAnonymousSignIn;
}

export async function firebaseSignOut(): Promise<void> {
  try {
    if (auth.currentUser) {
      await signOut(auth);
    }
  } catch (err) {
    console.error('Firebase signOut error:', err);
  }
}

export interface CloudAuthLookupResult {
  status: 'authenticated' | 'invalid_password' | 'suspended' | 'not_found' | 'offline' | 'auth_disabled';
  user?: AuthUser;
  directoryInitialized?: boolean;
  errorMessage?: string;
}

export function mapDirectoryEntryToAuthUser(
  data: Record<string, any>,
  usernameEntered: string
): AuthUser {
  const cleanUsername = usernameEntered.trim();
  return {
    id: String(data.userId || ''),
    username: cleanUsername,
    password: '',
    passwordHash: typeof data.passwordHash === 'string' ? data.passwordHash : '',
    passwordSalt: typeof data.passwordSalt === 'string' ? data.passwordSalt : '',
    hasCloudPassword: true,
    syncedFromCloud: true,
    name: cleanUsername,
    email: `${cleanUsername.toLowerCase()}@sparkquantum.internal`,
    role: data.role === 'admin' ? 'admin' : 'user',
    status: data.status === 'suspended' ? 'suspended' : 'active',
    createdAt: toIsoString(data.updatedAt),
    lastLogin: new Date().toISOString(),
    hasAcceptedAgreements: data.role === 'admin' ? true : Boolean(data.hasAcceptedAgreements),
    allowedIcons: Array.isArray(data.allowedIcons) ? data.allowedIcons : [],
    allowedAgentAiCategories: Array.isArray(data.allowedAgentAiCategories)
      ? data.allowedAgentAiCategories
      : [],
    appLicenseDays:
      typeof data.appLicenseDays === 'number' && Number.isFinite(data.appLicenseDays)
        ? Math.max(0, Math.min(3650, Math.round(data.appLicenseDays)))
        : undefined,
    appLicenseExpiresAt:
      typeof data.appLicenseExpiresAt === 'string' && data.appLicenseExpiresAt
        ? data.appLicenseExpiresAt
        : undefined,
    appLockScope: data.appLockScope === 'always' ? 'always' : 'downloaded_only',
    appUnlockCounter:
      typeof data.appUnlockCounter === 'number' && Number.isFinite(data.appUnlockCounter)
        ? Math.max(0, Math.round(data.appUnlockCounter))
        : 0,
    allowLocalApp: data.allowLocalApp !== false,
    dailyLimitMinutes:
      typeof data.dailyLimitMinutes === 'number' && Number.isFinite(data.dailyLimitMinutes)
        ? Math.max(0, Math.min(1440, Math.round(data.dailyLimitMinutes)))
        : undefined,
  };
}

export async function checkCloudDirectoryInitialized(): Promise<{
  initialized: boolean;
  authError?: string;
}> {
  try {
    const anon = await ensureAnonymousFirebaseSession();
    if (!anon.ok) {
      return {
        initialized: false,
        authError: anon.errorCode === 'offline' ? undefined : anon.errorMessage,
      };
    }
    const snap = await getDoc(doc(db, 'auth_meta', 'directory_status'));
    return { initialized: Boolean(snap.exists() && snap.data()?.initialized) };
  } catch {
    return { initialized: false };
  }
}

export async function authenticateUserViaCloudDirectory(
  usernameInput: string,
  passwordInput: string
): Promise<CloudAuthLookupResult> {
  const cleanUsername = usernameInput.trim();
  if (!cleanUsername) return { status: 'not_found', directoryInitialized: false };

  const anon = await ensureAnonymousFirebaseSession();
  if (!anon.ok) {
    if (anon.errorCode === 'offline') {
      return { status: 'offline', errorMessage: anon.errorMessage };
    }
    return { status: 'auth_disabled', errorMessage: anon.errorMessage };
  }

  const lookupHash = await computeUsernameLookupHash(cleanUsername);
  const path = `auth_directory/${lookupHash}`;
  try {
    const snap = await getDoc(doc(db, 'auth_directory', lookupHash));
    if (!snap.exists()) {
      let directoryInitialized = false;
      try {
        const metaSnap = await getDoc(doc(db, 'auth_meta', 'directory_status'));
        directoryInitialized = Boolean(metaSnap.exists() && metaSnap.data()?.initialized);
      } catch {
        directoryInitialized = false;
      }
      return { status: 'not_found', directoryInitialized };
    }

    const data = snap.data();
    const passwordHash = typeof data.passwordHash === 'string' ? data.passwordHash : '';
    const passwordSalt = typeof data.passwordSalt === 'string' ? data.passwordSalt : '';

    const verified =
      (await verifyPasswordAgainstHash(passwordInput, passwordHash, passwordSalt)) ||
      (await verifyPasswordAgainstHash(passwordInput.trim(), passwordHash, passwordSalt));

    if (!verified) {
      return { status: 'invalid_password' };
    }

    if (data.status === 'suspended') {
      return { status: 'suspended' };
    }

    return {
      status: 'authenticated',
      user: mapDirectoryEntryToAuthUser(data, cleanUsername),
      directoryInitialized: true,
    };
  } catch (error: any) {
    const msg = String(error?.message || '').toLowerCase();
    if (msg.includes('offline') || msg.includes('network')) {
      return { status: 'offline' };
    }
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function subscribeSingleAuthDirectoryEntry(
  username: string,
  onUpdate: (entry: AuthUser | null) => void,
  shouldCancel?: () => boolean
): Promise<() => void> {
  const cleanUsername = (username || '').trim();
  if (!cleanUsername || shouldCancel?.()) return () => {};
  const anon = await ensureAnonymousFirebaseSession();
  if (!anon.ok || shouldCancel?.() || !auth.currentUser) return () => {};

  const lookupHash = await computeUsernameLookupHash(cleanUsername);
  if (shouldCancel?.() || !auth.currentUser) return () => {};
  const path = `auth_directory/${lookupHash}`;
  return onSnapshot(
    doc(db, 'auth_directory', lookupHash),
    (snap) => {
      if (shouldCancel?.()) return;
      if (!snap.exists()) {
        onUpdate(null);
        return;
      }
      onUpdate(mapDirectoryEntryToAuthUser(snap.data(), cleanUsername));
    },
    (err) => {
      if (shouldCancel?.() || !auth.currentUser) {
        return;
      }
      handleFirestoreError(err, OperationType.GET, path);
    }
  );
}

export function subscribeFirestoreDirectory(callbacks: {
  onAuthChange: (fbUser: FirebaseUser | null) => void;
  onCloudUsers: (users: AuthUser[], isFullDirectory: boolean) => void;
  onCloudLogs: (logs: UserAccessLog[]) => void;
}): () => void {
  let unsubUsers: (() => void) | null = null;
  let unsubLogs: (() => void) | null = null;
  let backfilledDirectoryInSession = false;

  const cleanupDataListeners = () => {
    if (unsubUsers) {
      unsubUsers();
      unsubUsers = null;
    }
    if (unsubLogs) {
      unsubLogs();
      unsubLogs = null;
    }
  };

  const unsubAuth = onAuthStateChanged(auth, (fbUser) => {
    cleanupDataListeners();
    callbacks.onAuthChange(fbUser);

    if (!fbUser || !fbUser.emailVerified || !fbUser.email) {
      return;
    }

    const emailLower = fbUser.email.trim().toLowerCase();
    const isSuperAdmin = emailLower === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();

    if (isSuperAdmin) {
      void ensureBootstrappedAdminDoc(fbUser).catch(() => {});

      unsubUsers = onSnapshot(
        collection(db, 'app_users'),
        (snap) => {
          const users = snap.docs.map((d) => ({
            ...mapDocToAuthUser(d.data()),
            syncedFromCloud: true,
          }));
          if (!backfilledDirectoryInSession && users.length > 0) {
            backfilledDirectoryInSession = true;
            void (async () => {
              let wroteAny = false;
              for (const u of users) {
                if (u.passwordHash && u.passwordSalt) {
                  await syncAuthDirectoryEntryForUser(u, u.passwordHash, u.passwordSalt).catch(
                    () => {}
                  );
                  wroteAny = true;
                }
              }
              if (wroteAny) {
                await ensureAuthMetaInitialized().catch(() => {});
              }
            })();
          }
          callbacks.onCloudUsers(users, true);
        },
        (err) => {
          if (!auth.currentUser) return;
          handleFirestoreError(err, OperationType.LIST, 'app_users');
        }
      );

      unsubLogs = onSnapshot(
        collection(db, 'access_logs'),
        (snap) => {
          const logs = snap.docs
            .map((d) => mapDocToAccessLog(d.data()))
            .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
          callbacks.onCloudLogs(logs);
        },
        (err) => {
          if (!auth.currentUser) return;
          handleFirestoreError(err, OperationType.LIST, 'access_logs');
        }
      );
    } else {
      unsubUsers = onSnapshot(
        query(collection(db, 'app_users'), where('email', '==', emailLower)),
        (snap) => {
          const users = snap.docs.map((d) => ({
            ...mapDocToAuthUser(d.data()),
            syncedFromCloud: true,
          }));
          callbacks.onCloudUsers(users, false);
        },
        (err) => {
          if (!auth.currentUser) return;
          handleFirestoreError(err, OperationType.LIST, 'app_users');
        }
      );
    }
  });

  return () => {
    cleanupDataListeners();
    unsubAuth();
  };
}
