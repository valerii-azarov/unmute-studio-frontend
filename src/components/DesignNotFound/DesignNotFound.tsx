import { ui } from '../../content/ui';
import styles from './DesignNotFound.module.scss';

type DesignNotFoundProps = {
  className: string;
  onBack: () => void;
};

const DesignNotFound = ({ className, onBack }: DesignNotFoundProps) => {
  const texts = ui.home.notFound;

  return (
    <section className={className}>
      <div className={styles.missing}>
        <h1 className={styles.missingTitle}>{texts.title}</h1>
        <p className={styles.missingText}>{texts.text}</p>
        <button type="button" className={styles.missingButton} onClick={onBack}>
          {texts.back}
        </button>
      </div>
    </section>
  );
};

export { DesignNotFound };
