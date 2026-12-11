import { Eyebrow } from '../../brand/Eyebrow/Eyebrow';
import styles from './SectionHeader.module.scss';

type SectionHeaderProps = {
  eyebrow: string;
  hint: string;
};

const SectionHeader = ({ eyebrow, hint }: SectionHeaderProps) => {
  return (
    <div className={styles.sectionHeader}>
      <Eyebrow marked className={styles.eyebrow}>
        {eyebrow}
      </Eyebrow>
      <span className={styles.rule} aria-hidden="true" />
      <p className={styles.sectionHint}>{hint}</p>
    </div>
  );
};

export { SectionHeader };
