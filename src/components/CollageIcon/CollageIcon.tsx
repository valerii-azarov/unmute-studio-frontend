import { collageUtils } from '../../design/collageUtils';
import type { CollageLayout } from '../../design/types';
import styles from './CollageIcon.module.scss';

const ICON_SIZE = 28;
const ICON_GAP = 2;
const ICON_BOX = { x: 0, y: 0, width: ICON_SIZE, height: ICON_SIZE };

type CollageIconProps = {
  layout: CollageLayout;
};

const CollageIcon = ({ layout }: CollageIconProps) => {
  const cells = collageUtils.getCellRects(layout, ICON_BOX, ICON_GAP);

  return (
    <svg className={styles.icon} viewBox={`0 0 ${ICON_SIZE} ${ICON_SIZE}`} aria-hidden="true">
      {cells.map((cell, index) => (
        <rect
          key={index}
          className={styles.cell}
          x={cell.x}
          y={cell.y}
          width={cell.width}
          height={cell.height}
          rx={1.5}
        />
      ))}
    </svg>
  );
};

export { CollageIcon };
