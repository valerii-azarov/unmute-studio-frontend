import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore/lite';
import { REMOTE_TIMEOUT_MS } from '../designs/designCloudUtils';
import { firestore } from '../firebase/firestore';
import { asyncUtils } from '../utils/asyncUtils';
import { isPlanId, type PlanId } from './planTypes';

const USERS_COLLECTION = 'users';
const PLAN_COLLECTION = 'plan';
const CURRENT_DOCUMENT = 'current';

const getReference = (uid: string) => {
  if (!firestore.database) return null;
  return doc(firestore.database, USERS_COLLECTION, uid, PLAN_COLLECTION, CURRENT_DOCUMENT);
};

const read = async (uid: string): Promise<PlanId | null> => {
  const reference = getReference(uid);
  if (!reference) return null;

  const snapshot = await asyncUtils.withTimeout(getDoc(reference), REMOTE_TIMEOUT_MS);
  const plan = snapshot.data()?.plan;
  return isPlanId(plan) ? plan : null;
};

const write = async (uid: string, plan: PlanId) => {
  const reference = getReference(uid);
  if (!reference) throw new Error('Firestore is not configured');

  await asyncUtils.withTimeout(setDoc(reference, { plan, updatedAt: serverTimestamp() }), REMOTE_TIMEOUT_MS);
};

const choiceUtils = {
  read,
  write,
};

export { choiceUtils };
