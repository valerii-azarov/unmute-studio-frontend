import { createPortal } from 'react-dom';
import type { BrushMode } from '../../ai/cutoutBrushUtils';
import { ui } from '../../content/ui';
import { useBrushGestures } from '../../hooks/useBrushGestures';
import { useCutoutBrush } from '../../hooks/useCutoutBrush';
import { useCutoutBrushShortcuts } from '../../hooks/useCutoutBrushShortcuts';
import { useStageZoom } from '../../hooks/useStageZoom';
import { RangeField } from '../RangeField/RangeField';
import { Segmented } from '../Segmented/Segmented';
import styles from './CutoutBrush.module.scss';

const SIZE_MIN = 6;
const SIZE_MAX = 160;
const SIZE_STEP = 8;
const MODE_OPTIONS: { value: BrushMode; label: string }[] = [
  { value: 'erase', label: ui.cutoutBrush.modes.erase },
  { value: 'restore', label: ui.cutoutBrush.modes.restore },
];

type CutoutBrushProps = {
  cutoutSrc: string;
  originalSrc: string;
  onDone: (src: string) => void;
  onCancel: () => void;
};

const CutoutBrush = ({ cutoutSrc, originalSrc, onDone, onCancel }: CutoutBrushProps) => {
  const brush = useCutoutBrush({ cutoutSrc, originalSrc, onDone, onCancel });
  const zoom = useStageZoom();
  const gestureHandlers = useBrushGestures(brush, zoom);
  const texts = ui.cutoutBrush;
  const frameStyle = brush.imageSize ? { '--ratio': brush.imageSize.width / brush.imageSize.height } : undefined;
  const stageMessage = brush.loadState === 'failed' ? texts.failed : texts.loading;
  const doneLabel = brush.isSaving ? texts.saving : texts.done;

  useCutoutBrushShortcuts({
    onUndo: brush.undo,
    onRedo: brush.redo,
    onMode: brush.setMode,
    onResize: (direction) =>
      brush.setBrushSize((current) => Math.min(SIZE_MAX, Math.max(SIZE_MIN, current + direction * SIZE_STEP))),
  });

  return createPortal(
    <div className={styles.brush} role="dialog" aria-modal="true" aria-label={texts.label}>
      <header className={styles.header}>
        <button type="button" className={styles.cancel} onClick={onCancel}>
          {texts.cancel}
        </button>
        <div className={styles.center}>
          <span className={styles.caption}>{texts.index}</span>
          <div className={styles.history}>
            <button
              type="button"
              className={styles.iconButton}
              disabled={!brush.canUndo}
              onClick={brush.undo}
              aria-label={texts.undo}
            >
              <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 14 4 9l5-5" />
                <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
              </svg>
            </button>
            <button
              type="button"
              className={styles.iconButton}
              disabled={!brush.canRedo}
              onClick={brush.redo}
              aria-label={texts.redo}
            >
              <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                <path d="m15 14 5-5-5-5" />
                <path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13" />
              </svg>
            </button>
          </div>
        </div>
        <button
          type="button"
          className={styles.done}
          onClick={brush.done}
          disabled={brush.loadState !== 'ready' || brush.isSaving}
        >
          {doneLabel}
        </button>
      </header>

      <div ref={zoom.stageRef} className={styles.stage} {...gestureHandlers}>
        {brush.loadState !== 'ready' && <p className={styles.loading}>{stageMessage}</p>}
        <div ref={zoom.viewportRef} className={styles.viewport}>
          <div
            className={styles.frame}
            style={frameStyle}
            data-ready={brush.loadState === 'ready'}
            data-mode={brush.mode}
          >
            <img className={styles.ghost} src={originalSrc} alt="" draggable={false} />
            <canvas ref={brush.canvasRef} className={styles.canvas} aria-label={texts.canvasLabel} />
          </div>
        </div>
        <div
          ref={brush.ringRef}
          className={styles.ring}
          style={{ '--ring-size': `${brush.brushSize}px` }}
          aria-hidden="true"
        />
        {zoom.isZoomed && (
          <button
            type="button"
            className={styles.fit}
            onPointerDown={(event) => event.stopPropagation()}
            onClick={zoom.reset}
          >
            {texts.fit}
          </button>
        )}
      </div>

      <div className={styles.panel}>
        <Segmented label={texts.modeLabel} value={brush.mode} options={MODE_OPTIONS} onChange={brush.setMode} />
        <div className={styles.sliders}>
          <RangeField
            label={texts.size}
            value={brush.brushSize}
            min={SIZE_MIN}
            max={SIZE_MAX}
            unit={texts.pixels}
            onChange={brush.setBrushSize}
          />
          <RangeField
            label={texts.softness}
            value={brush.softness}
            min={0}
            max={100}
            unit="%"
            onChange={brush.setSoftness}
          />
        </div>
        <p className={styles.hint}>{texts.hints[brush.mode]}</p>
        <p className={styles.touchHint}>{texts.zoomHints.touch}</p>
        <p className={styles.mouseHint}>{texts.zoomHints.mouse}</p>
        <button type="button" className={styles.reset} onClick={brush.reset} disabled={!brush.canUndo}>
          {texts.reset}
        </button>
      </div>
    </div>,
    document.body,
  );
};

export { CutoutBrush };
