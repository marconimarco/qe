import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
  Timestamp,
} from 'firebase/firestore';
import { auth, db } from '../firebase';
import { ensureAnonymousFirebaseSession, isFirebaseAdminActive } from './firebaseSync';
import { LanguageCode } from '../types';

export type AccessRequestStatus = 'pending' | 'reviewed' | 'approved' | 'declined';

export interface AccessRequestRecord {
  id: string;
  fullName: string;
  email: string;
  organization: string;
  intendedUse: string;
  privacyAccepted: boolean;
  language?: LanguageCode;
  status: AccessRequestStatus;
  createdAt: string;
  storage: 'cloud' | 'local';
}

const LOCAL_REQUESTS_KEY = 'spark_quantum_access_requests_v1';

function readLocalRequests(): AccessRequestRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_REQUESTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalRequests(list: AccessRequestRecord[]): void {
  try {
    localStorage.setItem(LOCAL_REQUESTS_KEY, JSON.stringify(list.slice(0, 100)));
  } catch {
    // ignore storage quota errors
  }
}

function toIso(val: unknown): string {
  if (typeof val === 'string' && val.trim()) return val;
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (val && typeof (val as { toDate?: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  return new Date().toISOString();
}

export async function submitAccessRequest(input: {
  fullName: string;
  email: string;
  organization: string;
  intendedUse: string;
  privacyAccepted: boolean;
  language: LanguageCode;
}): Promise<{ ok: boolean; storage: 'cloud' | 'local'; requestId: string }> {
  const fullName = input.fullName.trim().slice(0, 120);
  const email = input.email.trim().toLowerCase().slice(0, 128);
  const organization = input.organization.trim().slice(0, 160);
  const intendedUse = input.intendedUse.trim().slice(0, 1000);
  const requestId = `req_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const nowIso = new Date().toISOString();

  // Save a local copy first so admin on this browser always sees it too.
  let savedToCloud = false;

  try {
    const anon = await ensureAnonymousFirebaseSession();
    const uid = auth.currentUser?.uid;
    if (anon.ok && uid) {
      await setDoc(doc(db, 'access_requests', requestId), {
        id: requestId,
        uid,
        fullName,
        email,
        organization,
        intendedUse,
        privacyAccepted: true,
        language: input.language.slice(0, 5),
        status: 'pending',
        createdAt: serverTimestamp(),
      });
      savedToCloud = true;
    }
  } catch {
    // Graceful local-only fallback when offline or Firebase anonymous auth is disabled.
    savedToCloud = false;
  }

  const record: AccessRequestRecord = {
    id: requestId,
    fullName,
    email,
    organization,
    intendedUse,
    privacyAccepted: true,
    language: input.language,
    status: 'pending',
    createdAt: nowIso,
    storage: savedToCloud ? 'cloud' : 'local',
  };

  if (!savedToCloud) {
    const localList = readLocalRequests();
    writeLocalRequests([record, ...localList]);
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('quantum_access_requests_updated'));
  }

  return { ok: true, storage: savedToCloud ? 'cloud' : 'local', requestId };
}

export async function listAccessRequestsForAdmin(): Promise<AccessRequestRecord[]> {
  const local = readLocalRequests();
  if (!isFirebaseAdminActive()) {
    return local.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  try {
    const snap = await getDocs(collection(db, 'access_requests'));
    const cloud: AccessRequestRecord[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id || d.id),
        fullName: String(data.fullName || ''),
        email: String(data.email || ''),
        organization: String(data.organization || ''),
        intendedUse: String(data.intendedUse || ''),
        privacyAccepted: Boolean(data.privacyAccepted),
        language: (typeof data.language === 'string' ? data.language : 'it') as LanguageCode,
        status: (data.status || 'pending') as AccessRequestStatus,
        createdAt: toIso(data.createdAt),
        storage: 'cloud',
      };
    });

    const seen = new Set(cloud.map((r) => r.id));
    const merged = [...cloud, ...local.filter((r) => !seen.has(r.id))];
    return merged.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch {
    return local.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
}

export async function updateAccessRequestStatus(
  record: AccessRequestRecord,
  status: AccessRequestStatus
): Promise<boolean> {
  if (record.storage === 'cloud' && isFirebaseAdminActive()) {
    try {
      await updateDoc(doc(db, 'access_requests', record.id), { status });
      return true;
    } catch {
      return false;
    }
  }
  const local = readLocalRequests();
  const next = local.map((r) => (r.id === record.id ? { ...r, status } : r));
  writeLocalRequests(next);
  return true;
}

export async function deleteAccessRequestRecord(record: AccessRequestRecord): Promise<boolean> {
  if (record.storage === 'cloud' && isFirebaseAdminActive()) {
    try {
      await deleteDoc(doc(db, 'access_requests', record.id));
      return true;
    } catch {
      return false;
    }
  }
  const local = readLocalRequests();
  writeLocalRequests(local.filter((r) => r.id !== record.id));
  return true;
}
