import { Eyebrow } from '../../brand/Eyebrow/Eyebrow';
import { RichText } from '../../brand/RichText/RichText';
import type { TemplateViewProps } from '../../content/types';
import { fitUtils } from '../../utils/fitUtils';
import { CanvasFooter } from '../CanvasFooter/CanvasFooter';
import { CanvasHeader } from '../CanvasHeader/CanvasHeader';
import styles from './Quote.module.scss';

const TITLE_STEPS: Record<TemplateViewProps['format'], [number, number][]> = {
  post: [
    [16, 112],
    [30, 96],
    [Infinity, 82],
  ],
  story: [
    [16, 124],
    [30, 108],
    [Infinity, 92],
  ],
};

const TEXT_SIZE = { post: 40, story: 44 };
const LONG_TEXT_LENGTH = 220;
const LONG_TEXT_SHRINK = 4;

const Quote = ({ values, format }: TemplateViewProps) => {
  const number = values.number.trim();
  const eyebrow = [number, values.label.trim()].filter(Boolean).join(' — ');
  const titleSize = fitUtils.fitFontSize(values.title, { steps: TITLE_STEPS[format], width: 920 });
  const isLongText = fitUtils.plainText(values.text).length > LONG_TEXT_LENGTH;
  const textSize = TEXT_SIZE[format] - (isLongText ? LONG_TEXT_SHRINK : 0);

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
