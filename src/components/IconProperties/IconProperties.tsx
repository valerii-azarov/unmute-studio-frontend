import { ui } from '../../content/ui';
import type { UpdateOptions } from '../../context/designContext';
import { PROPERTY_RANGES } from '../../design/propertyRanges';
import type { ElementPatch, IconElement, Palette } from '../../design/types';
import { useDesign } from '../../hooks/useDesign';
import { ColorTokenField } from '../ColorTokenField/ColorTokenField';
import { RangeField } from '../RangeField/RangeField';

const TEXTS = ui.freeMode.icons;

type IconPropertiesProps = {
  element: IconElement;
  palette: Palette;
  onChange: (patch: ElementPatch, options?: UpdateOptions) => void;
};

const IconProperties = ({ element, palette, onChange }: IconPropertiesProps) => {
  const { endCoalesce } = useDesign();

  const handleStroke = (strokeWidth: number) => {
    onChange({ strokeWidth }, { coalesceKey: `iconStroke:${element.id}` });
  };

  return (
    <>
      <ColorTokenField
        label={TEXTS.color}
        value={element.color}
        palette={palette}
        onChange={(color) => color && onChange({ color })}
      />
      <RangeField
        label={TEXTS.stroke}
        value={element.strokeWidth}
        {...PROPERTY_RANGES.iconStroke}
        onChange={handleStroke}
        onCommit={endCoalesce}
      />
    </>
  );
};

export { IconProperties };
