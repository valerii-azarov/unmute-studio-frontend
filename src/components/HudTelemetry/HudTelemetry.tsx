import type { RefObject } from 'react';
import { ui } from '../../content/ui';
import type { DesignElement } from '../../design/types';
import { useHudCursor } from '../../hooks/useHudCursor';
import { useScrambleText } from '../../hooks/useScrambleText';
import { hudTelemetryUtils } from './utils/hudTelemetryUtils';
import styles from './HudTelemetry.module.scss';

const TEXTS = ui.hud;

type HudTelemetryProps = {
  viewportRef: RefObject<HTMLDivElement | null>;
  pageRef: RefObject<HTMLDivElement | null>;
  selection: DesignElement[];
  pageIndex: number;
  pageCount: number;
  pageOffset: number;
  width: number;
  height: number;
  scale: number;
};

const getSelectionText = (selection: DesignElement[], pageOffset: number) => {
  if (selection.length === 0) return TEXTS.idle;
  if (selection.length > 1) return `${TEXTS.selected} ${selection.length}`;
  return hudTelemetryUtils.getElementText(selection[0], pageOffset);
};

const HudTelemetry = ({ viewportRef, pageRef, selection, pageOffset, ...frame }: HudTelemetryProps) => {
  const pageText = useScrambleText(hudTelemetryUtils.getPageText(frame));
  const detailText = hudTelemetryUtils.getDetailText(frame);
  const selectionText = useScrambleText(getSelectionText(selection, pageOffset));
  const rotationText = selection.length === 1 ? hudTelemetryUtils.getRotationText(selection[0]) : null;
  const cursorRef = useHudCursor({ viewportRef, pageRef, scale: frame.scale, idleText: TEXTS.cursorIdle });
  const isSelected = selection.length > 0;

  return (
    <div className={styles.telemetry} aria-label={TEXTS.label}>
      <span className={styles.frame}>
        <span className={styles.signal} aria-hidden="true" />
        {pageText}
        <span className={styles.detail}>{detailText}</span>
      </span>
      <span className={isSelected ? styles.selectionActive : styles.selection}>
        {selectionText}
        {rotationText && <span className={styles.rotation}>{rotationText}</span>}
      </span>
      <span ref={cursorRef} className={styles.cursor} aria-hidden="true">
        {TEXTS.cursorIdle}
      </span>
    </div>
  );
};

export { HudTelemetry };
