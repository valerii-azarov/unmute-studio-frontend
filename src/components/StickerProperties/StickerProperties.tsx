import type { FieldData } from '../../content/types';
import { ui } from '../../content/ui';
import type { UpdateOptions } from '../../context/designContext';
import { stickerArt } from '../../design/stickerArt';
import type { ElementPatch, Palette, StickerElement } from '../../design/types';
import { useDesign } from '../../hooks/useDesign';
import { ColorTokenField } from '../ColorTokenField/ColorTokenField';
import { TextField } from '../TextField/TextField';

const TEXTS = ui.freeMode.stickers;
const STICKER_TEXT_LENGTH = 14;

const TEXT_FIELD: FieldData = {
  key: 'text',
  label: TEXTS.text,
  kind: 'text',
  maxLength: STICKER_TEXT_LENGTH,
};

type StickerPropertiesProps = {
  element: StickerElement;
  palette: Palette;
  onChange: (patch: ElementPatch, options?: UpdateOptions) => void;
};

const StickerProperties = ({ element, palette, onChange }: StickerPropertiesProps) => {
  const { endCoalesce } = useDesign();
  const hasText = Boolean(stickerArt.STICKER_ART[element.sticker].textBox);

  return (
    <>
      {hasText && (
        <TextField
          field={TEXT_FIELD}
          value={element.text ?? ''}
          onChange={(text) => onChange({ text }, { coalesceKey: `sticker:${element.id}` })}
          onBlur={endCoalesce}
        />
      )}
      <ColorTokenField
        label={TEXTS.color}
        value={element.color}
        palette={palette}
        onChange={(color) => color && onChange({ color })}
      />
      {hasText && (
        <ColorTokenField
          label={TEXTS.textColor}
          value={element.textColor ?? 'bg'}
          palette={palette}
          onChange={(textColor) => textColor && onChange({ textColor })}
        />
      )}
    </>
  );
};

export { StickerProperties };
