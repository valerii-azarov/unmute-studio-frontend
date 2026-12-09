import { ui } from '../../content/ui';
import styles from './DownloadBar.module.scss';

type DownloadBarProps = {
  hasOverflow?: boolean;
  hasError: boolean;
  isExporting: boolean;
  onDownload: () => void;
};

const DownloadBar = ({ hasOverflow = false, hasError, isExporting, onDownload }: DownloadBarProps) => {
  return (
    <div className={styles.bar}>
      {hasOverflow && (
        <p className={styles.warning} role="status">
          {ui.download.overflow}
        </p>
      )}
      {hasError && (
        <p className={styles.error} role="alert">
          {ui.download.error}
        </p>
      )}
      <button
        type="button"
        className={styles.button}
        onClick={onDownload}
        disabled={isExporting}
        data-busy={isExporting}
      >
        <svg className={styles.icon} viewBox="0 0 16 16" aria-hidden="true">
          <path className={styles.arrow} d="M8 2v8M4.5 6.5 8 10l3.5-3.5" />
          <path d="M2.5 11.5v2h11v-2" />
        </svg>
        <span className={styles.label}>{isExporting ? ui.download.busy : ui.download.idle}</span>
      </button>
    </div>
  );
};

export { DownloadBar };
