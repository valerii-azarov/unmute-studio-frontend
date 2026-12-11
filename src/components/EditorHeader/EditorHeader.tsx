import { ui } from '../../content/ui';
import type { SaveStatus } from '../../design/types';
import styles from './EditorHeader.module.scss';

type EditorHeaderProps = {
  title: string;
  note?: string;
  isBeta?: boolean;
  saveStatus?: SaveStatus | null;
  onBack: () => void;
};

const EditorHeader = ({ title, note, isBeta = false, saveStatus = null, onBack }: EditorHeaderProps) => {
  return (
    <div className={styles.header}>
      <button type="button" className={styles.back} onClick={onBack} aria-label={ui.home.backLabel}>
        <svg className={styles.backIcon} viewBox="0 0 16 16" aria-hidden="true">
          <path d="M10 3 5 8l5 5" />
        </svg>
      </button>
      <div className={styles.info}>
        <span className={styles.title}>{title}</span>
        <span className={styles.meta}>
          {isBeta && <span className={styles.beta}>{ui.topbar.beta}</span>}
          {note && <span className={styles.note}>{note}</span>}
          {saveStatus && (
            <span className={styles.status} data-status={saveStatus} role="status">
              <span className={styles.statusDot} />
              <span className={styles.statusText}>{ui.freeMode.sync[saveStatus]}</span>
            </span>
          )}
        </span>
      </div>
    </div>
  );
};

export { EditorHeader };
