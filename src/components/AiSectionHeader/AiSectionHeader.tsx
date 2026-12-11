import { useState } from 'react';
import { ui } from '../../content/ui';
import { AiGuideDialog } from '../AiGuideDialog/AiGuideDialog';
import styles from './AiSectionHeader.module.scss';

const AiSectionHeader = () => {
  const [origin, setOrigin] = useState<HTMLElement | null>(null);
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  return (
    <div className={styles.header}>
      <span className={styles.label}>
        <svg className={styles.icon} viewBox="0 0 12 12" aria-hidden="true">
          <path d="M6 1l1.1 3L10 5 7.1 6 6 9 4.9 6 2 5l2.9-1z" />
        </svg>
        {ui.ai.sectionLabel}
      </span>
      <button
        type="button"
        className={styles.guide}
        onClick={(event) => {
          setOrigin(event.currentTarget);
          setIsGuideOpen(true);
        }}
      >
        {ui.ai.guideOpen}
      </button>
      {isGuideOpen && <AiGuideDialog origin={origin} onClose={() => setIsGuideOpen(false)} />}
    </div>
  );
};

export { AiSectionHeader };
