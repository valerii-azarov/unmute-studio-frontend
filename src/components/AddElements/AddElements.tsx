import { ui } from '../../content/ui';
import { elementFactory, type ShapePreset } from '../../design/elementFactory';
import { textStyles } from '../../design/textStyles';
import type { BrandKind } from '../../design/types';
import { useDesign } from '../../hooks/useDesign';
import type { LoadedImage } from '../../utils/imageFileUtils';
import { FileButton } from '../FileButton/FileButton';
import styles from './AddElements.module.scss';

const SHAPE_PRESETS: ShapePreset[] = ['rect', 'ellipse', 'line'];
const BRAND_KINDS: Exclude<BrandKind, 'arrow'>[] = ['logo', 'mic', 'soundWave'];
const BRAND_SHAPES: ShapePreset[] = ['muteLine', 'plate', 'disc'];

type CreatedElement = ReturnType<typeof elementFactory.createText>;

type AddAction = {
  key: string;
  label: string;
  className: string;
  create: () => CreatedElement;
};

type AddElementsProps = {
  group: 'text' | 'elements' | 'photos';
};

const AddElements = ({ group }: AddElementsProps) => {
  const { document, addElement } = useDesign();
  const labels = ui.freeMode.add;

  const toShapeAction = (preset: ShapePreset): AddAction => ({
    key: preset,
    label: labels[preset],
    className: styles.button,
    create: () => elementFactory.createShape(preset, document),
  });

  const textActions = textStyles.TEXT_PRESET_ORDER.map((preset) => ({
    key: preset,
    label: labels.textButtons[preset],
    className: styles[`text_${preset}`],
    create: () => elementFactory.createText(preset, document),
  }));
  const shapeActions = SHAPE_PRESETS.map(toShapeAction);
  const brandActions = [
    ...BRAND_KINDS.map((kind) => ({
      key: kind,
      label: labels[kind],
      className: styles.button,
      create: () => elementFactory.createBrand(kind, document),
    })),
    ...BRAND_SHAPES.map(toShapeAction),
  ];

  const add = ({ element, index }: CreatedElement) => addElement(element, { index });

  const handleImage = (image: LoadedImage) => {
    add(elementFactory.createImage(image, document));
  };

  const renderButtons = (actions: AddAction[]) => {
    return actions.map(({ key, label, className, create }) => (
      <button key={key} type="button" className={className} onClick={() => add(create())}>
        {label}
      </button>
    ));
  };

  if (group === 'text') {
    return (
      <div className={styles.block}>
        <span className={styles.label}>{labels.textStyles}</span>
        <div className={styles.textList}>{renderButtons(textActions)}</div>
      </div>
    );
  }

  if (group === 'photos') {
    return (
      <div className={styles.block}>
        <FileButton className={styles.upload} onImage={handleImage}>
          {labels.photoUpload}
        </FileButton>
        <p className={styles.hint}>{labels.photoHint}</p>
      </div>
    );
  }

  return (
    <div className={styles.group}>
      <div className={styles.block}>
        <span className={styles.label}>{labels.shapes}</span>
        <div className={styles.grid}>{renderButtons(shapeActions)}</div>
      </div>
      <div className={styles.block}>
        <span className={styles.label}>{labels.brand}</span>
        <div className={styles.grid}>{renderButtons(brandActions)}</div>
      </div>
    </div>
  );
};

export { AddElements };
