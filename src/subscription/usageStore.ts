import { doc, getDoc, increment, serverTimestamp, setDoc } from 'firebase/firestore/lite';
import { REMOTE_TIMEOUT_MS } from '../designs/designCloudUtils';
import { firestore } from '../firebase/firestore';
import { asyncUtils } from '../utils/asyncUtils';

const USERS_COLLECTION = 'users';
const USAGE_COLLECTION = 'usage';
const MONTH_ID_LENGTH = 7;

const counts = new Map<string, number>();
const loading = new Set<string>();
const listeners = new Set<() => void>();

const getMonthId = () => new Date().toISOString().slice(0, MONTH_ID_LENGTH);

const getKey = (uid: string) => `${uid}:${getMonthId()}`;

const notify = () => listeners.forEach((listener) => listener());

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const getRemovals = (uid: string) => counts.get(getKey(uid)) ?? null;

const getReference = (uid: string) => {
  if (!firestore.database) return null;
  return doc(firestore.database, USERS_COLLECTION, uid, USAGE_COLLECTION, getMonthId());
};

const load = async (uid: string) => {
  const key = getKey(uid);
  const reference = getReference(uid);
  if (!reference || counts.has(key) || loading.has(key)) return;

  loading.add(key);
  try {
    const snapshot = await asyncUtils.withTimeout(getDoc(reference), REMOTE_TIMEOUT_MS);
    const removals = snapshot.data()?.backgroundRemovals;
    counts.set(key, typeof removals === 'number' ? removals : 0);
    notify();
  } catch (error) {
    console.error(error);
  } finally {
    loading.delete(key);
  }
};

const addRemoval = async (uid: string) => {
  const key = getKey(uid);
  const reference = getReference(uid);
  if (!reference) return;

  counts.set(key, (counts.get(key) ?? 0) + 1);
  notify();
  await setDoc(reference, { backgroundRemovals: increment(1), updatedAt: serverTimestamp() }, { merge: true });
};

const usageStore = {
  subscribe,
  getRemovals,
  load,
  addRemoval,
};

export { usageStore };
