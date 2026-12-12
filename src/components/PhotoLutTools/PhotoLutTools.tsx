import { useId, type ChangeEvent } from 'react';
import { Trash2, Upload } from 'lucide';
import { ui } from '../../content/ui';
import type { PhotoGrading } from '../../hooks/usePhotoGrading';
import { IconGlyph } from '../IconGlyph/IconGlyph';
import { PhotoSlider } from '../PhotoSlider/PhotoSlider';
import styles from './PhotoLutTools.module.scss';

const PERCENT_MAX = 100;
const CUBE_ACCEPT = '.cube';

type PhotoLutToolsProps = {
  tools: PhotoGrading;
};

const PhotoLutTools = ({ tools }: PhotoLutToolsProps) => {
  const inputId = useId();
  const texts = ui.photoEditor.grading;
  const { lut, luts, lutError } = tools;
  const selectedId = lut?.id ?? null;
  const options = [{ id: null, name: texts.lutNone }, ...luts];

  const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) void tools.importLut(file);
  };

  return (
    <section className={styles.block}>
      <h4 className={styles.title}>{texts.lutTitle}</h4>
      <p className={styles.hint}>{texts.lutHint}</p>
      <div className={styles.chips} role="radiogroup" aria-label={texts.lutsLabel}>
        {options.map((option) => (
          <button
            key={option.id ?? 'none'}
            type="button"
            role="radio"
            className={styles.chip}
            aria-checked={option.id === selectedId}
            onClick={() => tools.selectLut(option.id)}
          >
            {option.name}
          </button>
        ))}
      </div>
      <div className={styles.actions}>
        <label htmlFor={inputId} className={styles.upload} data-disabled={!tools.canImportLut}>
          <IconGlyph node={Upload} className={styles.icon} />
          {texts.lutImport}
          <input
            id={inputId}
            className={styles.input}
            type="file"
            accept={CUBE_ACCEPT}
            disabled={!tools.canImportLut}
            onChange={handleFile}
          />
        </label>
        {lut && (
          <button
            type="button"
            className={styles.remove}
            onClick={() => tools.removeLut(lut.id)}
            aria-label={texts.removeLut}
            title={texts.removeLut}
          >
            <IconGlyph node={Trash2} className={styles.icon} />
          </button>
        )}
      </div>
      {lutError && (
        <p className={styles.error} role="alert">
          {texts.lutErrors[lutError]}
        </p>
      )}
      {lut && (
        <PhotoSlider
          label={texts.lutStrength}
          value={lut.strength}
          min={0}
          max={PERCENT_MAX}
          defaultValue={tools.defaultLutStrength}
          unit="%"
          onChange={(value) => tools.changeLutStrength(value, false)}
          onCommit={tools.commit}
          onReset={() => tools.changeLutStrength(tools.defaultLutStrength, true)}
        />
      )}
    </section>
  );
};

export { PhotoLutTools };
