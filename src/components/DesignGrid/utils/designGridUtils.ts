import { FORMAT_RATIOS } from '../../../content/formats';
import type { DesignSummary } from '../../../design/types';

const CAPTION_RATIO = 0.32;

const distributeColumns = (designs: DesignSummary[], columnCount: number) => {
  const columns: DesignSummary[][] = Array.from({ length: columnCount }, () => []);
  const heights = Array.from({ length: columnCount }, () => 0);
  designs.forEach((design) => {
    const shortest = heights.indexOf(Math.min(...heights));
    columns[shortest].push(design);
    heights[shortest] += FORMAT_RATIOS[design.format] + CAPTION_RATIO;
  });
  return columns;
};

const designGridUtils = {
  distributeColumns,
};

export { designGridUtils };
