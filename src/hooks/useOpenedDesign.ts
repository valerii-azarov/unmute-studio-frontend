import { useEffect, useRef, useState } from 'react';
import { designLibraryUtils, type OpenedDesign } from '../utils/designLibraryUtils';

type OpenedState = {
  isReady: boolean;
  opened: OpenedDesign | null;
};

const useOpenedDesign = (uid: string | null, designId: string) => {
  const [state, setState] = useState<OpenedState>({ isReady: false, opened: null });
  const requestRef = useRef<{ key: string; promise: Promise<OpenedDesign | null> } | null>(null);

  useEffect(() => {
    if (!uid) return;
    let isActive = true;
    const key = `${uid}:${designId}`;
    if (requestRef.current?.key !== key) {
      const promise =
        designLibraryUtils.takePrefetched(designId) ??
        designLibraryUtils.openDesign(uid, designId).catch((error: unknown) => {
          console.error(error);
          return null;
        });
      requestRef.current = { key, promise };
    }
    requestRef.current.promise.then((opened) => {
      if (isActive) setState({ isReady: true, opened });
    });
    return () => {
      isActive = false;
    };
  }, [uid, designId]);

  return state;
};

export { useOpenedDesign };
