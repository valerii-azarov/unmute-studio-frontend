import { doc, getDoc } from 'firebase/firestore/lite';
import { subscriptionConfig } from '../config/subscriptionConfig';
import { REMOTE_TIMEOUT_MS } from '../designs/designCloudUtils';
import { firestore } from '../firebase/firestore';
import { asyncUtils } from '../utils/asyncUtils';
import { isPlanId, type PlanId } from './planTypes';

type SubscriptionSettings = {
  defaultPlan: PlanId;
  isBeta: boolean;
};

const SETTINGS_COLLECTION = 'settings';
const SUBSCRIPTION_DOCUMENT = 'subscription';

const FALLBACK_SETTINGS: SubscriptionSettings = {
  defaultPlan: subscriptionConfig.defaultPlan,
  isBeta: subscriptionConfig.isBeta,
};

const read = async (): Promise<SubscriptionSettings> => {
  if (!firestore.database) return FALLBACK_SETTINGS;

  const reference = doc(firestore.database, SETTINGS_COLLECTION, SUBSCRIPTION_DOCUMENT);
  const snapshot = await asyncUtils.withTimeout(getDoc(reference), REMOTE_TIMEOUT_MS);
  const data = snapshot.data();
  return {
    defaultPlan: isPlanId(data?.defaultPlan) ? data.defaultPlan : FALLBACK_SETTINGS.defaultPlan,
    isBeta: typeof data?.isBeta === 'boolean' ? data.isBeta : FALLBACK_SETTINGS.isBeta,
  };
};

const settingsUtils = {
  FALLBACK_SETTINGS,
  read,
};

export type { SubscriptionSettings };
export { settingsUtils };
