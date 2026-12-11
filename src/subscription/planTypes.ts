const PLAN_IDS = ['free', 'lite', 'pro'] as const;

type PlanId = (typeof PLAN_IDS)[number];

type PlanFeature =
  'fullPhotoEditor' | 'carousel' | 'brush' | 'userTemplates' | 'backgroundStyles' | 'cloudDesigns' | 'personInFront';

const isPlanId = (value: unknown): value is PlanId => PLAN_IDS.some((plan) => plan === value);

export type { PlanFeature, PlanId };
export { PLAN_IDS, isPlanId };
