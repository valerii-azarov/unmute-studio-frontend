import { subscriptionConfig } from '../config/subscriptionConfig';
import { ui } from '../content/ui';
import type { Grant } from './grantUtils';
import { PLAN_IDS, type PlanFeature, type PlanId } from './planTypes';
import type { SubscriptionSettings } from './settingsUtils';

type PlanInput = {
  grant: Grant | null;
  choice: PlanId | null;
  settings: SubscriptionSettings;
};

type PlanLabelInput = {
  plan: PlanId;
  isGifted: boolean;
  isLoading: boolean;
};

const getPlan = ({ grant, choice, settings }: PlanInput): PlanId => grant?.plan ?? choice ?? settings.defaultPlan;

const getPlanLabel = ({ plan, isGifted, isLoading }: PlanLabelInput) => {
  const texts = ui.subscription;
  if (isLoading) return texts.planLoading;
  return isGifted ? texts.planGift[plan] : texts.planCurrent[plan];
};

const getRemovalLimit = (plan: PlanId) => subscriptionConfig.backgroundRemovalLimits[plan];

const getRequiredPlan = (feature: PlanFeature) => subscriptionConfig.featurePlans[feature];

const hasPlan = (plan: PlanId, requiredPlan: PlanId) => PLAN_IDS.indexOf(plan) >= PLAN_IDS.indexOf(requiredPlan);

const hasFeature = (plan: PlanId, feature: PlanFeature) => hasPlan(plan, getRequiredPlan(feature));

const subscriptionUtils = {
  giftBadge: ui.subscription.giftBadge,
  getPlan,
  getPlanLabel,
  getRemovalLimit,
  getRequiredPlan,
  hasPlan,
  hasFeature,
};

export { subscriptionUtils };
