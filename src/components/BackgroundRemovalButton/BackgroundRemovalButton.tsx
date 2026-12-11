import { useState } from 'react';
import { ui } from '../../content/ui';
import type { ElementPatch, ImageElement } from '../../design/types';
import { useBackgroundRemoval, type RemovalStatus } from '../../hooks/useBackgroundRemoval';
import { usePlanAccess } from '../../hooks/usePlanAccess';
import { CutoutBrush } from '../CutoutBrush/CutoutBrush';
import { PersonFrontToggle } from '../PersonFrontToggle/PersonFrontToggle';
import { PhotoBackdropFields } from '../PhotoBackdropFields/PhotoBackdropFields';
import { ProMark } from '../ProMark/ProMark';
import styles from './BackgroundRemovalButton.module.scss';

const MESSAGES: Partial<Record<RemovalStatus, string>> = {
  noPerson: ui.ai.removeBackground.noPerson,
  failed: ui.ai.removeBackground.failed,
  limitReached: ui.ai.removeBackground.limitReached,
};

type BackgroundRemovalButtonProps = {
  element: ImageElement;
  onChange: (patch: ElementPatch) => void;
};

const BackgroundRemovalButton = ({ element, onChange }: BackgroundRemovalButtonProps) => {
  const removal = useBackgroundRemoval({ element, onChange });
  const access = usePlanAccess();
  const [isBrushOpen, setIsBrushOpen] = useState(false);
  const canBrush = access.can('brush');
  const texts = ui.ai.removeBackground;
  const busyLabel = removal.status === 'loadingModel' ? texts.loadingModel : texts.working;
  const label = removal.isBusy ? busyLabel : texts.action;
  const message = MESSAGES[removal.status] ?? null;
  const quota =
    removal.remaining === null || removal.limit === null
      ? null
      : `${texts.remaining} ${removal.remaining} ${texts.remainingOf} ${removal.limit} ${texts.remainingPeriod}`;

  const sectionLabel = (
    <span className={styles.section}>
      <svg className={styles.sectionIcon} viewBox="0 0 12 12" aria-hidden="true">
        <path d="M6 1l1.1 3L10 5 7.1 6 6 9 4.9 6 2 5l2.9-1z" />
      </svg>
      {ui.ai.sectionLabel}
    </span>
  );

  const handleOpenBrush = () => {
    if (canBrush) setIsBrushOpen(true);
    else access.requestUpgrade('brush');
  };

  const handleBrushDone = (src: string) => {
    onChange({ src });
    setIsBrushOpen(false);
  };

  if (removal.canRestore && element.originalSrc) {
    return (
      <div className={styles.group}>
        {sectionLabel}
        <button type="button" className={styles.button} onClick={handleOpenBrush}>
          <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M14.5 4.5l5 5-8.5 8.5h-5v-5z" />
            <path d="M12 7l5 5" />
          </svg>
          <span className={styles.label}>{ui.cutoutBrush.open}</span>
          {!canBrush && <ProMark plan={access.getRequiredPlan('brush')} />}
        </button>
        <PersonFrontToggle element={element} onChange={onChange} />
        <PhotoBackdropFields element={element} onChange={onChange} />
        <button type="button" className={styles.restore} onClick={removal.restore}>
          {texts.restore}
        </button>
        {isBrushOpen && (
          <CutoutBrush
            cutoutSrc={element.src}
            originalSrc={element.originalSrc}
            onDone={handleBrushDone}
            onCancel={() => setIsBrushOpen(false)}
          />
        )}
      </div>
    );
  }

  return (
    <div className={styles.group}>
      {sectionLabel}
      <button
        type="button"
        className={styles.button}
        disabled={removal.isBusy}
        aria-busy={removal.isBusy}
        onClick={removal.remove}
      >
        <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M11 3.5l1.9 5.1L18 10.5l-5.1 1.9L11 17.5l-1.9-5.1L4 10.5l5.1-1.9z" />
          <path d="M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" />
        </svg>
        <span className={styles.label}>{label}</span>
      </button>
      {message && (
        <p className={styles.message} role="status">
          {message}
        </p>
      )}
      {!message && quota && <p className={styles.quota}>{quota}</p>}
      {!message && <p className={styles.hint}>{texts.hint}</p>}
    </div>
  );
};

export { BackgroundRemovalButton };
