import { Eyebrow } from '../../brand/Eyebrow/Eyebrow';
import { RichText } from '../../brand/RichText/RichText';
import type { TemplateViewProps } from '../../content/types';
import { CanvasFooter } from '../CanvasFooter/CanvasFooter';
import { CanvasHeader } from '../CanvasHeader/CanvasHeader';
import styles from './Cover.module.scss';
import { coverUtils } from './utils/coverUtils';

const Cover = ({ values, format, photo }: TemplateViewProps) => {
  const titleSize = coverUtils.getTitleSize(values.title, format);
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
