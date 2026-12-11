import { useEffect, useState } from 'react';
import { grantUtils, type Grant } from '../subscription/grantUtils';
import { settingsUtils, type SubscriptionSettings } from '../subscription/settingsUtils';
import { subscriptionUtils } from '../subscription/subscriptionUtils';
import { useAuth } from './useAuth';

type SubscriptionSource = {
  grant: Grant | null;
  settings: SubscriptionSettings;
};

type LoadedSource = SubscriptionSource & {
  email: string;
};

const sourceCache = new Map<string, SubscriptionSource>();

const loadSource = async (email: string) => {
  const [grant, settings] = await Promise.allSettled([grantUtils.read(email), settingsUtils.read()]);
  const source: SubscriptionSource = {
    grant: grant.status === 'fulfilled' ? grant.value : null,
    settings: settings.status === 'fulfilled' ? settings.value : settingsUtils.FALLBACK_SETTINGS,
  };
  if (grant.status === 'rejected') console.error(grant.reason);
  if (settings.status === 'rejected') console.error(settings.reason);
  if (grant.status === 'fulfilled' && settings.status === 'fulfilled') sourceCache.set(email, source);
  return source;
};

const useSubscription = () => {
  const { user } = useAuth();
  const email = user?.emailVerified ? user.email : null;
  const [loaded, setLoaded] = useState<LoadedSource | null>(null);

  useEffect(() => {
    if (!email || sourceCache.has(email)) return;

    let isActive = true;
    void loadSource(email).then((source) => {
      if (isActive) setLoaded({ email, ...source });
    });
    return () => {
      isActive = false;
    };
  }, [email]);

  const isReady = !email || sourceCache.has(email) || loaded?.email === email;
  const loadedSource = loaded?.email === email ? loaded : null;
  const source = (email ? sourceCache.get(email) : null) ?? loadedSource;
  const grant = source?.grant ?? null;
  const settings = source?.settings ?? settingsUtils.FALLBACK_SETTINGS;
  const plan = subscriptionUtils.getPlan(grant, settings);
  const state = {
    isGifted: grant !== null && grant.plan !== 'free',
    isBeta: settings.isBeta,
    hasGrant: grant !== null,
  };

  return {
    status: isReady ? 'ready' : 'loading',
    plan,
    isGifted: state.isGifted,
    isBeta: state.isBeta,
    isBetaPlan: state.isBeta && !state.hasGrant,
    planLabel: subscriptionUtils.getPlanLabel({ ...state, plan, isLoading: !isReady }),
    badge: subscriptionUtils.getBadge(state),
  };
};

export { useSubscription };
