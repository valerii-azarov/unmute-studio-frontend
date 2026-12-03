import type { DesignSummary } from '../../../design/types';

const FORMAT_RATIO = { post: 5 / 4, story: 16 / 9 };
const CAPTION_RATIO = 0.32;

const distributeColumns = (designs: DesignSummary[], columnCount: number) => {
  const columns: DesignSummary[][] = Array.from({ length: columnCount }, () => []);
  const heights = Array.from({ length: columnCount }, () => 0);
  designs.forEach((design) => {
    const shortest = heights.indexOf(Math.min(...heights));
    columns[shortest].push(design);
    heights[shortest] += FORMAT_RATIO[design.format] + CAPTION_RATIO;
  });
  return columns;
};

const designGridUtils = {
  distributeColumns,
};

export { designGridUtils };
