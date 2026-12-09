import { classNameUtils } from '../../utils/classNameUtils';
import styles from './MuteWord.module.scss';

type MuteWordProps = {
  prefix: string;
  muted: string;
  label: string;
  isUnmuted: boolean;
  className?: string;
};

const MuteWord = ({ prefix, muted, label, isUnmuted, className }: MuteWordProps) => {
  const classNames = classNameUtils.join(styles.word, isUnmuted && styles.unmuted, className);

  return (
    <h1 className={classNames} aria-label={label}>
      <span className={styles.part} aria-hidden="true">
        {prefix}
      </span>
      <span className={styles.mutedPart} aria-hidden="true">
        {muted}
        <span className={styles.line} />
      </span>
    </h1>
  );
};

export { MuteWord };
