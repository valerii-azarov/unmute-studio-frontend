import { useState, useSyncExternalStore } from 'react';
import { subscriptionUtils } from '../subscription/subscriptionUtils';
import { upgradeStore } from '../subscription/upgradeStore';
import { useSubscription } from './useSubscription';

const useUpgradePrompt = () => {
  const feature = useSyncExternalStore(upgradeStore.subscribe, upgradeStore.getFeature);
  const { canChoose, choosePlan } = useSubscription();
  const [isChoosing, setIsChoosing] = useState(false);
  const [hasError, setHasError] = useState(false);
  const requiredPlan = feature ? subscriptionUtils.getRequiredPlan(feature) : null;

  const close = () => {
    setHasError(false);
    upgradeStore.close();
  };

  const upgrade = async () => {
    if (!requiredPlan || isChoosing) return;

    setIsChoosing(true);
    setHasError(false);
    try {
      await choosePlan(requiredPlan);
      upgradeStore.close();
    } catch (error) {
      console.error(error);
      setHasError(true);
    } finally {
      setIsChoosing(false);
    }
  };

  return { feature, requiredPlan, canChoose, isChoosing, hasError, close, upgrade };
};

export { useUpgradePrompt };
