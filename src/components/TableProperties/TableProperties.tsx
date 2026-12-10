import { TABLE_MAX_LENGTH } from '../../content/limits';
import type { FieldData } from '../../content/types';
import { ui } from '../../content/ui';
import type { UpdateOptions } from '../../context/designContext';
import { PROPERTY_RANGES } from '../../design/propertyRanges';
import type { ElementPatch, Palette, TableElement } from '../../design/types';
import { useDesign } from '../../hooks/useDesign';
import { ColorTokenField } from '../ColorTokenField/ColorTokenField';
import { RangeField } from '../RangeField/RangeField';
import { Segmented } from '../Segmented/Segmented';
import { TextField } from '../TextField/TextField';

type HeaderChoice = 'plain' | 'header';

const TABLE_FIELD: FieldData = {
  key: 'text',
  label: ui.freeMode.elementsMore.tableText,
  kind: 'textarea',
  maxLength: TABLE_MAX_LENGTH,
  rows: 6,
  hint: ui.freeMode.elementsMore.tableHint,
};

const HEADER_OPTIONS: { value: HeaderChoice; label: string }[] = [
  { value: 'plain', label: ui.freeMode.elementsMore.tableHeaderOptions.plain },
  { value: 'header', label: ui.freeMode.elementsMore.tableHeaderOptions.header },
];

type TablePropertiesProps = {
  element: TableElement;
  palette: Palette;
  onChange: (patch: ElementPatch, options?: UpdateOptions) => void;
};

const TableProperties = ({ element, palette, onChange }: TablePropertiesProps) => {
  const { endCoalesce } = useDesign();
  const labels = ui.freeMode.elementsMore;

  return (
    <>
      <TextField
        field={TABLE_FIELD}
        value={element.text}
        onChange={(text) => onChange({ text }, { coalesceKey: `table:${element.id}` })}
        onBlur={endCoalesce}
      />
      <Segmented
        label={labels.tableHeader}
        value={element.hasHeader ? 'header' : 'plain'}
        options={HEADER_OPTIONS}
        onChange={(choice) => onChange({ hasHeader: choice === 'header' })}
      />
      <RangeField
        label={labels.tableSize}
        value={element.fontSize}
        {...PROPERTY_RANGES.tableFontSize}
        unit="px"
        onChange={(fontSize) => onChange({ fontSize }, { coalesceKey: `tableSize:${element.id}` })}
        onCommit={endCoalesce}
      />
      <ColorTokenField
        label={ui.freeMode.props.color}
        value={element.color}
        palette={palette}
        onChange={(color) => color && onChange({ color })}
      />
      <ColorTokenField
        label={labels.lineColor}
        value={element.lineColor}
        palette={palette}
        onChange={(lineColor) => lineColor && onChange({ lineColor })}
      />
    </>
  );
};

export { TableProperties };
