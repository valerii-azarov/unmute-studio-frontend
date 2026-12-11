import { ui } from '../../content/ui';
import type { ElementPatch, ImageElement } from '../../design/types';
import { useFaceFraming } from '../../hooks/useFaceFraming';
import styles from './FaceFramingButton.module.scss';

const TEXTS = ui.ai.faceFraming;

type FaceFramingButtonProps = {
  element: ImageElement;
  onChange: (patch: ElementPatch) => void;
};

const FaceFramingButton = ({ element, onChange }: FaceFramingButtonProps) => {
  const framing = useFaceFraming({ element, onChange });
  const message = framing.status === 'idle' ? TEXTS.hint : TEXTS[framing.status];
  const isError = framing.status === 'noFace' || framing.status === 'failed';

  return (
    <div className={styles.group}>
      <button
        type="button"
        className={styles.button}
        disabled={framing.isBusy}
        aria-busy={framing.isBusy}
        onClick={framing.frame}
      >
        <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3" />
          <circle cx="12" cy="10.5" r="3" />
          <path d="M7.5 17.5c.9-2 2.6-3 4.5-3s3.6 1 4.5 3" />
        </svg>
        <span className={styles.label}>{TEXTS.action}</span>
      </button>
      <p className={isError ? styles.error : styles.status} role={isError ? 'alert' : 'status'}>
        {message}
      </p>
    </div>
  );
};

export { FaceFramingButton };
