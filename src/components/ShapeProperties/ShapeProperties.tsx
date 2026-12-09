import { ui } from '../../content/ui';
import type { UpdateOptions } from '../../context/designContext';
import { DEFAULT_STROKE_WIDTH, PROPERTY_RANGES } from '../../design/propertyRanges';
import type { ElementPatch, Palette, ShapeElement } from '../../design/types';
import { useDesign } from '../../hooks/useDesign';
import { ColorTokenField } from '../ColorTokenField/ColorTokenField';
import { RangeField } from '../RangeField/RangeField';

type ShapePropertiesProps = {
  element: ShapeElement;
  palette: Palette;
  onChange: (patch: ElementPatch, options?: UpdateOptions) => void;
};

const ShapeProperties = ({ element, palette, onChange }: ShapePropertiesProps) => {
  const { endCoalesce } = useDesign();
  const props = ui.freeMode.props;

  const handleThicknessChange = (thickness: number) => {
    const centerY = element.y + element.height / 2;
    onChange(
      { height: thickness, strokeWidth: thickness, y: centerY - thickness / 2 },
      { coalesceKey: `thickness:${element.id}` },
    );
  };

  if (element.shape === 'line') {
    return (
      <>
        <ColorTokenField
          label={props.color}
          value={element.stroke ?? element.fill}
          palette={palette}
          onChange={(stroke) => stroke && onChange({ stroke, fill: null })}
        />
        <RangeField
          onCommit={endCoalesce}
          label={props.thickness}
          value={element.height}
          {...PROPERTY_RANGES.strokeWidth}
          unit="px"
          onChange={handleThicknessChange}
        />
      </>
    );
  }

  return (
    <>
      <ColorTokenField
        label={props.fill}
        value={element.fill}
        palette={palette}
        allowNone
        onChange={(fill) => onChange({ fill })}
      />
      <ColorTokenField
        label={props.stroke}
        value={element.stroke}
        palette={palette}
        allowNone
        onChange={(stroke) =>
          onChange({
            stroke,
            strokeWidth: stroke && element.strokeWidth === 0 ? DEFAULT_STROKE_WIDTH : element.strokeWidth,
          })
        }
      />
      {element.stroke && (
        <RangeField
          onCommit={endCoalesce}
          label={props.strokeWidth}
          value={element.strokeWidth}
          {...PROPERTY_RANGES.strokeWidth}
          unit="px"
          onChange={(strokeWidth) => onChange({ strokeWidth }, { coalesceKey: `strokeWidth:${element.id}` })}
        />
      )}
      {element.shape === 'rect' && (
        <RangeField
          onCommit={endCoalesce}
          label={props.cornerRadius}
          value={element.cornerRadius}
          {...PROPERTY_RANGES.cornerRadius}
          unit="px"
          onChange={(cornerRadius) => onChange({ cornerRadius }, { coalesceKey: `cornerRadius:${element.id}` })}
        />
      )}
    </>
  );
};

export { ShapeProperties };
