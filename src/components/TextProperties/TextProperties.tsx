import { TEXT_MAX_LENGTH } from '../../content/limits';
import { ui } from '../../content/ui';
import type { UpdateOptions } from '../../context/designContext';
import { fontCatalog } from '../../design/fontCatalog';
import type { ElementPatch, FontToken, Palette, TextAlign, TextElement, TextList } from '../../design/types';
import { useDesign } from '../../hooks/useDesign';
import { ColorTokenField } from '../ColorTokenField/ColorTokenField';
import { ElementRangeField } from '../ElementRangeField/ElementRangeField';
import { FontPicker } from '../FontPicker/FontPicker';
import { PropertySection } from '../PropertySection/PropertySection';
import { Segmented } from '../Segmented/Segmented';
import { TextEffectFields } from '../TextEffectFields/TextEffectFields';
import { TextField } from '../TextField/TextField';
import { TextPhotoFill } from '../TextPhotoFill/TextPhotoFill';
import { TextStyleActions } from '../TextStyleActions/TextStyleActions';
import { textPropertiesUtils } from './utils/textPropertiesUtils';
import styles from './TextProperties.module.scss';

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
  const sections = ui.freeMode.propSections;
  const isCurved = Boolean(element.curve);
  const weights = fontCatalog.FONTS[element.font].weights;
  const weightOptions = weights.map((weight) => ({ value: String(weight), label: ui.freeMode.weights[weight] }));

  const handleFontChange = (font: FontToken) => {
    onChange({
      font,
      fontWeight: textPropertiesUtils.getNearestWeight(element.fontWeight, fontCatalog.FONTS[font].weights),
    });
  };

  const handleListChange = (choice: ListChoice) => onChange({ list: choice === 'none' ? undefined : choice });

  const handleWeightChange = (value: string) => {
    const fontWeight = weights.find((weight) => String(weight) === value);
    if (fontWeight) onChange({ fontWeight });
  };

  return (
    <>
      <PropertySection title={sections.content}>
        <TextField
          onBlur={endCoalesce}
          field={TEXT_FIELD}
          value={element.text}
          onChange={(text) => onChange({ text }, { coalesceKey: `text:${element.id}` })}
        />
        <TextStyleActions element={element} onChange={onChange} />
      </PropertySection>
      <PropertySection title={sections.font}>
        <FontPicker label={ui.freeMode.props.font} value={element.font} onChange={handleFontChange} />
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
      </PropertySection>
      <PropertySection title={sections.paragraph}>
        <Segmented
          label={ui.freeMode.props.align}
          value={element.align}
          options={ALIGN_OPTIONS}
          onChange={(align) => onChange({ align })}
        />
        {!isCurved && (
          <Segmented
            label={texts.list}
            value={element.list ?? 'none'}
            options={LIST_OPTIONS}
            onChange={handleListChange}
          />
        )}
      </PropertySection>
      <PropertySection title={sections.color}>
        <ColorTokenField
          label={ui.freeMode.props.color}
          value={element.color}
          palette={palette}
          onChange={(color) => color && onChange({ color })}
        />
        <TextEffectFields element={element} palette={palette} onChange={onChange} />
        <TextPhotoFill element={element} onChange={onChange} />
      </PropertySection>
      <PropertySection title={sections.curve}>
        <ElementRangeField
          elementId={element.id}
          property="curve"
          label={texts.curve}
          value={element.curve ?? 0}
          onChange={onChange}
        />
        <p className={styles.hint}>{texts.curveHint}</p>
      </PropertySection>
    </>
  );
};

export { TextProperties };
