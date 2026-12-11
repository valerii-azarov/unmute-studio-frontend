import { ui } from '../../content/ui';
import { designTokens } from '../../design/designTokens';
import { elementFactory } from '../../design/elementFactory';
import type { BackgroundPattern, ColorToken, PatternId } from '../../design/types';
import { photoLibraryUtils } from '../../designs/photoLibraryUtils';
import { useDesign } from '../../hooks/useDesign';
import { usePhotoLibrary } from '../../hooks/usePhotoLibrary';
import { usePlanAccess } from '../../hooks/usePlanAccess';
import type { LoadedImage } from '../../utils/imageFileUtils';
import { patternUtils } from '../../utils/patternUtils';
import { ColorTokenField } from '../ColorTokenField/ColorTokenField';
import { FileButton } from '../FileButton/FileButton';
import { GradientFields } from '../GradientFields/GradientFields';
import { PanelSection } from '../PanelSection/PanelSection';
import { PatternCards, type PatternChoice } from '../PatternCards/PatternCards';
import { RangeField } from '../RangeField/RangeField';
import { backgroundPanelUtils } from './utils/backgroundPanelUtils';
import styles from './BackgroundPanel.module.scss';

const TEXTS = ui.freeMode.backgroundPanel;
const FREE_PATTERNS: PatternId[] = ['dots', 'grid', 'lines', 'stripes'];
const RECENT_COUNT = 5;
const BACKGROUND_INDEX = 0;
const SIZE_RANGE = { min: 16, max: 160, step: 2 };
const OPACITY_RANGE = { min: 0.05, max: 1, step: 0.05 };
const PATTERN_COALESCE = 'background-pattern';

const BackgroundPanel = () => {
  const { document, pageOffset, setBackground, setBackgroundPattern, addElement, endCoalesce } = useDesign();
  const access = usePlanAccess();
  const recent = usePhotoLibrary().slice(0, RECENT_COUNT);
  const palette = designTokens.getPalette(document);
  const pattern = document.backgroundPattern ?? null;
  const patternPlan = access.can('backgroundPatterns') ? null : access.getRequiredPlan('backgroundPatterns');
  const choices: PatternChoice[] = [
    { id: null, label: TEXTS.pattern.names.none, lockedPlan: null },
    ...patternUtils.PATTERN_IDS.map((id) => ({
      id,
      label: TEXTS.pattern.names[id],
      lockedPlan: FREE_PATTERNS.includes(id) || id === pattern?.id ? null : patternPlan,
    })),
  ];

  const handleColor = (token: ColorToken | null) => {
    if (token) setBackground(token);
  };

  const handlePattern = (choice: PatternChoice) => {
    if (choice.lockedPlan) return access.requestUpgrade('backgroundPatterns');
    setBackgroundPattern(choice.id ? backgroundPanelUtils.createPattern(choice.id, document) : null);
  };

  const changePattern = (patch: Partial<BackgroundPattern>) => {
    if (pattern) setBackgroundPattern({ ...pattern, ...patch }, { coalesceKey: PATTERN_COALESCE });
  };

  const handlePatternColor = (token: ColorToken | null) => {
    if (token && pattern) setBackgroundPattern({ ...pattern, color: token });
  };

  const placePhoto = (image: LoadedImage) => {
    addElement(elementFactory.createBackgroundImage(image, document), { index: BACKGROUND_INDEX });
  };

  const handleUpload = (image: LoadedImage) => {
    placePhoto(image);
    photoLibraryUtils.addImages([image]);
  };

  const handleRecent = async (id: string) => {
    const image = await photoLibraryUtils.openPhoto(id);
    if (image) placePhoto(image);
  };

  const handleDimmer = () => {
    const index = backgroundPanelUtils.getDimmerIndex(document, pageOffset);
    addElement(elementFactory.createDimmer(document), { index });
  };

  return (
    <div className={styles.panel}>
      <PanelSection number={TEXTS.color.number} title={TEXTS.color.title}>
        <ColorTokenField
          label={TEXTS.color.label}
          value={document.background}
          palette={palette}
          tokens={designTokens.BACKGROUND_TOKENS}
          onChange={handleColor}
        />
      </PanelSection>

      <PanelSection number={TEXTS.gradient.number} title={TEXTS.gradient.title} hint={TEXTS.gradient.hint}>
        <GradientFields />
      </PanelSection>

      <PanelSection number={TEXTS.pattern.number} title={TEXTS.pattern.title} hint={TEXTS.pattern.hint}>
        <PatternCards
          label={TEXTS.pattern.title}
          choices={choices}
          value={pattern?.id ?? null}
          color={palette[pattern?.color ?? backgroundPanelUtils.getContrastToken(document.background)]}
          background={palette[document.background]}
          onSelect={handlePattern}
        />
        {pattern && (
          <div className={styles.controls}>
            <ColorTokenField
              label={TEXTS.pattern.color}
              value={pattern.color}
              palette={palette}
              onChange={handlePatternColor}
            />
            <RangeField
              label={TEXTS.pattern.size}
              value={pattern.size}
              {...SIZE_RANGE}
              unit="px"
              onChange={(size) => changePattern({ size })}
              onCommit={endCoalesce}
            />
            <RangeField
              label={TEXTS.pattern.opacity}
              value={pattern.opacity}
              {...OPACITY_RANGE}
              onChange={(opacity) => changePattern({ opacity })}
              onCommit={endCoalesce}
            />
          </div>
        )}
      </PanelSection>

      <PanelSection number={TEXTS.photo.number} title={TEXTS.photo.title} hint={TEXTS.photo.hint}>
        {recent.length > 0 && (
          <div className={styles.recent}>
            {recent.map((photo) => (
              <button
                key={photo.id}
                type="button"
                className={styles.photo}
                aria-label={TEXTS.photo.pick}
                title={TEXTS.photo.pick}
                onClick={() => handleRecent(photo.id)}
              >
                <img className={styles.image} src={photo.thumbUrl} alt="" draggable={false} />
              </button>
            ))}
          </div>
        )}
        <FileButton className={styles.button} onImage={handleUpload}>
          {TEXTS.photo.upload}
        </FileButton>
      </PanelSection>

      <PanelSection number={TEXTS.dimmer.number} title={TEXTS.dimmer.title} hint={TEXTS.dimmer.hint}>
        <button type="button" className={styles.button} onClick={handleDimmer}>
          {TEXTS.dimmer.add}
        </button>
      </PanelSection>
    </div>
  );
};

export { BackgroundPanel };
