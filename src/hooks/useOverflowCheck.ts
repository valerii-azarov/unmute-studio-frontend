import { useEffect, useState, type RefObject } from 'react';

const X_TOLERANCE_PX = 8;
const Y_TOLERANCE_PX = 2;

const useOverflowCheck = (rootRef: RefObject<HTMLElement | null>) => {
  const [hasOverflow, setHasOverflow] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const fits = (element: HTMLElement) => {
      if (element.scrollWidth > element.clientWidth + X_TOLERANCE_PX) return false;

      const box = element.getBoundingClientRect();
      const scale = element.offsetHeight ? box.height / element.offsetHeight : 1;
      const style = getComputedStyle(element);
      const top = box.top + parseFloat(style.paddingTop) * scale - Y_TOLERANCE_PX * scale;
      const bottom = box.bottom - parseFloat(style.paddingBottom) * scale + Y_TOLERANCE_PX * scale;

      return [...element.children].every((child) => {
        const rect = child.getBoundingClientRect();
        return rect.top >= top && rect.bottom <= bottom;
      });
    };

    const check = () => {
      const elements = [...root.querySelectorAll<HTMLElement>('[data-fit]')];
      setHasOverflow(elements.some((element) => !fits(element)));
    };

    check();
    const observer = new ResizeObserver(check);
    root.querySelectorAll('[data-fit] > *').forEach((element) => observer.observe(element));
    document.fonts.ready.then(check).catch(() => undefined);

    return () => {
      observer.disconnect();
    };
  });

  return hasOverflow;
};

export { useOverflowCheck };
