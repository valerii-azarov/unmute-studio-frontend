import { choiceUtils } from './choiceUtils';
import { grantUtils, type Grant } from './grantUtils';
import type { PlanId } from './planTypes';
import { settingsUtils, type SubscriptionSettings } from './settingsUtils';

type Account = {
  uid: string;
  email: string;
};

type SubscriptionSource = {
  grant: Grant | null;
  choice: PlanId | null;
  settings: SubscriptionSettings;
};

const sources = new Map<string, SubscriptionSource>();
const loading = new Set<string>();
const listeners = new Set<() => void>();

const notify = () => listeners.forEach((listener) => listener());

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const getSource = (uid: string) => sources.get(uid) ?? null;

const getValue = <T>(result: PromiseSettledResult<T>, fallback: T) => {
  if (result.status === 'fulfilled') return result.value;

  console.error(result.reason);
  return fallback;
};

const load = async ({ uid, email }: Account) => {
  if (sources.has(uid) || loading.has(uid)) return;

  loading.add(uid);
  const results = await Promise.allSettled([grantUtils.read(email), choiceUtils.read(uid), settingsUtils.read()]);
  loading.delete(uid);
  sources.set(uid, {
    grant: getValue(results[0], null),
    choice: getValue(results[1], null),
    settings: getValue(results[2], settingsUtils.FALLBACK_SETTINGS),
  });
  notify();
};

const choose = async (uid: string, plan: PlanId) => {
  await choiceUtils.write(uid, plan);
  const source = sources.get(uid);
  if (source) sources.set(uid, { ...source, choice: plan });
  notify();
};

const subscriptionStore = {
  subscribe,
  getSource,
  load,
  choose,
};

export type { SubscriptionSource };
export { subscriptionStore };
