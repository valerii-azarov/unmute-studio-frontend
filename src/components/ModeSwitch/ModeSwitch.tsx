import { ui } from '../../content/ui';
import styles from './ModeSwitch.module.scss';

type ModeSwitchProps = {
  isOn: boolean;
  onChange: (isOn: boolean) => void;
};

const ModeSwitch = ({ isOn, onChange }: ModeSwitchProps) => {
  return (
    <button type="button" role="switch" aria-checked={isOn} className={styles.switch} onClick={() => onChange(!isOn)}>
      <span className={styles.text}>
        <span className={styles.title}>
          {ui.freeMode.toggle}
          <span className={styles.badge}>{ui.freeMode.badge}</span>
        </span>
        <span className={styles.hint}>{ui.freeMode.toggleHint}</span>
      </span>
      <span className={isOn ? styles.trackOn : styles.track}>
        <span className={styles.thumb} />
      </span>
    </button>
  );
};

export { ModeSwitch };
