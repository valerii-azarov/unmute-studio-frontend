import type { ReactNode } from 'react';
import styles from './PropertySection.module.scss';

type PropertySectionProps = {
  title: string;
  children: ReactNode;
};

const PropertySection = ({ title, children }: PropertySectionProps) => {
  return (
    <section className={styles.section} aria-label={title}>
      <h3 className={styles.head}>
        <span className={styles.number} aria-hidden="true" />
        <span className={styles.dash} aria-hidden="true" />
        <span className={styles.title}>{title}</span>
      </h3>
      {children}
    </section>
  );
};

export { PropertySection };
