import { ui } from '../../content/ui';
import { textStyles } from '../../design/textStyles';
import type { ElementPatch, Palette, TextEffect, TextElement } from '../../design/types';
import type { UpdateOptions } from '../../context/designContext';
import { usePlanAccess } from '../../hooks/usePlanAccess';
import { textEffectUtils } from '../../utils/textEffectUtils';
import { ColorTokenField } from '../ColorTokenField/ColorTokenField';
import { ElementRangeField } from '../ElementRangeField/ElementRangeField';
import { ProMark } from '../ProMark/ProMark';
import styles from './TextEffectFields.module.scss';

type EffectChoice = 'none' | 'outline' | TextEffect;

const PLATE_TEXT_COLOR = 'bg';

const CHOICES: EffectChoice[] = ['none', 'shadow', 'outline', 'plate', 'glow', 'echo'];
const PLAN_CHOICES: EffectChoice[] = ['shadow', 'outline', 'glow', 'echo'];

type TextEffectFieldsProps = {
  element: TextElement;
  palette: Palette;
  onChange: (patch: ElementPatch, options?: UpdateOptions) => void;
};

const getChoice = (element: TextElement): EffectChoice => {
  if (element.outline) return 'outline';
  return element.effect ?? 'none';
};

const toPatch = (choice: EffectChoice): ElementPatch => {
  if (choice === 'none') return { outline: false, effect: undefined };
  if (choice === 'outline') return { outline: true, effect: undefined };
  if (choice === 'plate') return { outline: false, effect: choice, color: PLATE_TEXT_COLOR };
  return { outline: false, effect: choice };
};

const TextEffectFields = ({ element, palette, onChange }: TextEffectFieldsProps) => {
  const texts = ui.freeMode.textMore;
  const current = getChoice(element);
  const effect = element.effect;
  const effectColor = effect ? (element.effectColor ?? textStyles.DEFAULT_EFFECT_COLORS[effect]) : null;
  const access = usePlanAccess();
  const canUseEffects = access.can('textEffects');
  const requiredPlan = access.getRequiredPlan('textEffects');
  const choices = CHOICES.map((choice) => ({
    choice,
    isActive: choice === current,
    isLocked: !canUseEffects && choice !== current && PLAN_CHOICES.includes(choice),
  }));

  const handleChoice = (choice: EffectChoice, isLocked: boolean) => {
    if (isLocked) access.requestUpgrade('textEffects');
    else onChange(toPatch(choice));
  };

  return (
    <div className={styles.field}>
      <span className={styles.label}>{texts.effect}</span>
      <div className={styles.grid} role="radiogroup" aria-label={texts.effect}>
        {choices.map(({ choice, isActive, isLocked }) => (
          <button
            key={choice}
            type="button"
            role="radio"
            aria-checked={isActive}
            className={isActive ? styles.choiceActive : styles.choice}
            data-locked={isLocked}
            onClick={() => handleChoice(choice, isLocked)}
          >
            {texts.effects[choice]}
            {isLocked && <ProMark plan={requiredPlan} className={styles.pro} />}
          </button>
        ))}
      </div>
      {effect && (
        <>
          <ElementRangeField
            elementId={element.id}
            property="effectStrength"
            label={texts.strength}
            value={element.effectStrength ?? textEffectUtils.DEFAULT_STRENGTH}
            onChange={onChange}
          />
          <ColorTokenField
            label={texts.effectColor}
            value={effectColor}
            palette={palette}
            onChange={(color) => color && onChange({ effectColor: color })}
          />
        </>
      )}
    </div>
  );
};

export { TextEffectFields };
