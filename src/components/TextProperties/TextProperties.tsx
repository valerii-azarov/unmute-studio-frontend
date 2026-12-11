import { TEXT_MAX_LENGTH } from '../../content/limits';
import { ui } from '../../content/ui';
import type { UpdateOptions } from '../../context/designContext';
import { designTokens } from '../../design/designTokens';
import type { ElementPatch, FontToken, Palette, TextAlign, TextElement, TextList } from '../../design/types';
import { useDesign } from '../../hooks/useDesign';
import { ColorTokenField } from '../ColorTokenField/ColorTokenField';
import { ElementRangeField } from '../ElementRangeField/ElementRangeField';
import { Segmented } from '../Segmented/Segmented';
import { TextEffectFields } from '../TextEffectFields/TextEffectFields';
import { TextField } from '../TextField/TextField';
import { TextPhotoFill } from '../TextPhotoFill/TextPhotoFill';
import { TextStyleActions } from '../TextStyleActions/TextStyleActions';
import { textPropertiesUtils } from './utils/textPropertiesUtils';
import styles from './TextProperties.module.scss';

const FONT_OPTIONS = designTokens.FONT_TOKENS.map((font) => ({
  value: font,
  label: ui.freeMode.fonts[font],
}));

const ALIGN_OPTIONS: { value: TextAlign; label: string }[] = [
  { value: 'left', label: ui.freeMode.aligns.left },
  { value: 'center', label: ui.freeMode.aligns.center },
  { value: 'right', label: ui.freeMode.aligns.right },
];

type ListChoice = TextList | 'none';

type ToggleChoice = 'off' | 'on';

const LIST_OPTIONS: { value: ListChoice; label: string }[] = [
  { value: 'none', label: ui.freeMode.textMore.lists.none },
  { value: 'bullet', label: ui.freeMode.textMore.lists.bullet },
  { value: 'number', label: ui.freeMode.textMore.lists.number },
];

const UPPERCASE_OPTIONS: { value: ToggleChoice; label: string }[] = [
  { value: 'off', label: ui.freeMode.textMore.uppercaseOptions.off },
  { value: 'on', label: ui.freeMode.textMore.uppercaseOptions.on },
];

const TEXT_FIELD = {
  key: 'text',
  label: ui.freeMode.props.text,
  kind: 'textarea' as const,
  maxLength: TEXT_MAX_LENGTH,
  rows: 3,
  hint: ui.markupHint,
};

type TextPropertiesProps = {
  element: TextElement;
  palette: Palette;
  onChange: (patch: ElementPatch, options?: UpdateOptions) => void;
};

const TextProperties = ({ element, palette, onChange }: TextPropertiesProps) => {
  const { endCoalesce } = useDesign();
  const texts = ui.freeMode.textMore;
  const isCurved = Boolean(element.curve);
  const weights = designTokens.FONT_WEIGHTS[element.font];
  const weightOptions = weights.map((weight) => ({ value: String(weight), label: ui.freeMode.weights[weight] }));

  const handleFontChange = (font: FontToken) => {
    onChange({
      font,
      fontWeight: textPropertiesUtils.getNearestWeight(element.fontWeight, designTokens.FONT_WEIGHTS[font]),
    });
  };

  const handleListChange = (choice: ListChoice) => onChange({ list: choice === 'none' ? undefined : choice });

  const handleWeightChange = (value: string) => {
    const fontWeight = weights.find((weight) => String(weight) === value);
    if (fontWeight) onChange({ fontWeight });
  };

  return (
    <>
      <TextField
        onBlur={endCoalesce}
        field={TEXT_FIELD}
        value={element.text}
        onChange={(text) => onChange({ text }, { coalesceKey: `text:${element.id}` })}
      />
      <TextStyleActions element={element} onChange={onChange} />
      <Segmented
        label={ui.freeMode.props.font}
        value={element.font}
        options={FONT_OPTIONS}
        onChange={handleFontChange}
      />
      {weightOptions.length > 1 && (
        <Segmented
          label={ui.freeMode.props.weight}
          value={String(element.fontWeight)}
          options={weightOptions}
          onChange={handleWeightChange}
        />
      )}
      <ElementRangeField
        elementId={element.id}
        property="fontSize"
        label={ui.freeMode.props.size}
        value={element.fontSize}
        unit="px"
        onChange={onChange}
      />
      <ElementRangeField
        elementId={element.id}
        property="lineHeight"
        label={ui.freeMode.props.lineHeight}
        value={element.lineHeight}
        onChange={onChange}
      />
      <ElementRangeField
        elementId={element.id}
        property="letterSpacing"
        label={texts.letterSpacing}
        value={element.letterSpacing}
        onChange={onChange}
      />
      <Segmented
        label={texts.uppercase}
        value={element.uppercase ? 'on' : 'off'}
        options={UPPERCASE_OPTIONS}
        onChange={(choice) => onChange({ uppercase: choice === 'on' })}
      />
      <Segmented
        label={ui.freeMode.props.align}
        value={element.align}
        options={ALIGN_OPTIONS}
        onChange={(align) => onChange({ align })}
      />
      <ColorTokenField
        label={ui.freeMode.props.color}
        value={element.color}
        palette={palette}
        onChange={(color) => color && onChange({ color })}
      />
      {!isCurved && (
        <Segmented
          label={texts.list}
          value={element.list ?? 'none'}
          options={LIST_OPTIONS}
          onChange={handleListChange}
        />
      )}
      <TextEffectFields element={element} palette={palette} onChange={onChange} />
      <TextPhotoFill element={element} onChange={onChange} />
      <ElementRangeField
        elementId={element.id}
        property="curve"
        label={texts.curve}
        value={element.curve ?? 0}
        onChange={onChange}
      />
      <p className={styles.hint}>{texts.curveHint}</p>
    </>
  );
};

export { TextProperties };
