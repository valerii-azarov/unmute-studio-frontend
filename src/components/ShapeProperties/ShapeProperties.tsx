import { ui } from '../../content/ui';
import type { UpdateOptions } from '../../context/designContext';
import { DEFAULT_STROKE_WIDTH } from '../../design/propertyRanges';
import type { ColorToken, ElementPatch, Palette, ShapeElement } from '../../design/types';
import { ColorTokenField } from '../ColorTokenField/ColorTokenField';
import { ElementRangeField } from '../ElementRangeField/ElementRangeField';

type ShapePropertiesProps = {
  element: ShapeElement;
  palette: Palette;
  onChange: (patch: ElementPatch, options?: UpdateOptions) => void;
};

const ShapeProperties = ({ element, palette, onChange }: ShapePropertiesProps) => {
  const props = ui.freeMode.props;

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
      {element.shape === 'rect' && (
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
