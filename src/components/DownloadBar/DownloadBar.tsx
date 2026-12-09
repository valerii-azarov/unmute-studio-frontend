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
      <button type="button" className={styles.button} onClick={onDownload} disabled={isExporting}>
        {isExporting ? ui.download.busy : ui.download.idle}
      </button>
    </div>
  );
};

export { DownloadBar };
