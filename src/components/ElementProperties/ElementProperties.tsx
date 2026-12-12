import { Copy, Trash2 } from 'lucide';
import { ui } from '../../content/ui';
import type { UpdateOptions } from '../../context/designContext';
import { PROPERTY_RANGES } from '../../design/propertyRanges';
import type { Format } from '../../content/types';
import type { DesignElement, ElementPatch, Palette } from '../../design/types';
import { useDesign } from '../../hooks/useDesign';
import { layerUtils } from '../../utils/layerUtils';
import { ColorTokenField } from '../ColorTokenField/ColorTokenField';
import { IconGlyph } from '../IconGlyph/IconGlyph';
import { IconProperties } from '../IconProperties/IconProperties';
import { ImageProperties } from '../ImageProperties/ImageProperties';
import { LayerOrder } from '../LayerOrder/LayerOrder';
import { LayerThumb } from '../LayerThumb/LayerThumb';
import { LineProperties } from '../LineProperties/LineProperties';
import { PositionFields } from '../PositionFields/PositionFields';
import { PropertySection } from '../PropertySection/PropertySection';
import { QrProperties } from '../QrProperties/QrProperties';
import { RangeField } from '../RangeField/RangeField';
import { ShapeProperties } from '../ShapeProperties/ShapeProperties';
import { StickerProperties } from '../StickerProperties/StickerProperties';
import { TableProperties } from '../TableProperties/TableProperties';
import { TextProperties } from '../TextProperties/TextProperties';
import styles from './ElementProperties.module.scss';

const SECTIONED_TYPES: DesignElement['type'][] = ['text', 'image'];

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
  const sections = ui.freeMode.propSections;
  const kind = layerUtils.getLayerKind(element);
  const name = layerUtils.getLayerName(element);
  const opacityPercent = Math.round(element.opacity * PROPERTY_RANGES.opacityPercent.max);
  const hasOwnSections = SECTIONED_TYPES.includes(element.type);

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
    <section className={styles.properties} aria-label={kind}>
      <div className={styles.head}>
        <span className={styles.thumb}>
          <LayerThumb element={element} palette={palette} />
        </span>
        <span className={styles.identity}>
          <span className={styles.kind}>{kind}</span>
          <h2 className={styles.title}>{name}</h2>
        </span>
        <span className={styles.tools}>
          <button
            type="button"
            className={styles.tool}
            aria-label={labels.duplicate}
            title={labels.duplicate}
            onClick={() => onDuplicate(element.id)}
          >
            <IconGlyph node={Copy} className={styles.toolIcon} />
          </button>
          <button
            type="button"
            className={styles.toolDanger}
            aria-label={labels.remove}
            title={labels.remove}
            onClick={() => onRemove(element.id)}
          >
            <IconGlyph node={Trash2} className={styles.toolIcon} />
          </button>
        </span>
        <button type="button" className={styles.done} onClick={onDone}>
          {labels.done}
        </button>
      </div>

      {element.locked && <p className={styles.note}>{ui.freeMode.layers.locked}</p>}

      {hasOwnSections ? renderFields() : <PropertySection title={sections.look}>{renderFields()}</PropertySection>}

      <PropertySection title={sections.position}>
        <PositionFields element={element} format={format} onChange={handleChange} />
      </PropertySection>

      <PropertySection title={sections.layer}>
        <RangeField
          onCommit={endCoalesce}
          label={labels.opacity}
          value={opacityPercent}
          {...PROPERTY_RANGES.opacityPercent}
          unit="%"
          onChange={handleOpacityChange}
        />
        <LayerOrder id={element.id} />
      </PropertySection>
    </section>
  );
};

export { ElementProperties };
