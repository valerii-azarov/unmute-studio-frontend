import { imageNodeUtils } from '../../canvas/ImageNode/utils/imageNodeUtils';
import { ui } from '../../content/ui';
import type { UpdateOptions } from '../../context/designContext';
import { PROPERTY_RANGES } from '../../design/propertyRanges';
import type { ElementPatch, ImageElement } from '../../design/types';
import { useDesign } from '../../hooks/useDesign';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import { FaceFramingButton } from '../FaceFramingButton/FaceFramingButton';
import { RangeField } from '../RangeField/RangeField';
import styles from './PhotoFramingFields.module.scss';

const PERCENT = 100;
const CENTER = 50;

type PhotoFramingFieldsProps = {
  element: ImageElement;
  onChange: (patch: ElementPatch, options?: UpdateOptions) => void;
};

const PhotoFramingFields = ({ element, onChange }: PhotoFramingFieldsProps) => {
  const { framingId, setFramingId, endCoalesce } = useDesign();
  const texts = ui.freeMode.frames;
  const isFraming = framingId === element.id;
  const focus = imageNodeUtils.getFocus(element);
  const isDefault = focus.zoom === imageNodeUtils.MIN_ZOOM && focus.x === CENTER && focus.y === CENTER;

  useEscapeKey(() => setFramingId(null), isFraming);

  const handleToggle = () => setFramingId(isFraming ? null : element.id);

  const handleZoom = (percent: number) => {
    onChange({ zoom: percent / PERCENT }, { coalesceKey: `zoom:${element.id}` });
  };

  const handleReset = () => onChange({ focusX: undefined, focusY: CENTER, zoom: undefined });

  return (
    <div className={styles.framing}>
      {!element.isPanorama && <FaceFramingButton element={element} onChange={onChange} />}
      <button
        type="button"
        className={isFraming ? styles.toggleActive : styles.toggle}
        aria-pressed={isFraming}
        onClick={handleToggle}
      >
        {isFraming ? texts.framingDone : texts.framing}
      </button>
      {isFraming && <p className={styles.hint}>{texts.framingHint}</p>}
      <RangeField
        label={texts.zoom}
        value={Math.round(focus.zoom * PERCENT)}
        {...PROPERTY_RANGES.photoZoom}
        unit="%"
        onChange={handleZoom}
        onCommit={endCoalesce}
      />
      {!isDefault && (
        <button type="button" className={styles.reset} onClick={handleReset}>
          {texts.resetFraming}
        </button>
      )}
    </div>
  );
};

export { PhotoFramingFields };
