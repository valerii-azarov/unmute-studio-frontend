import { useCallback, useRef, useState } from 'react';
import { routeUtils } from '../routes/utils/routeUtils';

type Leave = () => Promise<void>;

const useLeaveEditor = () => {
  const [isLeaving, setIsLeaving] = useState(false);
  const leaveRef = useRef<Leave | null>(null);

  const setLeave = useCallback((leave: Leave | null) => {
    leaveRef.current = leave;
  }, []);

  const leave = async () => {
    if (isLeaving) return;

    setIsLeaving(true);
    try {
      await leaveRef.current?.();
    } catch (error) {
      console.error(error);
    }
    routeUtils.goHome();
  };

  return { isLeaving, setLeave, leave };
};

export { useLeaveEditor };
