import type { FontWeight } from '../../../design/types';

const getNearestWeight = (current: FontWeight, allowed: FontWeight[]) => {
  return allowed.reduce((best, weight) => (Math.abs(weight - current) < Math.abs(best - current) ? weight : best));
};

const textPropertiesUtils = {
  getNearestWeight,
};

export { textPropertiesUtils };
