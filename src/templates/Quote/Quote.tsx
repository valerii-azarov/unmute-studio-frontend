import { Eyebrow } from '../../brand/Eyebrow/Eyebrow';
import { RichText } from '../../brand/RichText/RichText';
import type { TemplateViewProps } from '../../content/types';
import { CanvasFooter } from '../CanvasFooter/CanvasFooter';
import { CanvasHeader } from '../CanvasHeader/CanvasHeader';
import styles from './Quote.module.scss';
import { quoteUtils } from './utils/quoteUtils';

const Quote = ({ values, format }: TemplateViewProps) => {
  const number = values.number.trim();
  const eyebrow = quoteUtils.getEyebrow(values);
  const titleSize = quoteUtils.getTitleSize(values.title, format);
  const textSize = quoteUtils.getTextSize(values.text, format);

  return (
    <div className={styles.root}>
      {number && <div className={styles.number}>{number}</div>}

      <CanvasHeader format={format} />

      <main className={styles.main} data-fit="content">
        {eyebrow && (
          <Eyebrow marked className={styles.eyebrow}>
            {eyebrow}
          </Eyebrow>
        )}
        {values.title.trim() && (
          <h1 className={styles.title} style={{ fontSize: titleSize }}>
            <RichText text={values.title} />
          </h1>
        )}
        <span className={styles.rule} />
        <p className={styles.text} style={{ fontSize: textSize }}>
          <RichText text={values.text} />
        </p>
        {values.author.trim() && <p className={styles.author}>{values.author}</p>}
      </main>

      <CanvasFooter format={format} text={values.footer} />
    </div>
  );
};

export { Quote };
