import { doc, getDoc } from 'firebase/firestore/lite';
import { REMOTE_TIMEOUT_MS } from '../designs/designCloudUtils';
import { firestore } from '../firebase/firestore';
import { asyncUtils } from '../utils/asyncUtils';

type Grant = {
  note: string | null;
};

const GRANTS_COLLECTION = 'grants';
const GRANTED_PLAN = 'pro';

const toGrantId = (email: string) => email.trim().toLowerCase();

const read = async (email: string): Promise<Grant | null> => {
  if (!firestore.database) return null;

  const reference = doc(firestore.database, GRANTS_COLLECTION, toGrantId(email));
  const snapshot = await asyncUtils.withTimeout(getDoc(reference), REMOTE_TIMEOUT_MS);
  const data = snapshot.data();
  if (!data || data.plan !== GRANTED_PLAN) return null;

  return { note: typeof data.note === 'string' && data.note.trim() ? data.note.trim() : null };
};

const grantUtils = {
  read,
};

export type { Grant };
export { grantUtils };
