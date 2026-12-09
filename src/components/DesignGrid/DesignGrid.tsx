import { layoutConfig } from '../../config/layoutConfig';
import { ui } from '../../content/ui';
import type { DesignSummary } from '../../design/types';
import { useColumnCount, type ColumnBreakpoint } from '../../hooks/useColumnCount';
import { DesignCard } from '../DesignCard/DesignCard';
import { designGridUtils } from './utils/designGridUtils';
import styles from './DesignGrid.module.scss';

const SKELETON_COUNT = 4;
const MOBILE_COLUMNS = 2;
const COLUMN_BREAKPOINTS: ColumnBreakpoint[] = [
  { minWidth: layoutConfig.desktopMinWidth, columns: 4 },
  { minWidth: layoutConfig.tabletMinWidth, columns: 3 },
];

type DesignGridProps = {
  designs: DesignSummary[];
  isLoading: boolean;
  isEntering: boolean;
  emptyText?: string;
  busyId: string | null;
  onOpen: (design: DesignSummary) => void;
  onRename: (design: DesignSummary) => void;
  onDuplicate: (design: DesignSummary) => void;
  onRemove: (design: DesignSummary) => void;
};

const DesignGrid = ({ designs, isLoading, isEntering, emptyText, busyId, ...cardActions }: DesignGridProps) => {
  const columnCount = useColumnCount(COLUMN_BREAKPOINTS, MOBILE_COLUMNS);

  if (isLoading) {
    return (
      <div className={styles.grid} aria-busy="true">
        {Array.from({ length: SKELETON_COUNT }, (_, index) => (
          <div key={index} className={styles.skeleton} />
        ))}
      </div>
    );
  }

  if (designs.length === 0 && emptyText) {
    return <p className={styles.filteredEmpty}>{emptyText}</p>;
  }

  if (designs.length === 0) {
    return (
      <section className={styles.empty}>
        <span className={styles.emptyNumber} aria-hidden="true">
          00
        </span>
        <h2 className={styles.emptyTitle}>{ui.home.emptyTitle}</h2>
        <p className={styles.emptyText}>{ui.home.emptyText}</p>
      </section>
    );
  }

  return (
    <div className={styles.masonry} style={{ '--columns': columnCount }}>
      {designGridUtils.distributeColumns(designs, columnCount).map((column, columnIndex) => (
        <div key={columnIndex} className={styles.column}>
          {column.map((design) => (
            <DesignCard
              key={design.id}
              design={design}
              isBusy={busyId === design.id}
              enterIndex={isEntering ? designs.indexOf(design) : undefined}
              {...cardActions}
            />
          ))}
        </div>
      ))}
    </div>
  );
};

export { DesignGrid };
