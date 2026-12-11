import { subscriptionConfig } from '../config/subscriptionConfig';
import { ui } from '../content/ui';
import type { Grant } from './grantUtils';
import type { PlanId } from './planTypes';

type PlanLabelInput = {
  isLoading: boolean;
  plan: PlanId;
  isGifted: boolean;
};

const PLAN_RANKS: Record<PlanId, number> = { free: 0, lite: 1, pro: 2 };

const getPlan = (grant: Grant | null): PlanId => {
  const basePlan: PlanId = subscriptionConfig.isBeta ? subscriptionConfig.betaPlan : 'free';
  if (!grant) return basePlan;

  return PLAN_RANKS[grant.plan] > PLAN_RANKS[basePlan] ? grant.plan : basePlan;
};

const getPlanLabel = ({ isLoading, plan, isGifted }: PlanLabelInput) => {
  const texts = ui.subscription;
  if (isLoading) return texts.planLoading;
  if (isGifted) return texts.planGift[plan];
  return subscriptionConfig.isBeta ? texts.planBeta : texts.planCurrent[plan];
};

const getBadge = (isGifted: boolean) => (isGifted ? ui.subscription.giftBadge : ui.subscription.betaBadge);

const getRemovalLimit = (plan: PlanId) => subscriptionConfig.backgroundRemovalLimits[plan];

const subscriptionUtils = {
  getPlan,
  getPlanLabel,
  getBadge,
  getRemovalLimit,
};

export { subscriptionUtils };
