import { ui } from '../../content/ui';
import { useDesign } from '../../hooks/useDesign';
import styles from './LayerOrder.module.scss';

type LayerOrderProps = {
  id: string;
};

const LayerOrder = ({ id }: LayerOrderProps) => {
  const { document, moveElement } = useDesign();
  const index = document.elements.findIndex((element) => element.id === id);
  const lastIndex = document.elements.length - 1;
  const labels = ui.freeMode.order;

  return (
    <div className={styles.field}>
      <span className={styles.label}>{labels.title}</span>
      <div className={styles.grid}>
        <button
          type="button"
          className={styles.button}
          disabled={index >= lastIndex}
          onClick={() => moveElement(id, index + 1)}
        >
          {labels.forward}
        </button>
        <button
          type="button"
          className={styles.button}
          disabled={index <= 0}
          onClick={() => moveElement(id, index - 1)}
        >
          {labels.backward}
        </button>
        <button
          type="button"
          className={styles.button}
          disabled={index >= lastIndex}
          onClick={() => moveElement(id, lastIndex)}
        >
          {labels.front}
        </button>
        <button type="button" className={styles.button} disabled={index <= 0} onClick={() => moveElement(id, 0)}>
          {labels.back}
        </button>
      </div>
    </div>
  );
};

export { LayerOrder };
