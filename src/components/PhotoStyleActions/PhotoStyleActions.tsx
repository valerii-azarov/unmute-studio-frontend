import { ui } from '../../content/ui';
import type { ImageElement } from '../../design/types';
import { usePhotoStyleActions } from '../../hooks/usePhotoStyleActions';
import styles from './PhotoStyleActions.module.scss';

type PhotoStyleActionsProps = {
  element: ImageElement;
};

const PhotoStyleActions = ({ element }: PhotoStyleActionsProps) => {
  const actions = usePhotoStyleActions(element);
  const texts = ui.photoEditor.styleActions;

  return (
    <div className={styles.actions} role="group" aria-label={texts.label}>
      <button type="button" className={styles.action} disabled={!actions.canCopy} onClick={actions.copy}>
        {texts.copy}
      </button>
      <button type="button" className={styles.action} disabled={!actions.canPaste} onClick={actions.paste}>
        {texts.paste}
      </button>
      {actions.canApplyToAll && (
        <button type="button" className={styles.wide} onClick={actions.applyToAll}>
          {texts.applyToAll}
        </button>
      )}
    </div>
  );
};

export { PhotoStyleActions };
