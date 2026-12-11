import { ui } from '../../content/ui';
import type { UpdateOptions } from '../../context/designContext';
import { PROPERTY_RANGES } from '../../design/propertyRanges';
import type { Format } from '../../content/types';
import type { DesignElement, ElementPatch, Palette } from '../../design/types';
import { useDesign } from '../../hooks/useDesign';
import { ColorTokenField } from '../ColorTokenField/ColorTokenField';
import { ImageProperties } from '../ImageProperties/ImageProperties';
import { LayerOrder } from '../LayerOrder/LayerOrder';
import { RangeField } from '../RangeField/RangeField';
import { LineProperties } from '../LineProperties/LineProperties';
import { PositionFields } from '../PositionFields/PositionFields';
import { IconProperties } from '../IconProperties/IconProperties';
import { QrProperties } from '../QrProperties/QrProperties';
import { ShapeProperties } from '../ShapeProperties/ShapeProperties';
import { StickerProperties } from '../StickerProperties/StickerProperties';
import { TableProperties } from '../TableProperties/TableProperties';
import { TextProperties } from '../TextProperties/TextProperties';
import styles from './ElementProperties.module.scss';

type ElementPropertiesProps = {
  element: DesignElement;
  palette: Palette;
  format: Format;
  onChange: (id: string, patch: ElementPatch, options?: UpdateOptions) => void;
  onDuplicate: (id: string) => void;
  onRemove: (id: string) => void;
  onDone: () => void;
};

const ElementProperties = (props: ElementPropertiesProps) => {
  const { element, palette, format, onChange, onDuplicate, onRemove, onDone } = props;
  const { endCoalesce } = useDesign();
  const labels = ui.freeMode.props;
  const opacityPercent = Math.round(element.opacity * PROPERTY_RANGES.opacityPercent.max);

  const handleChange = (patch: ElementPatch, options?: UpdateOptions) => onChange(element.id, patch, options);

  const handleOpacityChange = (percent: number) => {
    handleChange({ opacity: percent / PROPERTY_RANGES.opacityPercent.max }, { coalesceKey: `opacity:${element.id}` });
  };

  const renderFields = () => {
    switch (element.type) {
      case 'text':
        return <TextProperties element={element} palette={palette} onChange={handleChange} />;
      case 'image':
        return <ImageProperties element={element} onChange={handleChange} />;
      case 'shape':
        return element.shape === 'line' ? (
          <LineProperties element={element} palette={palette} onChange={handleChange} />
        ) : (
          <ShapeProperties element={element} palette={palette} onChange={handleChange} />
        );
      case 'qr':
        return <QrProperties element={element} palette={palette} onChange={handleChange} />;
      case 'sticker':
        return <StickerProperties element={element} palette={palette} onChange={handleChange} />;
      case 'icon':
        return <IconProperties element={element} palette={palette} onChange={handleChange} />;
      case 'table':
        return <TableProperties element={element} palette={palette} onChange={handleChange} />;
      case 'brand':
        return (
          <ColorTokenField
            label={labels.color}
            value={element.color}
            palette={palette}
            onChange={(color) => color && handleChange({ color })}
          />
        );
    }
  };

  return (
    <section className={styles.properties} aria-label={ui.freeMode.elementTitles[element.type]}>
      <div className={styles.head}>
        <h2 className={styles.title}>{ui.freeMode.elementTitles[element.type]}</h2>
        <button type="button" className={styles.done} onClick={onDone}>
          {labels.done}
        </button>
      </div>

      {element.locked && <p className={styles.note}>{ui.freeMode.layers.locked}</p>}

      {renderFields()}

      <RangeField
        onCommit={endCoalesce}
        label={labels.opacity}
        value={opacityPercent}
        {...PROPERTY_RANGES.opacityPercent}
        unit="%"
        onChange={handleOpacityChange}
      />

      <PositionFields element={element} format={format} onChange={handleChange} />

      <LayerOrder id={element.id} />

      <div className={styles.actions}>
        <button type="button" className={styles.action} onClick={() => onDuplicate(element.id)}>
          {labels.duplicate}
        </button>
        <button type="button" className={styles.actionDanger} onClick={() => onRemove(element.id)}>
          {labels.remove}
        </button>
      </div>
    </section>
  );
};

export { ElementProperties };
