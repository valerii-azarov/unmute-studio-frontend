import { ui } from '../../content/ui';
import type { SaveStatus } from '../../design/types';
import styles from './EditorHeader.module.scss';

type EditorHeaderProps = {
  title: string;
  note?: string;
  isBeta?: boolean;
  saveStatus?: SaveStatus | null;
  backLabel?: string;
  onBack: () => void;
  onDeviceStatusClick?: () => void;
};

const EditorHeader = (props: EditorHeaderProps) => {
  const { title, note, isBeta = false, saveStatus = null, backLabel = ui.home.backLabel, onBack } = props;
  const { onDeviceStatusClick } = props;
  const isDeviceAction = saveStatus === 'device' && Boolean(onDeviceStatusClick);
  const statusNode = saveStatus && (
    <span className={styles.status} data-status={saveStatus} role="status">
      <span className={styles.statusDot} />
      <span className={styles.statusText}>{ui.freeMode.sync[saveStatus]}</span>
    </span>
  );

  return (
    <div className={styles.header}>
      <button type="button" className={styles.back} onClick={onBack} aria-label={backLabel} title={backLabel}>
        <svg className={styles.backIcon} viewBox="0 0 16 16" aria-hidden="true">
          <path d="M10 3 5 8l5 5" />
        </svg>
      </button>
      <div className={styles.info}>
        <span className={styles.title}>{title}</span>
        <span className={styles.meta}>
          {isBeta && <span className={styles.beta}>{ui.topbar.beta}</span>}
          {note && <span className={styles.note}>{note}</span>}
          {isDeviceAction ? (
            <button
              type="button"
              className={styles.statusAction}
              title={ui.freeMode.sync.cloudLabel}
              aria-label={ui.freeMode.sync.cloudLabel}
              onClick={onDeviceStatusClick}
            >
              {statusNode}
            </button>
          ) : (
            statusNode
          )}
        </span>
      </div>
    </div>
  );
};

export { EditorHeader };
