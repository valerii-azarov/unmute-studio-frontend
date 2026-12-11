import type { PlanId } from '../subscription/planTypes';

const BETA_PLAN: PlanId = 'pro';
const BACKGROUND_REMOVAL_LIMITS: Record<PlanId, number | null> = { free: 3, lite: 30, pro: null };

const subscriptionConfig = {
  isBeta: true,
  betaPlan: BETA_PLAN,
  backgroundRemovalLimits: BACKGROUND_REMOVAL_LIMITS,
};

export { subscriptionConfig };
