const PLAN_IDS = ['free', 'lite', 'pro'] as const;

const PLAN_FEATURES = [
  'fullPhotoEditor',
  'carousel',
  'largeCarousel',
  'brush',
  'userTemplates',
  'backgroundStyles',
  'cloudDesigns',
  'personInFront',
  'textCombos',
  'textEffects',
  'largeCollages',
  'backgroundPatterns',
  'stickerPacks',
  'elementPacks',
  'colorPalettes',
  'fontLibrary',
  'photoMasks',
  'iconLibrary',
  'layerNames',
  'profileGrid',
  'backgroundGradients',
  'photoPro',
  'exportFormats',
  'highResolution',
] as const;

type PlanId = (typeof PLAN_IDS)[number];

type PlanFeature = (typeof PLAN_FEATURES)[number];

const isPlanId = (value: unknown): value is PlanId => PLAN_IDS.some((plan) => plan === value);

const isPlanFeature = (value: unknown): value is PlanFeature => PLAN_FEATURES.some((feature) => feature === value);

export type { PlanFeature, PlanId };
export { PLAN_IDS, isPlanFeature, isPlanId };
