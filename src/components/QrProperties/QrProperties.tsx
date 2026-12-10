import { QR_MAX_LENGTH } from '../../content/limits';
import type { FieldData } from '../../content/types';
import { ui } from '../../content/ui';
import type { UpdateOptions } from '../../context/designContext';
import type { ElementPatch, Palette, QrElement } from '../../design/types';
import { useDesign } from '../../hooks/useDesign';
import { ColorTokenField } from '../ColorTokenField/ColorTokenField';
import { TextField } from '../TextField/TextField';

const QR_FIELD: FieldData = {
  key: 'value',
  label: ui.freeMode.elementsMore.qrValue,
  kind: 'text',
  maxLength: QR_MAX_LENGTH,
  placeholder: ui.freeMode.elementsMore.qrPlaceholder,
  hint: ui.freeMode.elementsMore.qrHint,
};

type QrPropertiesProps = {
  element: QrElement;
  palette: Palette;
  onChange: (patch: ElementPatch, options?: UpdateOptions) => void;
};

const QrProperties = ({ element, palette, onChange }: QrPropertiesProps) => {
  const { endCoalesce } = useDesign();
  const labels = ui.freeMode.elementsMore;

  return (
    <>
      <TextField
        field={QR_FIELD}
        value={element.value}
        onChange={(value) => onChange({ value }, { coalesceKey: `qr:${element.id}` })}
        onBlur={endCoalesce}
      />
      <ColorTokenField
        label={ui.freeMode.props.color}
        value={element.color}
        palette={palette}
        onChange={(color) => color && onChange({ color })}
      />
      <ColorTokenField
        label={labels.qrBackground}
        value={element.background}
        palette={palette}
        allowNone
        onChange={(background) => onChange({ background })}
      />
    </>
  );
};

export { QrProperties };
