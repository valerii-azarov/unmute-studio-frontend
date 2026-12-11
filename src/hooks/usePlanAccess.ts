import { subscriptionConfig } from '../config/subscriptionConfig';
import type { CloudAccess } from '../design/types';
import type { PhotoTab } from '../photo/photoTypes';
import type { PlanFeature, PlanId } from '../subscription/planTypes';
import { subscriptionUtils } from '../subscription/subscriptionUtils';
import { upgradeStore } from '../subscription/upgradeStore';
import { useSubscription } from './useSubscription';

const usePlanAccess = () => {
  const { plan, status } = useSubscription();
  const can = (feature: PlanFeature) => subscriptionUtils.hasFeature(plan, feature);

  const cloudAccess: CloudAccess = status === 'loading' ? 'unknown' : can('cloudDesigns') ? 'allowed' : 'blocked';

  return {
    plan,
    cloudAccess,
    pageLimit: subscriptionConfig.pageLimits[plan],
    can,
    hasPlan: (requiredPlan: PlanId) => subscriptionUtils.hasPlan(plan, requiredPlan),
    canUsePhotoTab: (tab: PhotoTab) => can('fullPhotoEditor') || subscriptionConfig.basicPhotoTabs.includes(tab),
    getRequiredPlan: subscriptionUtils.getRequiredPlan,
    requestUpgrade: upgradeStore.request,
  };
};

export { usePlanAccess };
