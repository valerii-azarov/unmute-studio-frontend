import { Eraser, Trash2 } from 'lucide';
import { ui } from '../../content/ui';
import type { PhotoRetouchTools as RetouchTools } from '../../hooks/usePhotoRetouch';
import { DEFAULT_RETOUCH, RETOUCH_SLIDERS, SPOT_KINDS, SPOT_SIZE } from '../../photo/photoPresets';
import { IconGlyph } from '../IconGlyph/IconGlyph';
import { PhotoSlider } from '../PhotoSlider/PhotoSlider';
import styles from './PhotoRetouchTools.module.scss';

type PhotoRetouchToolsProps = {
  tools: RetouchTools;
};

const PhotoRetouchTools = ({ tools }: PhotoRetouchToolsProps) => {
  const texts = ui.photoEditor.retouch;
  const { retouch, isSpotting, activeSpotId, personStatus } = tools;
  const spotHint = !tools.canAddSpot ? texts.spotLimit : isSpotting ? texts.spotHint : texts.spotIdle;
  const statusText = retouch.isPersonOnly ? texts.personStatus[personStatus] : '';

  const renderSliders = (group: 'perspective' | 'skin') =>
    RETOUCH_SLIDERS[group].map(({ key, min, max }) => (
      <PhotoSlider
        key={key}
        label={texts.sliders[key]}
        value={retouch[key]}
        min={min}
        max={max}
        defaultValue={DEFAULT_RETOUCH[key]}
        onChange={(value) => tools.change(key, value, false)}
        onCommit={tools.commit}
        onReset={() => tools.reset(key)}
      />
    ));

  return (
    <div className={styles.tools}>
      <section className={styles.block}>
        <h4 className={styles.title}>{texts.sections.perspective}</h4>
        <p className={styles.hint}>{texts.perspectiveHint}</p>
        {renderSliders('perspective')}
      </section>

      <section className={styles.block}>
        <h4 className={styles.title}>{texts.sections.spots}</h4>
        <div className={styles.row}>
          <button
            type="button"
            className={styles.toggle}
            aria-pressed={isSpotting}
            onClick={() => tools.setIsSpotting(!isSpotting)}
          >
            <IconGlyph node={Eraser} className={styles.icon} />
            {texts.spotToggle}
          </button>
          <span className={styles.count}>
            {texts.spotCount} {retouch.spots.length}
          </span>
        </div>
        <p className={styles.hint} data-active={isSpotting}>
          {spotHint}
        </p>
        <div className={styles.kinds} role="radiogroup" aria-label={texts.spotKindLabel}>
          {SPOT_KINDS.map((kind) => (
            <button
              key={kind}
              type="button"
              role="radio"
              className={styles.kind}
              aria-checked={tools.spotKind === kind}
              onClick={() => tools.changeKind(kind)}
            >
              {texts.spotKinds[kind]}
            </button>
          ))}
        </div>
        <PhotoSlider
          label={texts.spotSize}
          value={tools.spotSize}
          min={SPOT_SIZE.min}
          max={SPOT_SIZE.max}
          defaultValue={SPOT_SIZE.initial}
          onChange={(value) => tools.changeSize(value, false)}
          onCommit={tools.commit}
          onReset={() => tools.changeSize(SPOT_SIZE.initial, true)}
        />
        {retouch.spots.length > 0 && (
          <div className={styles.row}>
            {activeSpotId && (
              <button type="button" className={styles.action} onClick={() => tools.removeSpot(activeSpotId)}>
                <IconGlyph node={Trash2} className={styles.icon} />
                {texts.removeSpot}
              </button>
            )}
            <button type="button" className={styles.action} onClick={tools.removeAllSpots}>
              {texts.removeAll}
            </button>
          </div>
        )}
      </section>

      <section className={styles.block}>
        <h4 className={styles.title}>{texts.sections.skin}</h4>
        <p className={styles.hint}>{texts.skinHint}</p>
        {renderSliders('skin')}
        <button
          type="button"
          className={styles.toggle}
          aria-pressed={retouch.isPersonOnly}
          onClick={tools.togglePersonOnly}
        >
          {texts.personOnly}
        </button>
        {statusText && (
          <p className={styles.status} data-loading={personStatus === 'loading'} role="status">
            {statusText}
          </p>
        )}
      </section>
    </div>
  );
};

export { PhotoRetouchTools };
