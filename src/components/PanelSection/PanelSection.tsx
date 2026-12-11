import type { ReactNode } from 'react';
import styles from './PanelSection.module.scss';

type PanelSectionProps = {
  number: string;
  title: string;
  hint?: string;
  action?: ReactNode;
  children: ReactNode;
};

const PanelSection = ({ number, title, hint, action, children }: PanelSectionProps) => {
  return (
    <section className={styles.section} aria-label={title}>
      <div className={styles.top}>
        <h3 className={styles.head}>
          <span className={styles.number}>{number}</span>
          <span className={styles.dash} aria-hidden="true" />
          <span className={styles.title}>{title}</span>
        </h3>
        {action}
      </div>
      {children}
      {hint && <p className={styles.hint}>{hint}</p>}
    </section>
  );
};

export { PanelSection };
