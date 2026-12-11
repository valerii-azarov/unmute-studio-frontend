const PLAN_IDS = ['free', 'lite', 'pro'] as const;

type PlanId = (typeof PLAN_IDS)[number];

const isPlanId = (value: unknown): value is PlanId => PLAN_IDS.some((plan) => plan === value);

export type { PlanId };
export { PLAN_IDS, isPlanId };
