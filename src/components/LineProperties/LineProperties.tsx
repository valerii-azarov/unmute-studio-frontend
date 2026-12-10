import { lineGeometryUtils } from '../../canvas/ShapeNode/utils/lineGeometryUtils';
import { ui } from '../../content/ui';
import type { UpdateOptions } from '../../context/designContext';
import { PROPERTY_RANGES } from '../../design/propertyRanges';
import type { ColorToken, ElementPatch, LineDash, Palette, ShapeElement } from '../../design/types';
import { useDesign } from '../../hooks/useDesign';
import { ColorTokenField } from '../ColorTokenField/ColorTokenField';
import { RangeField } from '../RangeField/RangeField';
import { Segmented } from '../Segmented/Segmented';
import styles from './LineProperties.module.scss';

const DASH_OPTIONS: { value: LineDash; label: string }[] = [
  { value: 'solid', label: ui.freeMode.elementsMore.dashes.solid },
  { value: 'dashed', label: ui.freeMode.elementsMore.dashes.dashed },
  { value: 'dotted', label: ui.freeMode.elementsMore.dashes.dotted },
];

type ArrowToggle = {
  key: 'arrowStart' | 'arrowEnd';
  label: string;
  isActive: boolean;
};

type LinePropertiesProps = {
  element: ShapeElement;
  palette: Palette;
  onChange: (patch: ElementPatch, options?: UpdateOptions) => void;
};

const LineProperties = ({ element, palette, onChange }: LinePropertiesProps) => {
  const { endCoalesce } = useDesign();
  const props = ui.freeMode.props;
  const labels = ui.freeMode.elementsMore;
  const bend = element.bend ?? 0;
  const thickness = lineGeometryUtils.getThickness(element);
  const centerY = element.y + element.height / 2;
  const arrows: ArrowToggle[] = [
    { key: 'arrowStart', label: labels.arrowStart, isActive: Boolean(element.arrowStart) },
    { key: 'arrowEnd', label: labels.arrowEnd, isActive: Boolean(element.arrowEnd) },
  ];

  const resize = (nextThickness: number, nextBend: number, key: string) => {
    const height = nextThickness + Math.abs(nextBend);
    onChange(
      { height, strokeWidth: nextThickness, bend: nextBend, y: centerY - height / 2 },
      { coalesceKey: `${key}:${element.id}` },
    );
  };

  const handleColorChange = (stroke: ColorToken | null) => {
    if (stroke) onChange({ stroke, fill: null });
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
        value={thickness}
        {...PROPERTY_RANGES.strokeWidth}
        unit="px"
        onChange={(value) => resize(value, bend, 'thickness')}
        onCommit={endCoalesce}
      />
      <Segmented
        label={labels.dash}
        value={element.dash ?? 'solid'}
        options={DASH_OPTIONS}
        onChange={(dash) => onChange({ dash })}
      />
      <div className={styles.field}>
        <span className={styles.label}>{labels.arrows}</span>
        <div className={styles.pair}>
          {arrows.map(({ key, label, isActive }) => (
            <button
              key={key}
              type="button"
              className={isActive ? styles.toggleActive : styles.toggle}
              aria-pressed={isActive}
              onClick={() => onChange({ [key]: !isActive })}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <RangeField
        label={labels.bend}
        value={bend}
        {...PROPERTY_RANGES.bend}
        unit="px"
        onChange={(value) => resize(thickness, value, 'bend')}
        onCommit={endCoalesce}
      />
    </>
  );
};

export { LineProperties };
