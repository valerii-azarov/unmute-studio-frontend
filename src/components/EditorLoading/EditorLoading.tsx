import { ui } from '../../content/ui';
import styles from './EditorLoading.module.scss';

type EditorLoadingProps = {
  className: string;
};

const EditorLoading = ({ className }: EditorLoadingProps) => {
  return (
    <section className={className} aria-label={ui.previewLabel}>
      <p className={styles.loading}>{ui.freeMode.loading}</p>
    </section>
  );
};

export { EditorLoading };
