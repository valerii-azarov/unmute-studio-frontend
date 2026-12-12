import { ui } from '../../content/ui';
import type { PhotoFxTools as FxTools } from '../../hooks/usePhotoFx';
import { DEFAULT_FX, FOCUS_MODES, FX_SLIDERS, LEAK_COLORS, type FxGroup } from '../../photo/photoPresets';
import type { LeakColor } from '../../photo/photoTypes';
import { PhotoSlider } from '../PhotoSlider/PhotoSlider';
import styles from './PhotoFxTools.module.scss';

const LEAK_IDS = Object.keys(LEAK_COLORS).filter((id): id is LeakColor => id in LEAK_COLORS);

type PhotoFxToolsProps = {
  tools: FxTools;
};

const PhotoFxTools = ({ tools }: PhotoFxToolsProps) => {
  const texts = ui.photoEditor.fx;
  const { fx } = tools;
  const leakOptions = [
    { id: null, label: texts.leakNone, color: null },
    ...LEAK_IDS.map((id) => ({ id, label: texts.leakColors[id], color: LEAK_COLORS[id] })),
  ];

  const renderSliders = (group: FxGroup) =>
    FX_SLIDERS[group].map(({ key, min, max, unit }) => (
      <PhotoSlider
        key={key}
        label={texts.sliders[key]}
        value={fx[key]}
        min={min}
        max={max}
        unit={unit}
        defaultValue={DEFAULT_FX[key]}
        onChange={(value) => tools.change(key, value, false)}
        onCommit={tools.commit}
        onReset={() => tools.reset(key)}
      />
    ));

  return (
    <div className={styles.tools}>
      <section className={styles.block}>
        <h4 className={styles.title}>{texts.sections.focus}</h4>
        <div className={styles.modes} role="radiogroup" aria-label={texts.focusModeLabel}>
          {FOCUS_MODES.map((mode) => (
            <button
              key={mode}
              type="button"
              role="radio"
              className={styles.mode}
              aria-checked={fx.focusMode === mode}
              onClick={() => tools.setFocusMode(mode)}
            >
              {texts.focusModes[mode]}
            </button>
          ))}
        </div>
        <p className={styles.hint}>{texts.focusHints[fx.focusMode]}</p>
        {renderSliders('focus')}
        {fx.focusMode === 'tiltShift' && renderSliders('tilt')}
      </section>

      <section className={styles.block}>
        <h4 className={styles.title}>{texts.sections.optics}</h4>
        {renderSliders('optics')}
      </section>

      <section className={styles.block}>
        <h4 className={styles.title}>{texts.sections.glitch}</h4>
        {renderSliders('glitch')}
      </section>

      <section className={styles.block}>
        <h4 className={styles.title}>{texts.sections.halftone}</h4>
        {renderSliders('halftone')}
      </section>

      <section className={styles.block}>
        <h4 className={styles.title}>{texts.sections.leak}</h4>
        <div className={styles.leaks} role="radiogroup" aria-label={texts.leakLabel}>
          {leakOptions.map((option) => (
            <button
              key={option.id ?? 'none'}
              type="button"
              role="radio"
              className={styles.leak}
              aria-checked={fx.leak === option.id}
              aria-label={option.label}
              title={option.label}
              onClick={() => tools.setLeak(option.id)}
            >
              <span
                className={styles.leakSwatch}
                style={option.color ? { background: option.color } : undefined}
                data-empty={option.color === null}
              />
            </button>
          ))}
        </div>
        {fx.leak && renderSliders('leak')}
      </section>

      <section className={styles.block}>
        <h4 className={styles.title}>{texts.sections.film}</h4>
        {renderSliders('film')}
      </section>
    </div>
  );
};

export { PhotoFxTools };
