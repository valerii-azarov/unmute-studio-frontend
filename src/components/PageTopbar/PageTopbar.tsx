import { useIsScrolled } from '../../hooks/useIsScrolled';
import { Topbar } from '../Topbar/Topbar';
import styles from './PageTopbar.module.scss';

type PageTopbarProps = {
  backLabel: string;
  onBack: () => void;
};

const PageTopbar = ({ backLabel, onBack }: PageTopbarProps) => {
  const isScrolled = useIsScrolled();

  return (
    <header className={styles.topbar} data-scrolled={isScrolled}>
      <div className={styles.topbarInner}>
        <Topbar />
        <button type="button" className={styles.back} onClick={onBack}>
          <span className={styles.backArrow} aria-hidden="true" />
          {backLabel}
        </button>
      </div>
    </header>
  );
};

export { PageTopbar };
