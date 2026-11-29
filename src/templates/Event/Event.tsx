import { Eyebrow } from '../../brand/Eyebrow/Eyebrow';
import { RichText } from '../../brand/RichText/RichText';
import type { TemplateViewProps } from '../../content/types';
import { ui } from '../../content/ui';
import { fitUtils } from '../../utils/fitUtils';
import { CanvasHeader } from '../CanvasHeader/CanvasHeader';
import { eventUtils } from './utils/eventUtils';
import styles from './Event.module.scss';

const TITLE_STEPS: Record<TemplateViewProps['format'], [number, number][]> = {
  post: [
    [16, 120],
    [30, 100],
    [Infinity, 84],
  ],
  story: [
    [16, 136],
    [30, 116],
    [Infinity, 96],
  ],
};

const Event = ({ values, format }: TemplateViewProps) => {
  const titleSize = fitUtils.fitFontSize(values.title, { steps: TITLE_STEPS[format], width: 920 });
  const day = eventUtils.getDay(values.date);
  const rows = [
    { label: ui.event.date, value: values.date },
    { label: ui.event.time, value: values.time },
    { label: ui.event.place, value: values.place },
  ].filter((row) => row.value.trim());

  return (
    <div className={styles.root}>
      {day && <div className={styles.number}>{day}</div>}

      <CanvasHeader format={format} />

      <main className={styles.main} data-fit="content">
        {values.eyebrow.trim() && (
          <Eyebrow marked className={styles.eyebrow}>
            {values.eyebrow}
          </Eyebrow>
        )}
        <h1 className={styles.title} style={{ fontSize: titleSize }}>
          <RichText text={values.title} />
        </h1>

        {rows.length > 0 && (
          <dl className={styles.info}>
            {rows.map((row) => {
              return (
                <div key={row.label} className={styles.row}>
                  <dt className={styles.label}>{row.label}</dt>
                  <dd className={styles.value}>{row.value}</dd>
                </div>
              );
            })}
          </dl>
        )}

        {values.description.trim() && (
          <p className={styles.description}>
            <RichText text={values.description} />
          </p>
        )}
      </main>

      {values.cta.trim() && (
        <div className={styles.cta}>
          <span className={styles.ctaText}>{values.cta}</span>
          <svg className={styles.arrow} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 12h18M14 5l7 7-7 7" />
          </svg>
        </div>
      )}
    </div>
  );
};

export { Event };
