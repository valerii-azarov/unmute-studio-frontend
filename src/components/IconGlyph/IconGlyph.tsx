import { createElement } from 'react';
import { iconCatalog } from '../../design/iconCatalog';
import type { IconId } from '../../design/types';
import { iconDrawUtils } from '../../utils/iconDrawUtils';

const VIEW_BOX = `0 0 ${iconDrawUtils.ICON_VIEWBOX} ${iconDrawUtils.ICON_VIEWBOX}`;
const GLYPH_STROKE = 2;

type IconGlyphProps = {
  icon: IconId;
  className?: string;
};

const IconGlyph = ({ icon, className }: IconGlyphProps) => {
  const parts = iconCatalog.ICON_NODES[icon].map(([tag, attrs], index) => createElement(tag, { key: index, ...attrs }));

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
