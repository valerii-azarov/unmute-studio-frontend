import { useRef, useState, type CSSProperties } from 'react';
import { ui } from '../../content/ui';
import type { CanvasView } from '../../hooks/useCanvasView';
import { useClickOutside } from '../../hooks/useClickOutside';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import { zoomControlUtils } from './utils/zoomControlUtils';
import styles from './ZoomControl.module.scss';

const TEXTS = ui.zoom;
const HALF = 0.5;
const DOUBLE = 2;
const ACTUAL = 1;

type ZoomControlProps = {
  style: CSSProperties;
  canvasView: CanvasView;
  gridCell: number;
  hasSelection: boolean;
  onZoomToSelection: () => void;
};

type MenuItem = {
  key: string;
  label: string;
  shortcut?: string;
  isDisabled?: boolean;
  run: () => void;
};

const ZoomControl = ({ style, canvasView, gridCell, hasSelection, onZoomToSelection }: ZoomControlProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const shortcuts = zoomControlUtils.getShortcuts();
  const percent = zoomControlUtils.formatPercent(canvasView.view.scale);
  const items: MenuItem[] = [
    { key: 'in', label: TEXTS.zoomIn, shortcut: shortcuts.zoomIn, run: canvasView.zoomIn },
    { key: 'out', label: TEXTS.zoomOut, shortcut: shortcuts.zoomOut, run: canvasView.zoomOut },
    { key: 'fit', label: TEXTS.fit, shortcut: shortcuts.fit, run: canvasView.fit },
    {
      key: 'selection',
      label: TEXTS.selection,
      shortcut: shortcuts.selection,
      isDisabled: !hasSelection,
      run: onZoomToSelection,
    },
    { key: 'actual', label: TEXTS.actual, shortcut: shortcuts.actual, run: () => canvasView.zoomTo(ACTUAL) },
    { key: 'half', label: zoomControlUtils.formatPercent(HALF), run: () => canvasView.zoomTo(HALF) },
    { key: 'double', label: zoomControlUtils.formatPercent(DOUBLE), run: () => canvasView.zoomTo(DOUBLE) },
  ];

  useClickOutside(rootRef, () => setIsOpen(false), isOpen);
  useEscapeKey(() => setIsOpen(false), isOpen);

  const handleItem = (item: MenuItem) => {
    setIsOpen(false);
    item.run();
  };

  return (
    <div ref={rootRef} className={styles.control} style={style} aria-label={TEXTS.label} role="group">
      {isOpen && (
        <div className={styles.menu} role="menu" aria-label={TEXTS.menu}>
          {items.map((item) => (
            <button
              key={item.key}
              type="button"
              role="menuitem"
              className={styles.item}
              disabled={item.isDisabled}
              onClick={() => handleItem(item)}
            >
              <span className={styles.itemLabel}>{item.label}</span>
              {item.shortcut && <span className={styles.shortcut}>{item.shortcut}</span>}
            </button>
          ))}
          <p className={styles.hint}>{TEXTS.hint}</p>
        </div>
      )}
      <span className={styles.grid} title={TEXTS.grid} aria-label={`${TEXTS.grid}: ${gridCell} ${TEXTS.pixels}`}>
        <svg className={styles.gridIcon} viewBox="0 0 16 16" aria-hidden="true">
          <path d="M2.5 2.5h11v11h-11zM8 2.5v11M2.5 8h11" />
        </svg>
        <span className={styles.gridValue}>{gridCell}</span>
        <span className={styles.gridUnit}>{TEXTS.pixels}</span>
      </span>
      <button type="button" className={styles.step} aria-label={TEXTS.zoomOut} onClick={canvasView.zoomOut}>
        <svg className={styles.icon} viewBox="0 0 16 16" aria-hidden="true">
          <path d="M3.5 8h9" />
        </svg>
      </button>
      <button
        type="button"
        className={canvasView.isFit ? styles.percent : styles.percentManual}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((current) => !current)}
      >
        {percent}
      </button>
      <button type="button" className={styles.step} aria-label={TEXTS.zoomIn} onClick={canvasView.zoomIn}>
        <svg className={styles.icon} viewBox="0 0 16 16" aria-hidden="true">
          <path d="M3.5 8h9M8 3.5v9" />
        </svg>
      </button>
    </div>
  );
};

export { ZoomControl };
