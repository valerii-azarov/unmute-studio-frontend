import type { CSSProperties } from 'react';

const toShare = (value: number, min: number, max: number) => ((value - min) / (max - min)) * 100;

const getTrackStyle = (value: number, min: number, max: number): CSSProperties => {
  const zero = toShare(Math.min(Math.max(0, min), max), min, max);
  const current = toShare(value, min, max);
  return { '--fill-start': `${Math.min(zero, current)}%`, '--fill-end': `${100 - Math.max(zero, current)}%` };
};

const formatValue = (value: number, unit: string, isSigned: boolean) => {
  return `${isSigned && value > 0 ? '+' : ''}${value}${unit}`;
};

const photoSliderUtils = {
  getTrackStyle,
  formatValue,
};

export { photoSliderUtils };
