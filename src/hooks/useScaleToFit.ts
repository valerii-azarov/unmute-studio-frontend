import { useLayoutEffect, useState, type RefObject } from 'react';

const useScaleToFit = (boxRef: RefObject<HTMLElement | null>, width: number, height: number) => {
  const [scale, setScale] = useState(0);

  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) return;

    const update = () => {
      const next = Math.min(box.clientWidth / width, box.clientHeight / height);
      setScale(next > 0 ? next : 0);
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(box);

    return () => {
      observer.disconnect();
    };
  }, [boxRef, width, height]);

  return scale;
};

export { useScaleToFit };
