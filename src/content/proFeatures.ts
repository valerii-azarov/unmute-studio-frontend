import type { PlanId } from '../subscription/planTypes';
import type { EditorTab } from './types';

const TAB_PLANS: Partial<Record<EditorTab, PlanId>> = {
  brand: 'lite',
  video: 'pro',
  audio: 'pro',
  motion: 'pro',
  resize: 'pro',
  check: 'pro',
  planner: 'pro',
  comments: 'pro',
  bio: 'pro',
};

const proFeatures = {
  getTabPlan: (tab: EditorTab) => TAB_PLANS[tab] ?? null,
};

export { proFeatures };
