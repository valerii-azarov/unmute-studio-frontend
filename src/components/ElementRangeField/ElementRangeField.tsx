import type { UpdateOptions } from '../../context/designContext';
import { PROPERTY_RANGES } from '../../design/propertyRanges';
import type { ElementPatch } from '../../design/types';
import { useDesign } from '../../hooks/useDesign';
import { RangeField } from '../RangeField/RangeField';

type RangeProperty =
  'fontSize' | 'lineHeight' | 'strokeWidth' | 'cornerRadius' | 'letterSpacing' | 'effectStrength' | 'curve';

type ElementRangeFieldProps = {
  elementId: string;
  property: RangeProperty;
  label: string;
  value: number;
  unit?: string;
  onChange: (patch: ElementPatch, options?: UpdateOptions) => void;
};

const ElementRangeField = ({ elementId, property, label, value, unit, onChange }: ElementRangeFieldProps) => {
  const { endCoalesce } = useDesign();

  const handleChange = (nextValue: number) => {
    onChange({ [property]: nextValue }, { coalesceKey: `${property}:${elementId}` });
  };

  return (
    <RangeField
      label={label}
      value={value}
      {...PROPERTY_RANGES[property]}
      unit={unit}
      onChange={handleChange}
      onCommit={endCoalesce}
    />
  );
};

export { ElementRangeField };
