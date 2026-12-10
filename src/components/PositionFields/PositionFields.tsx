import { elementNodeUtils } from '../../canvas/ElementNode/utils/elementNodeUtils';
import { FORMATS } from '../../content/formats';
import type { Format } from '../../content/types';
import { ui } from '../../content/ui';
import { selectionUtils, type AlignMode } from '../../design/selectionUtils';
import type { DesignElement, ElementPatch } from '../../design/types';
import { useDesign } from '../../hooks/useDesign';
import { AlignButtons } from '../AlignButtons/AlignButtons';
import { NumberField } from '../NumberField/NumberField';
import styles from './PositionFields.module.scss';

const MIN_SIZE = 8;
const FULL_TURN = 360;
const HALF_TURN = 180;

type FlipOption = {
  key: 'flipX' | 'flipY';
  label: string;
  isActive: boolean;
};

type PositionFieldsProps = {
  element: DesignElement;
  format: Format;
  onChange: (patch: ElementPatch) => void;
};

const normalizeAngle = (angle: number) => {
  const turned = ((angle % FULL_TURN) + FULL_TURN) % FULL_TURN;
  return turned > HALF_TURN ? turned - FULL_TURN : turned;
};

const PositionFields = ({ element, format, onChange }: PositionFieldsProps) => {
  const { pageOffset } = useDesign();
  const texts = ui.freeMode.arrange;
  const anchors = elementNodeUtils.getAnchors(element);
  const isText = element.type === 'text';
  const isLocked = Boolean(element.locked);
  const hasFreeHeight = anchors.includes('top-center');
  const isProportional = !isText && !anchors.includes('middle-left');
  const height = selectionUtils.getHeight(element);
  const pageX = element.x - pageOffset;
  const flips: FlipOption[] = [
    { key: 'flipX', label: texts.flipX, isActive: Boolean(element.flipX) },
    { key: 'flipY', label: texts.flipY, isActive: Boolean(element.flipY) },
  ];

  const handleAlign = (mode: AlignMode) => {
    const { width, height: pageHeight } = FORMATS[format];
    const [update] = selectionUtils.align([element], mode, { x: pageOffset, y: 0, width, height: pageHeight });
    onChange(update.patch);
  };

  const handleX = (value: number) => onChange({ x: value + pageOffset });

  const handleWidth = (value: number) => {
    const width = Math.max(MIN_SIZE, value);
    onChange(isProportional ? { width, height: (element.height * width) / element.width } : { width });
  };

  const handleHeight = (value: number) => {
    const nextHeight = Math.max(MIN_SIZE, value);
    onChange(
      isProportional
        ? { height: nextHeight, width: (element.width * nextHeight) / element.height }
        : { height: nextHeight },
    );
  };

  return (
    <section className={styles.position} aria-label={texts.title}>
      <h3 className={styles.title}>{texts.title}</h3>
      {!isLocked && <AlignButtons label={texts.alignToPage} onAlign={handleAlign} />}
      <div className={styles.grid}>
        <NumberField label={texts.x} value={pageX} isDisabled={isLocked} onCommit={handleX} />
        <NumberField label={texts.y} value={element.y} isDisabled={isLocked} onCommit={(y) => onChange({ y })} />
        <NumberField label={texts.width} value={element.width} isDisabled={isLocked} onCommit={handleWidth} />
        <NumberField
          label={texts.height}
          value={height}
          isDisabled={isLocked || isText || (!hasFreeHeight && !isProportional)}
          onCommit={handleHeight}
        />
        <NumberField
          label={texts.rotation}
          value={element.rotation}
          unit="°"
          isDisabled={isLocked}
          onCommit={(angle) => onChange({ rotation: normalizeAngle(angle) })}
        />
      </div>
      {!isText && !isLocked && (
        <div className={styles.flip}>
          <span className={styles.label}>{texts.flip}</span>
          <div className={styles.flipButtons}>
            {flips.map(({ key, label, isActive }) => (
              <button
                key={key}
                type="button"
                className={isActive ? styles.flipActive : styles.flipButton}
                aria-pressed={isActive}
                onClick={() => onChange({ [key]: !isActive })}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

export { PositionFields };
