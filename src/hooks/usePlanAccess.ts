import { subscriptionConfig } from '../config/subscriptionConfig';
import type { CloudAccess } from '../design/types';
import { PRO_PHOTO_TABS } from '../photo/photoPresets';
import type { PhotoTab } from '../photo/photoTypes';
import type { PlanFeature, PlanId } from '../subscription/planTypes';
import { subscriptionUtils } from '../subscription/subscriptionUtils';
import { upgradeStore } from '../subscription/upgradeStore';
import { useSubscription } from './useSubscription';

const usePlanAccess = () => {
  const { plan, status } = useSubscription();
  const can = (feature: PlanFeature) => subscriptionUtils.hasFeature(plan, feature);

  const getPhotoTabFeature = (tab: PhotoTab): PlanFeature =>
    PRO_PHOTO_TABS.includes(tab) ? 'photoPro' : 'fullPhotoEditor';

  const canUsePhotoTab = (tab: PhotoTab) => {
    if (PRO_PHOTO_TABS.includes(tab)) return can('photoPro');

    return can('fullPhotoEditor') || subscriptionConfig.basicPhotoTabs.includes(tab);
  };

  const getPageFeature = (pageCount: number): PlanFeature =>
    pageCount < subscriptionConfig.pageLimits.lite ? 'carousel' : 'largeCarousel';

  const cloudAccess: CloudAccess = status === 'loading' ? 'unknown' : can('cloudDesigns') ? 'allowed' : 'blocked';

  return {
    plan,
    cloudAccess,
    pageLimit: subscriptionConfig.pageLimits[plan],
    getPageFeature,
    can,
    hasPlan: (requiredPlan: PlanId) => subscriptionUtils.hasPlan(plan, requiredPlan),
    canUsePhotoTab,
    getPhotoTabFeature,
    getRequiredPlan: subscriptionUtils.getRequiredPlan,
    requestUpgrade: upgradeStore.request,
  };
};

export { usePlanAccess };
