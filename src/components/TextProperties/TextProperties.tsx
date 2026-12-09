import { TEXT_MAX_LENGTH } from '../../content/limits';
import { ui } from '../../content/ui';
import type { UpdateOptions } from '../../context/designContext';
import { designTokens } from '../../design/designTokens';
import { PROPERTY_RANGES } from '../../design/propertyRanges';
import type { ElementPatch, FontToken, Palette, TextAlign, TextElement } from '../../design/types';
import { useDesign } from '../../hooks/useDesign';
import { ColorTokenField } from '../ColorTokenField/ColorTokenField';
import { RangeField } from '../RangeField/RangeField';
import { Segmented } from '../Segmented/Segmented';
import { TextField } from '../TextField/TextField';
import { textPropertiesUtils } from './utils/textPropertiesUtils';

const FONT_OPTIONS = designTokens.FONT_TOKENS.map((font) => ({
  value: font,
  label: ui.freeMode.fonts[font],
}));

const ALIGN_OPTIONS: { value: TextAlign; label: string }[] = [
  { value: 'left', label: ui.freeMode.aligns.left },
  { value: 'center', label: ui.freeMode.aligns.center },
  { value: 'right', label: ui.freeMode.aligns.right },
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
  const weights = designTokens.FONT_WEIGHTS[element.font];
  const weightOptions = weights.map((weight) => ({ value: String(weight), label: ui.freeMode.weights[weight] }));

  const handleFontChange = (font: FontToken) => {
    onChange({
      font,
      fontWeight: textPropertiesUtils.getNearestWeight(element.fontWeight, designTokens.FONT_WEIGHTS[font]),
    });
  };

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
      <RangeField
        onCommit={endCoalesce}
        label={ui.freeMode.props.size}
        value={element.fontSize}
        {...PROPERTY_RANGES.fontSize}
        unit="px"
        onChange={(fontSize) => onChange({ fontSize }, { coalesceKey: `fontSize:${element.id}` })}
      />
      <RangeField
        onCommit={endCoalesce}
        label={ui.freeMode.props.lineHeight}
        value={element.lineHeight}
        {...PROPERTY_RANGES.lineHeight}
        onChange={(lineHeight) => onChange({ lineHeight }, { coalesceKey: `lineHeight:${element.id}` })}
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
    </>
  );
};

export { TextProperties };
