import { useState } from 'react';
import { ui } from '../../content/ui';
import type { Histogram } from '../../photo/photoHistogramUtils';
import { CURVE_CHANNELS, LEVELS } from '../../photo/photoPresets';
import type { CurveChannel, CurvePoint, Curves, LevelKey, Levels } from '../../photo/photoTypes';
import { CurveEditor } from '../CurveEditor/CurveEditor';
import { PhotoSlider } from '../PhotoSlider/PhotoSlider';
import styles from './PhotoCurveTools.module.scss';

const LEVEL_MAX = 100;

type PhotoCurveToolsProps = {
  curves: Curves;
  levels: Levels;
  histogram: Histogram | null;
  onCurveChange: (channel: CurveChannel, points: CurvePoint[]) => void;
  onCurveReset: (channel: CurveChannel) => void;
  onLevelChange: (key: LevelKey, value: number) => void;
  onLevelReset: (key: LevelKey) => void;
  onCommit: () => void;
};

const PhotoCurveTools = (props: PhotoCurveToolsProps) => {
  const { curves, levels, histogram, onCurveChange, onCurveReset, onLevelChange, onLevelReset, onCommit } = props;
  const [channel, setChannel] = useState<CurveChannel>('rgb');
  const texts = ui.photoEditor;

  return (
    <div className={styles.tools}>
      <div className={styles.block}>
        <div className={styles.head}>
          <span className={styles.label}>{texts.curve}</span>
          <div className={styles.channels} role="radiogroup" aria-label={texts.curve}>
            {CURVE_CHANNELS.map((item) => (
              <button
                key={item}
                type="button"
                role="radio"
                className={styles.channel}
                data-channel={item}
                aria-checked={channel === item}
                aria-label={texts.channels[item]}
                onClick={() => setChannel(item)}
              >
                {texts.channelShort[item]}
              </button>
            ))}
          </div>
        </div>
        <CurveEditor
          channel={channel}
          points={curves[channel]}
          histogram={histogram?.[channel] ?? null}
          onPreview={(points) => onCurveChange(channel, points)}
          onCommit={onCommit}
        />
        <div className={styles.foot}>
          <p className={styles.hint}>{texts.curveHint}</p>
          <button type="button" className={styles.reset} onClick={() => onCurveReset(channel)}>
            {texts.resetCurve}
          </button>
        </div>
      </div>

      <div className={styles.block}>
        <span className={styles.label}>{texts.levels}</span>
        {LEVELS.map(({ key, min }) => (
          <PhotoSlider
            key={key}
            label={texts.levelKeys[key]}
            value={levels[key]}
            min={min}
            max={LEVEL_MAX}
            onChange={(value) => onLevelChange(key, value)}
            onCommit={onCommit}
            onReset={() => onLevelReset(key)}
          />
        ))}
      </div>
    </div>
  );
};

export { PhotoCurveTools };
