import { ui } from '../../content/ui';
import { useDesign } from '../../hooks/useDesign';
import styles from './HistoryButtons.module.scss';

const HistoryButtons = () => {
  const { canUndo, canRedo, undo, redo } = useDesign();

  return (
    <div className={styles.buttons}>
      <button type="button" className={styles.button} disabled={!canUndo} onClick={undo}>
        <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9 14 4 9l5-5" />
          <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
        </svg>
        {ui.freeMode.history.undo}
      </button>
      <button type="button" className={styles.button} disabled={!canRedo} onClick={redo}>
        {ui.freeMode.history.redo}
        <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
          <path d="m15 14 5-5-5-5" />
          <path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13" />
        </svg>
      </button>
    </div>
  );
};

export { HistoryButtons };
