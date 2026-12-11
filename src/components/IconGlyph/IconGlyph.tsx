import type { IconNode } from 'lucide';
import { createElement } from 'react';
import { iconDrawUtils } from '../../utils/iconDrawUtils';

const VIEW_BOX = `0 0 ${iconDrawUtils.ICON_VIEWBOX} ${iconDrawUtils.ICON_VIEWBOX}`;
const GLYPH_STROKE = 2;

type IconGlyphProps = {
  node: IconNode;
  className?: string;
};

const IconGlyph = ({ node, className }: IconGlyphProps) => {
  const parts = node.map(([tag, attrs], index) => createElement(tag, { key: index, ...attrs }));

  return (
    <svg
      className={className}
      viewBox={VIEW_BOX}
      fill="none"
      stroke="currentColor"
      strokeWidth={GLYPH_STROKE}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {parts}
    </svg>
  );
};

export { IconGlyph };
