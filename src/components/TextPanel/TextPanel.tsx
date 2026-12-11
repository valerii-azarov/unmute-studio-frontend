import {
  FONT_PAIRS,
  PAIR_BODY,
  PAIR_HEADING,
  TEXT_COMBOS,
  TEXT_EFFECTS,
  type FontPair,
  type TextCombo,
  type TextEffectPreset,
} from '../../content/textPresets';
import { ui } from '../../content/ui';
import { elementFactory } from '../../design/elementFactory';
import { fontCatalog } from '../../design/fontCatalog';
import { textStyles, type TextPreset } from '../../design/textStyles';
import { useDesign } from '../../hooks/useDesign';
import { usePlanAccess } from '../../hooks/usePlanAccess';
import type { PlanFeature } from '../../subscription/planTypes';
import { fontUtils } from '../../utils/fontUtils';
import { PanelSection } from '../PanelSection/PanelSection';
import { ProMark } from '../ProMark/ProMark';
import { textPanelUtils } from './utils/textPanelUtils';
import styles from './TextPanel.module.scss';

const TEXTS = ui.freeMode.textPanel;
const SAMPLES = ui.freeMode.add.textButtons;

const TextPanel = () => {
  const { document, addElement, addElements } = useDesign();
  const access = usePlanAccess();

  const getLockedPlan = (feature?: PlanFeature) => {
    if (!feature || access.can(feature)) return null;
    return access.getRequiredPlan(feature);
  };

  const runOrUpgrade = (feature: PlanFeature | undefined, run: () => void) => {
    if (getLockedPlan(feature)) {
      if (feature) access.requestUpgrade(feature);
      return;
    }
    run();
  };

  const addPreset = (preset: TextPreset) => {
    const { element, index } = elementFactory.createText(preset, document);
    addElement(element, { index });
  };

  const addCombo = (combo: TextCombo) => {
    runOrUpgrade(combo.feature, () => addElements(elementFactory.createTextGroup(combo.lines, document)));
  };

  const addPair = (pair: FontPair, isLocked: boolean) => {
    if (isLocked) return access.requestUpgrade('fontLibrary');

    void fontUtils.loadFonts(textPanelUtils.getPairFonts(pair)).then(() => {
      addElements(elementFactory.createTextGroup(textPanelUtils.getPairLines(pair), document));
    });
  };

  const addEffect = ({ line }: TextEffectPreset) => {
    runOrUpgrade('textEffects', () => {
      const { element, index } = elementFactory.createText(line.preset, document, line);
      addElement(element, { index });
    });
  };

  const presets = textStyles.TEXT_PRESET_ORDER.map((preset) => ({
    preset,
    label: SAMPLES[preset],
    className: styles[`preset_${preset}`],
  }));

  const fontPlan = getLockedPlan('fontLibrary');

  const pairs = FONT_PAIRS.map((pair) => {
    const isFree = textPanelUtils.getPairFonts(pair).every((font) => fontCatalog.FONTS[font].isFree);
    return {
      ...pair,
      lockedPlan: isFree ? null : fontPlan,
      headingStyle: {
        fontFamily: fontCatalog.FONTS[pair.heading.font].family,
        fontWeight: pair.heading.fontWeight,
        textTransform: pair.heading.uppercase ? ('uppercase' as const) : undefined,
      },
      bodyStyle: { fontFamily: fontCatalog.FONTS[pair.body.font].family, fontWeight: pair.body.fontWeight },
    };
  });

  const combos = TEXT_COMBOS.map((combo) => ({
    ...combo,
    lockedPlan: getLockedPlan(combo.feature),
    previewLines: combo.lines.map((line, index) => ({
      key: `${line.preset}-${index}`,
      text: textPanelUtils.stripMarkup(line.text),
      className: styles[`line_${line.preset}`],
    })),
  }));

  const effects = TEXT_EFFECTS.map((effect) => ({
    ...effect,
    lockedPlan: getLockedPlan('textEffects'),
    sampleClassName: styles[`effect_${effect.id}`],
  }));

  return (
    <div className={styles.panel}>
      <PanelSection number={TEXTS.styles.number} title={TEXTS.styles.title} hint={TEXTS.styles.hint}>
        <div className={styles.presets}>
          {presets.map(({ preset, label, className }) => (
            <button key={preset} type="button" className={className} onClick={() => addPreset(preset)}>
              {label}
            </button>
          ))}
        </div>
      </PanelSection>

      <PanelSection number={TEXTS.pairs.number} title={TEXTS.pairs.title} hint={TEXTS.pairs.hint}>
        <div className={styles.cards}>
          {pairs.map((pair) => (
            <button
              key={pair.id}
              type="button"
              className={styles.card}
              data-locked={pair.lockedPlan !== null}
              onClick={() => addPair(pair, pair.lockedPlan !== null)}
            >
              {pair.lockedPlan && <ProMark plan={pair.lockedPlan} className={styles.pro} />}
              <span className={styles.pairPreview} aria-hidden="true">
                <span className={styles.pairHeading} style={pair.headingStyle}>
                  {PAIR_HEADING}
                </span>
                <span className={styles.pairBody} style={pair.bodyStyle}>
                  {PAIR_BODY}
                </span>
              </span>
              <span className={styles.cardFooter}>
                <span className={styles.cardLabel}>{pair.label}</span>
              </span>
            </button>
          ))}
        </div>
      </PanelSection>

      <PanelSection number={TEXTS.combos.number} title={TEXTS.combos.title} hint={TEXTS.combos.hint}>
        <div className={styles.cards}>
          {combos.map((combo) => (
            <button
              key={combo.id}
              type="button"
              className={styles.card}
              data-locked={combo.lockedPlan !== null}
              onClick={() => addCombo(combo)}
            >
              {combo.lockedPlan && <ProMark plan={combo.lockedPlan} className={styles.pro} />}
              <span className={styles.comboPreview} aria-hidden="true">
                {combo.previewLines.map((line) => (
                  <span key={line.key} className={line.className}>
                    {line.text}
                  </span>
                ))}
              </span>
              <span className={styles.cardFooter}>
                <span className={styles.cardLabel}>{combo.label}</span>
              </span>
            </button>
          ))}
        </div>
      </PanelSection>

      <PanelSection number={TEXTS.effects.number} title={TEXTS.effects.title}>
        <div className={styles.cards}>
          {effects.map((effect) => (
            <button
              key={effect.id}
              type="button"
              className={styles.card}
              data-locked={effect.lockedPlan !== null}
              onClick={() => addEffect(effect)}
            >
              {effect.lockedPlan && <ProMark plan={effect.lockedPlan} className={styles.pro} />}
              <span className={styles.effectPreview} aria-hidden="true">
                <span className={effect.sampleClassName}>{effect.line.text}</span>
              </span>
              <span className={styles.cardFooter}>
                <span className={styles.cardLabel}>{effect.label}</span>
              </span>
            </button>
          ))}
        </div>
      </PanelSection>

      <PanelSection number={TEXTS.markup.number} title={TEXTS.markup.title}>
        <ul className={styles.markup}>
          {TEXTS.markup.items.map((item) => (
            <li key={item.sample} className={styles.markupItem}>
              <code className={styles.markupSample}>{item.sample}</code>
              <span className={styles.markupText}>{item.text}</span>
            </li>
          ))}
        </ul>
      </PanelSection>
    </div>
  );
};

export { TextPanel };
