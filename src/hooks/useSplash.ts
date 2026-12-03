import { splashConfig } from '../config/splashConfig';
import { useDelayedFlag } from './useDelayedFlag';

const useSplash = (isAuthLoading: boolean) => {
  const isCheckMinDone = useDelayedFlag(splashConfig.checkMinMs);
  const isChecking = isAuthLoading || !isCheckMinDone;
  const isOpeningDone = useDelayedFlag(splashConfig.openingMs, !isChecking);
  const isBooting = isChecking || !isOpeningDone;
  const isHidden = useDelayedFlag(splashConfig.exitMs, !isBooting);

  return { isChecking, isVisible: !isHidden, isLeaving: !isBooting };
};

export { useSplash };
