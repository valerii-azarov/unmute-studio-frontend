import { useEffect, useRef, useState } from 'react';
import { layoutConfig } from '../config/layoutConfig';

const COMPACT_DELAY_MS = 450;

const useMobileSheet = (hasSelection: boolean) => {
  const actionsRef = useRef<HTMLDivElement>(null);
  const [actionsHeight, setActionsHeight] = useState(0);
  const [isCompact, setIsCompact] = useState(false);

  useEffect(() => {
    const actions = actionsRef.current;
    if (!actions) return;

    const observer = new ResizeObserver(() => setActionsHeight(actions.offsetHeight));
    observer.observe(actions);
    return () => {
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(
      () => {
        setIsCompact(hasSelection);
        if (hasSelection && window.matchMedia(layoutConfig.mobileQuery).matches) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      },
      hasSelection ? COMPACT_DELAY_MS : 0,
    );
    return () => {
      window.clearTimeout(timer);
    };
  }, [hasSelection]);

  return { actionsRef, actionsHeight, isCompact: hasSelection && isCompact };
};

export { useMobileSheet };
