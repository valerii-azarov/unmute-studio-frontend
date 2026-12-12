import type { PhotoTab } from '../photo/photoTypes';
import type { PlanFeature, PlanId } from '../subscription/planTypes';

const DEFAULT_PLAN: PlanId = 'free';
const BACKGROUND_REMOVAL_LIMITS: Record<PlanId, number | null> = { free: 3, lite: 30, pro: null };
const PAGE_LIMITS: Record<PlanId, number> = { free: 1, lite: 3, pro: 10 };
const FEATURE_PLANS: Record<PlanFeature, PlanId> = {
  fullPhotoEditor: 'lite',
  carousel: 'lite',
  largeCarousel: 'pro',
  brush: 'pro',
  userTemplates: 'pro',
  backgroundStyles: 'pro',
  cloudDesigns: 'pro',
  personInFront: 'pro',
  textCombos: 'lite',
  textEffects: 'pro',
  largeCollages: 'lite',
  backgroundPatterns: 'lite',
  stickerPacks: 'lite',
  elementPacks: 'lite',
  colorPalettes: 'lite',
  fontLibrary: 'lite',
  photoMasks: 'lite',
  iconLibrary: 'lite',
  layerNames: 'lite',
  profileGrid: 'lite',
  backgroundGradients: 'lite',
  photoPro: 'pro',
  exportFormats: 'lite',
  highResolution: 'pro',
};
const BASIC_PHOTO_TABS: PhotoTab[] = ['crop', 'filters', 'light'];

const subscriptionConfig = {
  isBeta: true,
  defaultPlan: DEFAULT_PLAN,
  backgroundRemovalLimits: BACKGROUND_REMOVAL_LIMITS,
  pageLimits: PAGE_LIMITS,
  featurePlans: FEATURE_PLANS,
  basicPhotoTabs: BASIC_PHOTO_TABS,
};

export { subscriptionConfig };
