import { ui } from '../../content/ui';
import type { UpdateOptions } from '../../context/designContext';
import { PROPERTY_RANGES } from '../../design/propertyRanges';
import type { ColorToken, ElementPatch, Palette, ShapeElement } from '../../design/types';
import { useDesign } from '../../hooks/useDesign';
import { ColorTokenField } from '../ColorTokenField/ColorTokenField';
import { RangeField } from '../RangeField/RangeField';

type LinePropertiesProps = {
  element: ShapeElement;
  palette: Palette;
  onChange: (patch: ElementPatch, options?: UpdateOptions) => void;
};

const LineProperties = ({ element, palette, onChange }: LinePropertiesProps) => {
  const { endCoalesce } = useDesign();
  const props = ui.freeMode.props;

  const handleColorChange = (stroke: ColorToken | null) => {
    if (stroke) onChange({ stroke, fill: null });
  };

  const handleThicknessChange = (thickness: number) => {
    const centerY = element.y + element.height / 2;
    onChange(
      { height: thickness, strokeWidth: thickness, y: centerY - thickness / 2 },
      { coalesceKey: `thickness:${element.id}` },
    );
  };

  return (
    <>
      <ColorTokenField
        label={props.color}
        value={element.stroke ?? element.fill}
        palette={palette}
        onChange={handleColorChange}
      />
      <RangeField
        label={props.thickness}
        value={element.height}
        {...PROPERTY_RANGES.strokeWidth}
        unit="px"
        onChange={handleThicknessChange}
        onCommit={endCoalesce}
      />
    </>
  );
};

export { LineProperties };
