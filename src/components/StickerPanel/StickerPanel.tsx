import { ui } from '../../content/ui';
import { elementFactory } from '../../design/elementFactory';
import { stickerArt, type StickerGroup } from '../../design/stickerArt';
import type { StickerId } from '../../design/types';
import { useDesign } from '../../hooks/useDesign';
import { usePlanAccess } from '../../hooks/usePlanAccess';
import { PanelSection } from '../PanelSection/PanelSection';
import { ProMark } from '../ProMark/ProMark';
import styles from './StickerPanel.module.scss';

const TEXTS = ui.freeMode.stickers;
const LABEL_SIZE = 0.7;
const LABEL_WIDTH = 0.86;

type StickerTileProps = {
  id: StickerId;
};

const StickerPreview = ({ id }: StickerTileProps) => {
  const art = stickerArt.STICKER_ART[id];
  const isStroke = art.mode === 'stroke';
  const box = art.textBox;

  return (
    <svg className={styles.art} data-group={art.group} viewBox={`0 0 ${art.width} ${art.height}`} aria-hidden="true">
      {art.paths.map((path) => (
        <path
          key={path}
          d={path}
          fillRule="evenodd"
          className={isStroke ? styles.stroke : styles.fill}
          strokeWidth={isStroke ? art.strokeWidth : undefined}
        />
      ))}
      {box && art.text && (
        <text
          className={styles.label}
          x={box.x + box.width / 2}
          y={box.y + box.height / 2}
          fontSize={box.height * LABEL_SIZE}
          textLength={box.width * LABEL_WIDTH}
          lengthAdjust="spacingAndGlyphs"
        >
          {art.text}
        </text>
      )}
    </svg>
  );
};

const StickerPanel = () => {
  const { document, addElement } = useDesign();
  const access = usePlanAccess();
  const lockedPlan = access.can('stickerPacks') ? null : access.getRequiredPlan('stickerPacks');

  const handleAdd = (id: StickerId, isLocked: boolean) => {
    if (isLocked) return access.requestUpgrade('stickerPacks');
    addElement(elementFactory.createSticker(id, document).element);
  };

  const renderGroup = (group: StickerGroup) => {
    const texts = TEXTS.groups[group];
    const hint = 'hint' in texts ? texts.hint : undefined;
    const tiles = stickerArt.getGroupStickers(group).map((id) => ({
      id,
      label: TEXTS.names[id],
      plan: stickerArt.STICKER_ART[id].isFree ? null : lockedPlan,
    }));

    return (
      <PanelSection key={group} number={texts.number} title={texts.title} hint={hint}>
        <div className={styles.grid} data-group={group}>
          {tiles.map(({ id, label, plan }) => (
            <button
              key={id}
              type="button"
              className={styles.tile}
              data-locked={plan !== null}
              aria-label={label}
              title={label}
              onClick={() => handleAdd(id, plan !== null)}
            >
              <StickerPreview id={id} />
              {plan && <ProMark plan={plan} className={styles.pro} />}
            </button>
          ))}
        </div>
      </PanelSection>
    );
  };

  return <div className={styles.panel}>{stickerArt.STICKER_GROUPS.map(renderGroup)}</div>;
};

export { StickerPanel };
