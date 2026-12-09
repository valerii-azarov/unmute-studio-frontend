import { ui } from '../../content/ui';
import { elementFactory, type ShapePreset, type TextPreset } from '../../design/elementFactory';
import type { BrandKind } from '../../design/types';
import { useDesign } from '../../hooks/useDesign';
import type { LoadedImage } from '../../utils/imageFileUtils';
import { FileButton } from '../FileButton/FileButton';
import styles from './AddElements.module.scss';

const TEXT_PRESETS: TextPreset[] = ['heading', 'body', 'script'];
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

const AddElements = () => {
  const { document, addElement } = useDesign();
  const labels = ui.freeMode.add;

  const toShapeAction = (preset: ShapePreset): AddAction => ({
    key: preset,
    label: labels[preset],
    className: styles.button,
    create: () => elementFactory.createShape(preset, document),
  });

  const textActions = TEXT_PRESETS.map((preset) => ({
    key: preset,
    label: labels[preset],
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
    add(elementFactory.createImage(image.url, image.width, image.height, document));
  };

  const renderButtons = (actions: AddAction[]) => {
    return actions.map(({ key, label, className, create }) => (
      <button key={key} type="button" className={className} onClick={() => add(create())}>
        {label}
      </button>
    ));
  };

  return (
    <section className={styles.group}>
      <h2 className={styles.title}>{labels.title}</h2>

      <div className={styles.block}>
        <span className={styles.label}>{labels.text}</span>
        <div className={styles.grid}>{renderButtons(textActions)}</div>
      </div>

      <div className={styles.block}>
        <span className={styles.label}>{labels.media}</span>
        <div className={styles.grid}>
          <FileButton className={styles.button} onImage={handleImage}>
            {labels.photo}
          </FileButton>
          {renderButtons(shapeActions)}
        </div>
      </div>

      <div className={styles.block}>
        <span className={styles.label}>{labels.brand}</span>
        <div className={styles.grid}>{renderButtons(brandActions)}</div>
      </div>
    </section>
  );
};

export { AddElements };
