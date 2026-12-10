import { ui } from '../../content/ui';
import type { UpdateOptions } from '../../context/designContext';
import { shapeGeometryUtils } from '../../canvas/ShapeNode/utils/shapeGeometryUtils';
import { DEFAULT_STROKE_WIDTH, PROPERTY_RANGES } from '../../design/propertyRanges';
import type { ColorToken, ElementPatch, Palette, ShapeElement, ShapeKind } from '../../design/types';
import { useDesign } from '../../hooks/useDesign';
import { ColorTokenField } from '../ColorTokenField/ColorTokenField';
import { ElementRangeField } from '../ElementRangeField/ElementRangeField';
import { RangeField } from '../RangeField/RangeField';

const SIDES_RANGES: Partial<Record<ShapeKind, { min: number; max: number }>> = {
  polygon: PROPERTY_RANGES.sides,
  star: PROPERTY_RANGES.points,
  badge: PROPERTY_RANGES.badgePoints,
};

type ShapePropertiesProps = {
  element: ShapeElement;
  palette: Palette;
  onChange: (patch: ElementPatch, options?: UpdateOptions) => void;
};

const ShapeProperties = ({ element, palette, onChange }: ShapePropertiesProps) => {
  const props = ui.freeMode.props;
  const labels = ui.freeMode.elementsMore;
  const { endCoalesce } = useDesign();
  const sidesRange = SIDES_RANGES[element.shape];
  const { shape } = element;
  const sides = shapeGeometryUtils.isPolygonShape(shape)
    ? (element.sides ?? shapeGeometryUtils.DEFAULT_SIDES[shape])
    : 0;

  const handleStrokeChange = (stroke: ColorToken | null) => {
    const strokeWidth = stroke && element.strokeWidth === 0 ? DEFAULT_STROKE_WIDTH : element.strokeWidth;
    onChange({ stroke, strokeWidth });
  };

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
        onChange={handleStrokeChange}
      />
      {element.stroke && (
        <ElementRangeField
          elementId={element.id}
          property="strokeWidth"
          label={props.strokeWidth}
          value={element.strokeWidth}
          unit="px"
          onChange={onChange}
        />
      )}
      {sidesRange && (
        <RangeField
          label={element.shape === 'polygon' ? labels.sides : labels.points}
          value={sides}
          {...sidesRange}
          onChange={(sides) => onChange({ sides }, { coalesceKey: `sides:${element.id}` })}
          onCommit={endCoalesce}
        />
      )}
      {element.shape !== 'ellipse' && (
        <ElementRangeField
          elementId={element.id}
          property="cornerRadius"
          label={props.cornerRadius}
          value={element.cornerRadius}
          unit="px"
          onChange={onChange}
        />
      )}
    </>
  );
};

export { ShapeProperties };
