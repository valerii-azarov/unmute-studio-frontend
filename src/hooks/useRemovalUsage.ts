import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { subscriptionUtils } from '../subscription/subscriptionUtils';
import { usageStore } from '../subscription/usageStore';
import { useAuth } from './useAuth';
import { useSubscription } from './useSubscription';

const useRemovalUsage = () => {
  const { user } = useAuth();
  const { plan } = useSubscription();
  const uid = user?.uid ?? null;
  const removals = useSyncExternalStore(usageStore.subscribe, () => (uid ? usageStore.getRemovals(uid) : null));
  const limit = subscriptionUtils.getRemovalLimit(plan);
  const remaining = limit === null || removals === null ? null : Math.max(0, limit - removals);

  useEffect(() => {
    if (uid) void usageStore.load(uid);
  }, [uid]);

  const addRemoval = useCallback(() => {
    if (!uid) return;
    usageStore.addRemoval(uid).catch((error: unknown) => console.error(error));
  }, [uid]);

  return { removals, limit, remaining, isLimitReached: remaining === 0, addRemoval };
};

export { useRemovalUsage };
