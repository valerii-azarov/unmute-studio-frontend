import { ui } from '../../content/ui';
import { pageUtils } from '../../design/pageUtils';
import type { DesignElement, ImageElement } from '../../design/types';
import { photoRefUtils } from '../../designs/photoRefUtils';
import { useDesign } from '../../hooks/useDesign';
import { usePlanAccess } from '../../hooks/usePlanAccess';
import { isPlanFeature } from '../../subscription/planTypes';
import { AiSectionHeader } from '../AiSectionHeader/AiSectionHeader';
import { ComingSoon } from '../ComingSoon/ComingSoon';
import { ProMark } from '../ProMark/ProMark';
import styles from './AiPanel.module.scss';

const isPhoto = (element: DesignElement): element is ImageElement => {
  return element.type === 'image' && Boolean(element.src) && !photoRefUtils.isPhotoRef(element.src) && !element.hidden;
};

const AiPanel = () => {
  const { document, pageIndex, select } = useDesign();
  const access = usePlanAccess();
  const texts = ui.ai;
  const photo = document.elements.find(
    (element) => isPhoto(element) && pageUtils.isOnPage(element, pageIndex, document),
  );
  const hint = photo ? texts.panel.pickHint : texts.panel.noPhoto;
  const tools = texts.panel.tools.map((tool) => ({
    ...tool,
    lockedPlan: isPlanFeature(tool.id) && !access.can(tool.id) ? access.getRequiredPlan(tool.id) : null,
  }));

  return (
    <div className={styles.panel}>
      <AiSectionHeader />
      <section className={styles.ready}>
        <ul className={styles.tools}>
          {tools.map((tool) => (
            <li key={tool.id} className={styles.tool}>
              <div className={styles.head}>
                <span className={styles.name}>{tool.title}</span>
                {tool.lockedPlan && <ProMark plan={tool.lockedPlan} />}
              </div>
              <p className={styles.text}>{tool.text}</p>
            </li>
          ))}
        </ul>
        <p className={styles.hint}>{hint}</p>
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
