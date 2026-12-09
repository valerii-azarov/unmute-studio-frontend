import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { reactiveWaveUtils } from '../components/ReactiveWave/utils/reactiveWaveUtils';
import { deviceUtils } from '../transitions/deviceUtils';

type Pointer = {
  x: number;
  isInside: boolean;
};

const paintBar = (bar: HTMLElement, level: number, glow: number) => {
  bar.style.transform = `scaleY(${level})`;
  bar.style.setProperty('--glow', glow.toFixed(3));
};

const useBarCount = (containerRef: RefObject<HTMLElement | null>, stepPx: number) => {
  const [count, setCount] = useState(0);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const update = () => setCount(Math.max(0, Math.floor(container.clientWidth / stepPx)));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(container);
    return () => observer.disconnect();
  }, [containerRef, stepPx]);

  return count;
};

const useWavePointer = (containerRef: RefObject<HTMLElement | null>) => {
  const pointerRef = useRef<Pointer>({ x: 0, isInside: false });

  useEffect(() => {
    const handleMove = (event: PointerEvent) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;

      pointerRef.current = { x: event.clientX - rect.left, isInside: true };
    };
    const handleLeave = () => {
      pointerRef.current = { ...pointerRef.current, isInside: false };
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleLeave);
    document.documentElement.addEventListener('pointerleave', handleLeave);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleLeave);
      document.documentElement.removeEventListener('pointerleave', handleLeave);
    };
  }, [containerRef]);

  return pointerRef;
};

const useReactiveWave = (containerRef: RefObject<HTMLElement | null>, stepPx: number) => {
  const count = useBarCount(containerRef, stepPx);
  const pointerRef = useWavePointer(containerRef);

  useEffect(() => {
    const bars = Array.from(containerRef.current?.children ?? []).filter((bar) => bar instanceof HTMLElement);
    if (deviceUtils.prefersReducedMotion()) {
      bars.forEach((bar, index) => paintBar(bar, reactiveWaveUtils.getRestLevel(index), 0));
      return;
    }

    let pressure = 0;
    let frame = 0;
    const paint = (timeMs: number) => {
      const pointer = pointerRef.current;
      pressure = reactiveWaveUtils.easePressure(pressure, pointer.isInside ? 1 : 0);
      bars.forEach((bar, index) => {
        const distancePx = Math.abs(index * stepPx + stepPx / 2 - pointer.x);
        const level = reactiveWaveUtils.getLevel({ index, timeMs, distancePx, pressure });
        paintBar(bar, level, reactiveWaveUtils.getGlow(distancePx, pressure));
      });
      frame = requestAnimationFrame(paint);
    };

    frame = requestAnimationFrame(paint);
    return () => cancelAnimationFrame(frame);
  }, [containerRef, count, pointerRef, stepPx]);

  return count;
};

export { useReactiveWave };
