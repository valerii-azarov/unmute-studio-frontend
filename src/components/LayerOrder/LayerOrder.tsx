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
  const isFront = index >= lastIndex;
  const isBack = index <= 0;

  const moves = [
    { key: 'forward', label: labels.forward, target: index + 1, isDisabled: isFront },
    { key: 'backward', label: labels.backward, target: index - 1, isDisabled: isBack },
    { key: 'front', label: labels.front, target: lastIndex, isDisabled: isFront },
    { key: 'back', label: labels.back, target: 0, isDisabled: isBack },
  ];

  return (
    <div className={styles.field}>
      <span className={styles.label}>{labels.title}</span>
      <div className={styles.grid}>
        {moves.map(({ key, label, target, isDisabled }) => (
          <button
            key={key}
            type="button"
            className={styles.button}
            disabled={isDisabled}
            onClick={() => moveElement(id, target)}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
};

export { LayerOrder };
