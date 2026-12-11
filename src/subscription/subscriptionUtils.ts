import { subscriptionConfig } from '../config/subscriptionConfig';
import { ui } from '../content/ui';
import type { Grant } from './grantUtils';
import type { PlanId } from './planTypes';
import type { SubscriptionSettings } from './settingsUtils';

type PlanState = {
  plan: PlanId;
  isGifted: boolean;
  isBeta: boolean;
  hasGrant: boolean;
};

type PlanLabelInput = PlanState & {
  isLoading: boolean;
};

const getPlan = (grant: Grant | null, settings: SubscriptionSettings): PlanId => grant?.plan ?? settings.defaultPlan;

const getPlanLabel = ({ isLoading, plan, isGifted, isBeta, hasGrant }: PlanLabelInput) => {
  const texts = ui.subscription;
  if (isLoading) return texts.planLoading;
  if (isGifted) return texts.planGift[plan];
  return isBeta && !hasGrant ? texts.planBeta[plan] : texts.planCurrent[plan];
};

const getBadge = ({ isGifted, isBeta, hasGrant }: Omit<PlanState, 'plan'>) => {
  if (isGifted) return ui.subscription.giftBadge;
  return isBeta && !hasGrant ? ui.subscription.betaBadge : null;
};

const getRemovalLimit = (plan: PlanId) => subscriptionConfig.backgroundRemovalLimits[plan];

const subscriptionUtils = {
  getPlan,
  getPlanLabel,
  getBadge,
  getRemovalLimit,
};

export { subscriptionUtils };
