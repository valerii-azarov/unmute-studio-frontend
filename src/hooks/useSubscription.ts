import { useCallback, useEffect, useSyncExternalStore } from 'react';
import type { PlanId } from '../subscription/planTypes';
import { settingsUtils } from '../subscription/settingsUtils';
import { subscriptionStore } from '../subscription/subscriptionStore';
import { subscriptionUtils } from '../subscription/subscriptionUtils';
import { useAuth } from './useAuth';

const useSubscription = () => {
  const { user } = useAuth();
  const uid = user?.uid ?? null;
  const email = user?.emailVerified ? user.email : null;
  const source = useSyncExternalStore(subscriptionStore.subscribe, () =>
    uid ? subscriptionStore.getSource(uid) : null,
  );

  useEffect(() => {
    if (uid && email) void subscriptionStore.load({ uid, email });
  }, [uid, email]);

  const choosePlan = useCallback(
    (plan: PlanId) => {
      if (!uid) return Promise.reject(new Error('Not signed in'));
      return subscriptionStore.choose(uid, plan);
    },
    [uid],
  );

  const isReady = !uid || !email || source !== null;
  const grant = source?.grant ?? null;
  const settings = source?.settings ?? settingsUtils.FALLBACK_SETTINGS;
  const plan = subscriptionUtils.getPlan({ grant, choice: source?.choice ?? null, settings });
  const isGifted = grant !== null && grant.plan !== 'free';

  return {
    status: isReady ? 'ready' : 'loading',
    plan,
    isGifted,
    isBeta: settings.isBeta,
    canChoose: isReady && uid !== null && grant === null,
    planLabel: subscriptionUtils.getPlanLabel({ plan, isGifted, isLoading: !isReady }),
    badge: isGifted ? subscriptionUtils.giftBadge : null,
    choosePlan,
  };
};

export { useSubscription };
