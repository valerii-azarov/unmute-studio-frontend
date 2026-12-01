import { MicIcon } from '../../brand/MicIcon/MicIcon';
import { ui } from '../../content/ui';
import type { SaveStatus } from '../../design/types';
import styles from './Topbar.module.scss';

type TopbarProps = {
  saveStatus?: SaveStatus | null;
  onHome?: () => void;
};

const Topbar = ({ saveStatus = null, onHome }: TopbarProps) => {
  const brand = (
    <>
      <MicIcon size={22} strokeWidth={2} />
      <span className={styles.bar} />
      <span className={styles.brand}>{ui.topbar.brand}</span>
      <span className={styles.badge}>{ui.topbar.badge}</span>
    </>
  );

  return (
    <div className={styles.topbar}>
      {onHome ? (
        <button type="button" className={styles.home} onClick={onHome} aria-label={ui.home.backLabel}>
          <svg className={styles.chevron} viewBox="0 0 10 16" aria-hidden="true">
            <path d="M8 2 2 8l6 6" />
          </svg>
          {brand}
        </button>
      ) : (
        brand
      )}
      {saveStatus && (
        <span className={styles.status} data-status={saveStatus} role="status">
          <span className={styles.statusDot} />
          {ui.freeMode.sync[saveStatus]}
        </span>
      )}
    </div>
  );
};

export { Topbar };
