import { MicIcon } from '../../brand/MicIcon/MicIcon';
import { ui } from '../../content/ui';
import styles from './Topbar.module.scss';

const Topbar = () => {
  return (
    <div className={styles.topbar}>
      <MicIcon size={22} strokeWidth={2} />
      <span className={styles.bar} />
      <span className={styles.brand}>{ui.topbar.brand}</span>
      <span className={styles.badge}>{ui.topbar.badge}</span>
    </div>
  );
};

export { Topbar };
