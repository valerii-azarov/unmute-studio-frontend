import { ui } from '../../content/ui';
import { elementFactory, type ShapePreset, type TextPreset } from '../../design/elementFactory';
import type { BrandKind } from '../../design/types';
import { useDesign } from '../../hooks/useDesign';
import { imageFileUtils } from '../../utils/imageFileUtils';
import { FileButton } from '../FileButton/FileButton';
import styles from './AddElements.module.scss';

const TEXT_PRESETS: TextPreset[] = ['heading', 'body', 'script'];
const SHAPE_PRESETS: ShapePreset[] = ['rect', 'ellipse', 'line'];
const BRAND_KINDS: Exclude<BrandKind, 'arrow'>[] = ['logo', 'mic', 'soundWave'];
const BRAND_SHAPES: ShapePreset[] = ['muteLine', 'plate', 'disc'];

const AddElements = () => {
  const { document, addElement } = useDesign();
  const labels = ui.freeMode.add;

  const add = ({ element, index }: ReturnType<typeof elementFactory.createText>) => {
    addElement(element, { index });
  };

  const handlePhotoFile = async (file: File) => {
    try {
      const image = await imageFileUtils.readImage(file);
      add(elementFactory.createImage(image.url, image.width, image.height, document));
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <section className={styles.group}>
      <h2 className={styles.title}>{labels.title}</h2>

      <div className={styles.block}>
        <span className={styles.label}>{labels.text}</span>
        <div className={styles.grid}>
          {TEXT_PRESETS.map((preset) => {
            return (
              <button
                key={preset}
                type="button"
                className={styles[`text_${preset}`]}
                onClick={() => add(elementFactory.createText(preset, document))}
              >
                {labels[preset]}
              </button>
            );
          })}
        </div>
      </div>

      <div className={styles.block}>
        <span className={styles.label}>{labels.media}</span>
        <div className={styles.grid}>
          <FileButton className={styles.button} onFile={handlePhotoFile}>
            {labels.photo}
          </FileButton>
          {SHAPE_PRESETS.map((preset) => {
            return (
              <button
                key={preset}
                type="button"
                className={styles.button}
                onClick={() => add(elementFactory.createShape(preset, document))}
              >
                {labels[preset]}
              </button>
            );
          })}
        </div>
      </div>

      <div className={styles.block}>
        <span className={styles.label}>{labels.brand}</span>
        <div className={styles.grid}>
          {BRAND_KINDS.map((kind) => {
            return (
              <button
                key={kind}
                type="button"
                className={styles.button}
                onClick={() => add(elementFactory.createBrand(kind, document))}
              >
                {labels[kind]}
              </button>
            );
          })}
          {BRAND_SHAPES.map((preset) => {
            return (
              <button
                key={preset}
                type="button"
                className={styles.button}
                onClick={() => add(elementFactory.createShape(preset, document))}
              >
                {labels[preset]}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export { AddElements };
