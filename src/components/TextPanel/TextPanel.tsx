import { TEXT_COMBOS, TEXT_EFFECTS, type TextCombo, type TextEffectPreset } from '../../content/textPresets';
import { ui } from '../../content/ui';
import { elementFactory } from '../../design/elementFactory';
import { textStyles, type TextPreset } from '../../design/textStyles';
import { useDesign } from '../../hooks/useDesign';
import { usePlanAccess } from '../../hooks/usePlanAccess';
import type { PlanFeature } from '../../subscription/planTypes';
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
              <span className={styles.comboPreview} aria-hidden="true">
                {combo.previewLines.map((line) => (
                  <span key={line.key} className={line.className}>
                    {line.text}
                  </span>
                ))}
              </span>
              <span className={styles.cardFooter}>
                <span className={styles.cardLabel}>{combo.label}</span>
                {combo.lockedPlan && <ProMark plan={combo.lockedPlan} />}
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
              <span className={styles.effectPreview} aria-hidden="true">
                <span className={effect.sampleClassName}>{effect.line.text}</span>
              </span>
              <span className={styles.cardFooter}>
                <span className={styles.cardLabel}>{effect.label}</span>
                {effect.lockedPlan && <ProMark plan={effect.lockedPlan} />}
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
