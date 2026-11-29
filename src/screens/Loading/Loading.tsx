import { MicIcon } from '../../brand/MicIcon/MicIcon';
import { ui } from '../../content/ui';
import styles from './Loading.module.scss';

const BARS = 5;

const Loading = () => {
  return (
    <main className={styles.loading} aria-busy="true">
      <div className={styles.content}>
        <MicIcon size={32} strokeWidth={1.8} />
        <div className={styles.bars} aria-hidden="true">
          {Array.from({ length: BARS }, (_, index) => {
            return <span key={index} className={styles.bar} style={{ '--index': index }} />;
          })}
        </div>
        <p className={styles.text}>{ui.auth.loading}</p>
      </div>
    </main>
  );
};

export { Loading };
