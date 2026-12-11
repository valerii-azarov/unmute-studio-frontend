import { useCallback, useRef, useState } from 'react';
import type { Route } from '../routes/routes';
import { routeUtils } from '../routes/utils/routeUtils';

type Leave = () => Promise<void>;

const useLeaveEditor = () => {
  const [isLeaving, setIsLeaving] = useState(false);
  const leaveRef = useRef<Leave | null>(null);

  const setLeave = useCallback((leave: Leave | null) => {
    leaveRef.current = leave;
  }, []);

  const flush = async () => {
    setIsLeaving(true);
    try {
      await leaveRef.current?.();
    } catch (error) {
      console.error(error);
    }
  };

  const leave = async () => {
    if (isLeaving) return;

    await flush();
    routeUtils.goHome();
  };

  const leaveTo = async (route: Route) => {
    if (isLeaving) return;

    await flush();
    routeUtils.openFromHome(route);
  };

  return { isLeaving, setLeave, leave, leaveTo };
};

export { useLeaveEditor };
