import type { PlanId } from '../subscription/planTypes';

const DEFAULT_PLAN: PlanId = 'free';
const BACKGROUND_REMOVAL_LIMITS: Record<PlanId, number | null> = { free: 3, lite: 30, pro: null };

const subscriptionConfig = {
  isBeta: true,
  defaultPlan: DEFAULT_PLAN,
  backgroundRemovalLimits: BACKGROUND_REMOVAL_LIMITS,
};

export { subscriptionConfig };
