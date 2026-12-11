import { ui } from '../../content/ui';
import { designTokens } from '../../design/designTokens';
import { pageUtils } from '../../design/pageUtils';
import { useDesign } from '../../hooks/useDesign';
import { useLayerDrag } from '../../hooks/useLayerDrag';
import { gradientUtils } from '../../utils/gradientUtils';
import { LayerRow } from '../LayerRow/LayerRow';
import { layersPanelUtils } from './utils/layersPanelUtils';
import styles from './LayersPanel.module.scss';

const TEXTS = ui.freeMode.layers;

type LayersPanelProps = {
  onOpenBackground: () => void;
};

const LayersPanel = ({ onOpenBackground }: LayersPanelProps) => {
  const { document, pageIndex, moveElement, updateElements } = useDesign();
  const palette = designTokens.getPalette(document);
  const pageCount = pageUtils.getPageCount(document);
  const rows = document.elements.filter((element) => pageUtils.isOnPage(element, pageIndex, document)).reverse();
  const hiddenRows = rows.filter((element) => element.hidden);
  const lockedRows = rows.filter((element) => element.locked);
  const background = palette[document.background];
  const gradient = document.backgroundGradient;
  const backgroundStyle = {
    background: gradient ? gradientUtils.toCss(gradient, { from: background, to: palette[gradient.to] }) : background,
  };
  const drag = useLayerDrag({
    rowCount: rows.length,
    onDrop: (id, targetIndex) => moveElement(id, document.elements.indexOf(rows[targetIndex])),
  });

  const getMove = (id: string, targetIndex: number) => {
    const target = rows[targetIndex];
    if (!target) return null;
    return () => moveElement(id, document.elements.indexOf(target));
  };

  const showAll = () => updateElements(hiddenRows.map(({ id }) => ({ id, patch: { hidden: false } })));
  const unlockAll = () => updateElements(lockedRows.map(({ id }) => ({ id, patch: { locked: false } })));

  return (
    <section className={styles.group}>
      <div className={styles.head}>
        <span className={styles.page}>{layersPanelUtils.formatPage(pageIndex, pageCount)}</span>
        <span className={styles.count}>{layersPanelUtils.formatCount(rows.length)}</span>
      </div>
      {(hiddenRows.length > 0 || lockedRows.length > 0) && (
        <div className={styles.bulk}>
          {hiddenRows.length > 0 && (
            <button type="button" className={styles.bulkButton} onClick={showAll}>
              {TEXTS.showAll}
            </button>
          )}
          {lockedRows.length > 0 && (
            <button type="button" className={styles.bulkButton} onClick={unlockAll}>
              {TEXTS.unlockAll}
            </button>
          )}
        </div>
      )}
      {rows.length === 0 && <p className={styles.empty}>{TEXTS.empty}</p>}
      <ul ref={drag.listRef} className={styles.list}>
        {rows.map((element, index) => (
          <LayerRow
            key={element.id}
            element={element}
            palette={palette}
            isDragged={drag.draggedId === element.id}
            shiftY={drag.getShiftY(element.id, index)}
            onMoveUp={getMove(element.id, index - 1)}
            onMoveDown={getMove(element.id, index + 1)}
            onDragStart={(event) => drag.start(event, element.id, index)}
            onDragMove={drag.move}
            onDragEnd={drag.end}
          />
        ))}
      </ul>
      <button type="button" className={styles.background} aria-label={TEXTS.openBackground} onClick={onOpenBackground}>
        <span className={styles.backgroundThumb} style={backgroundStyle} />
        <span className={styles.backgroundText}>
          <span className={styles.backgroundTitle}>{TEXTS.background}</span>
          <span className={styles.backgroundKind}>{layersPanelUtils.getBackgroundKind(document)}</span>
        </span>
        <span className={styles.chevron} aria-hidden="true" />
      </button>
    </section>
  );
};

export { LayersPanel };
