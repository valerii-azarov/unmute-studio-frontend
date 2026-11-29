import { Eyebrow } from '../../brand/Eyebrow/Eyebrow';
import { RichText } from '../../brand/RichText/RichText';
import type { TemplateViewProps } from '../../content/types';
import { fitUtils } from '../../utils/fitUtils';
import { CanvasFooter } from '../CanvasFooter/CanvasFooter';
import { CanvasHeader } from '../CanvasHeader/CanvasHeader';
import styles from './Cover.module.scss';

const TITLE_STEPS: Record<TemplateViewProps['format'], [number, number][]> = {
  post: [
    [12, 180],
    [24, 148],
    [40, 122],
    [Infinity, 100],
  ],
  story: [
    [12, 180],
    [24, 156],
    [40, 132],
    [Infinity, 110],
  ],
};

const Cover = ({ values, format, photo }: TemplateViewProps) => {
  const titleSize = fitUtils.fitFontSize(values.title, { steps: TITLE_STEPS[format], width: 920 });
  const number = values.number.trim();

  return (
    <div className={styles.root}>
      {number && !photo && <div className={styles.number}>{number}</div>}

      <CanvasHeader format={format} />

      <main className={styles.main} data-fit="content">
        {photo && (
          <div className={styles.photo}>
            <img
              className={styles.image}
              src={photo.url}
              alt=""
              style={{ objectPosition: `50% ${photo.positionY}%` }}
            />
          </div>
        )}
        {values.eyebrow.trim() && (
          <Eyebrow marked className={styles.eyebrow}>
            {values.eyebrow}
          </Eyebrow>
        )}
        <h1 className={styles.title} style={{ fontSize: titleSize }}>
          <RichText text={values.title} />
        </h1>
        {values.subtitle.trim() && (
          <p className={styles.subtitle}>
            <RichText text={values.subtitle} />
          </p>
        )}
      </main>

      <CanvasFooter format={format} text={values.footer} />
    </div>
  );
};

export { Cover };
