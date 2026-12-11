import { ui } from '../../content/ui';
import type { ElementPatch, ImageElement } from '../../design/types';
import { useBackgroundRemoval, type RemovalStatus } from '../../hooks/useBackgroundRemoval';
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
  const texts = ui.ai.removeBackground;
  const busyLabel = removal.status === 'loadingModel' ? texts.loadingModel : texts.working;
  const label = removal.isBusy ? busyLabel : texts.action;
  const message = MESSAGES[removal.status] ?? null;
  const quota =
    removal.remaining === null || removal.limit === null
      ? null
      : `${texts.remaining} ${removal.remaining} ${texts.remainingOf} ${removal.limit} ${texts.remainingPeriod}`;

  if (removal.canRestore) {
    return (
      <button type="button" className={styles.restore} onClick={removal.restore}>
        {texts.restore}
      </button>
    );
  }

  return (
    <div className={styles.group}>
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
