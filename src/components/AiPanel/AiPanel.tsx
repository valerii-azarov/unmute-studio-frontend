import { ImagePlus, ShieldCheck } from 'lucide';
import { ui } from '../../content/ui';
import { pageUtils } from '../../design/pageUtils';
import { useDesign } from '../../hooks/useDesign';
import { usePlanAccess } from '../../hooks/usePlanAccess';
import { isPlanFeature } from '../../subscription/planTypes';
import { AiSectionHeader } from '../AiSectionHeader/AiSectionHeader';
import { AiToolTile } from '../AiToolTile/AiToolTile';
import { AiUsageMeter } from '../AiUsageMeter/AiUsageMeter';
import { ComingSoon } from '../ComingSoon/ComingSoon';
import { IconGlyph } from '../IconGlyph/IconGlyph';
import styles from './AiPanel.module.scss';
import { aiPanelUtils } from './utils/aiPanelUtils';

const TEXTS = ui.ai.panel;

type AiPanelProps = {
  onOpenPhotos: () => void;
};

const AiPanel = ({ onOpenPhotos }: AiPanelProps) => {
  const { document, pageIndex, select } = useDesign();
  const access = usePlanAccess();
  const photo = document.elements
    .filter(aiPanelUtils.isPhoto)
    .find((element) => pageUtils.isOnPage(element, pageIndex, document));
  const tools = TEXTS.tools.map((tool, index) => ({
    ...tool,
    number: String(index + 1).padStart(2, '0'),
    icon: aiPanelUtils.getToolIcon(tool.id),
    lockedPlan: isPlanFeature(tool.id) && !access.can(tool.id) ? access.getRequiredPlan(tool.id) : null,
  }));

  const handleTool = (tool: (typeof tools)[number]) => {
    if (tool.lockedPlan && isPlanFeature(tool.id)) return access.requestUpgrade(tool.id);
    if (photo) return select(photo.id);
    onOpenPhotos();
  };

  return (
    <div className={styles.panel}>
      <AiSectionHeader />
      {photo ? (
        <section className={styles.photo}>
          <img className={styles.thumb} src={photo.src} alt="" draggable={false} />
          <span className={styles.photoInfo}>
            <span className={styles.photoTitle}>{TEXTS.photoReady}</span>
            <span className={styles.photoHint}>{TEXTS.pickHint}</span>
          </span>
          <button type="button" className={styles.pick} onClick={() => select(photo.id)}>
            {TEXTS.pickPhoto}
          </button>
        </section>
      ) : (
        <section className={styles.empty}>
          <IconGlyph node={ImagePlus} className={styles.emptyIcon} />
          <p className={styles.emptyText}>{TEXTS.noPhoto}</p>
          <button type="button" className={styles.pick} onClick={onOpenPhotos}>
            {TEXTS.addPhoto}
          </button>
        </section>
      )}
      <AiUsageMeter />
      <section className={styles.tools}>
        <h3 className={styles.toolsTitle}>{TEXTS.toolsTitle}</h3>
        <div className={styles.grid}>
          {tools.map((tool) => (
            <AiToolTile
              key={tool.id}
              number={tool.number}
              icon={tool.icon}
              title={tool.title}
              text={tool.text}
              lockedPlan={tool.lockedPlan}
              onClick={() => handleTool(tool)}
            />
          ))}
        </div>
      </section>
      <p className={styles.privacy}>
        <IconGlyph node={ShieldCheck} className={styles.privacyIcon} />
        {ui.ai.removeBackground.hint}
      </p>
      <ComingSoon tab="ai" />
    </div>
  );
};

export { AiPanel };
