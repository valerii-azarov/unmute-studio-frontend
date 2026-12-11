import { ui } from '../../content/ui';
import { pageUtils } from '../../design/pageUtils';
import type { DesignElement, ImageElement } from '../../design/types';
import { photoRefUtils } from '../../designs/photoRefUtils';
import { useDesign } from '../../hooks/useDesign';
import { ComingSoon } from '../ComingSoon/ComingSoon';
import { ProMark } from '../ProMark/ProMark';
import styles from './AiPanel.module.scss';

const isPhoto = (element: DesignElement): element is ImageElement => {
  return element.type === 'image' && Boolean(element.src) && !photoRefUtils.isPhotoRef(element.src) && !element.hidden;
};

const AiPanel = () => {
  const { document, pageIndex, select } = useDesign();
  const texts = ui.ai;
  const photo = document.elements.find(
    (element) => isPhoto(element) && pageUtils.isOnPage(element, pageIndex, document),
  );
  const hint = photo ? texts.panel.pickHint : texts.panel.noPhoto;

  return (
    <div className={styles.panel}>
      <section className={styles.ready}>
        <div className={styles.head}>
          <span className={styles.name}>{texts.removeBackground.action}</span>
          <ProMark />
        </div>
        <p className={styles.text}>{hint}</p>
        {photo && (
          <button type="button" className={styles.pick} onClick={() => select(photo.id)}>
            {texts.panel.pickPhoto}
          </button>
        )}
        <p className={styles.privacy}>{texts.removeBackground.hint}</p>
      </section>
      <ComingSoon tab="ai" />
    </div>
  );
};

export { AiPanel };
