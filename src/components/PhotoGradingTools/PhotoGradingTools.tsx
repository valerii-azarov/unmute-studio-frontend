import { ui } from '../../content/ui';
import type { PhotoGrading } from '../../hooks/usePhotoGrading';
import { ADJUSTMENT_MAX, DEFAULT_GRADING, GRADE_RANGES, SKIN_KEYS } from '../../photo/photoPresets';
import { ColorWheel } from '../ColorWheel/ColorWheel';
import { PhotoLutTools } from '../PhotoLutTools/PhotoLutTools';
import { PhotoSelectiveTools } from '../PhotoSelectiveTools/PhotoSelectiveTools';
import { PhotoSlider } from '../PhotoSlider/PhotoSlider';
import styles from './PhotoGradingTools.module.scss';

type PhotoGradingToolsProps = {
  tools: PhotoGrading;
};

const PhotoGradingTools = ({ tools }: PhotoGradingToolsProps) => {
  const texts = ui.photoEditor.grading;
  const { grading, skin, activeRange } = tools;
  const activeWheel = grading[activeRange];
  const wheels = GRADE_RANGES.map((range) => ({
    range,
    label: texts.ranges[range],
    value: { hue: grading[range].hue, amount: grading[range].amount },
  }));

  return (
    <div className={styles.tools}>
      <section className={styles.block}>
        <h4 className={styles.title}>{texts.wheelsTitle}</h4>
        <div className={styles.wheels}>
          {wheels.map(({ range, label, value }) => (
            <ColorWheel
              key={range}
              label={label}
              value={value}
              isActive={range === activeRange}
              onFocus={() => tools.setActiveRange(range)}
              onChange={(next, isFinal) => tools.changeWheel(range, next, isFinal)}
            />
          ))}
        </div>
        <p className={styles.hint}>{texts.wheelHint}</p>
        <PhotoSlider
          label={`${texts.luminance} — ${texts.ranges[activeRange]}`}
          value={activeWheel.luminance}
          min={-ADJUSTMENT_MAX}
          max={ADJUSTMENT_MAX}
          onChange={(luminance) => tools.changeWheel(activeRange, { luminance }, false)}
          onCommit={tools.commit}
          onReset={() => tools.changeWheel(activeRange, { luminance: 0 }, true)}
        />
        <PhotoSlider
          label={texts.blending}
          value={grading.blending}
          min={0}
          max={ADJUSTMENT_MAX}
          defaultValue={DEFAULT_GRADING.blending}
          onChange={(value) => tools.changeGrading('blending', value, false)}
          onCommit={tools.commit}
          onReset={() => tools.changeGrading('blending', DEFAULT_GRADING.blending, true)}
        />
        <PhotoSlider
          label={texts.balance}
          value={grading.balance}
          min={-ADJUSTMENT_MAX}
          max={ADJUSTMENT_MAX}
          onChange={(value) => tools.changeGrading('balance', value, false)}
          onCommit={tools.commit}
          onReset={() => tools.changeGrading('balance', 0, true)}
        />
        <button type="button" className={styles.reset} onClick={() => tools.resetWheel(activeRange)}>
          {texts.resetWheel}
        </button>
      </section>

      <PhotoSelectiveTools tools={tools} />

      <section className={styles.block}>
        <h4 className={styles.title}>{texts.skinTitle}</h4>
        <p className={styles.hint}>{texts.skinHint}</p>
        {SKIN_KEYS.map((key) => (
          <PhotoSlider
            key={key}
            label={texts.skinKeys[key]}
            value={skin[key]}
            min={key === 'uniformity' ? 0 : -ADJUSTMENT_MAX}
            max={ADJUSTMENT_MAX}
            onChange={(value) => tools.changeSkin(key, value, false)}
            onCommit={tools.commit}
            onReset={() => tools.resetSkin(key)}
          />
        ))}
      </section>

      <PhotoLutTools tools={tools} />
    </div>
  );
};

export { PhotoGradingTools };
