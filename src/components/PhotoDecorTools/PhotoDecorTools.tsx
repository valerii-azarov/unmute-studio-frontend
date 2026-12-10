import { ui } from '../../content/ui';
import { DECOR_SLIDERS, DEFAULT_DECOR, type DecorGroup } from '../../photo/photoPresets';
import type { DecorKey, EffectColor, PhotoDecor } from '../../photo/photoTypes';
import { EffectColorPicker } from '../EffectColorPicker/EffectColorPicker';
import { PhotoSlider } from '../PhotoSlider/PhotoSlider';
import styles from './PhotoDecorTools.module.scss';

const DECOR_GROUPS: DecorGroup[] = ['shadow', 'glow', 'outline'];

const COLOR_KEYS: Partial<Record<DecorGroup, 'glowColor' | 'outlineColor'>> = {
  glow: 'glowColor',
  outline: 'outlineColor',
};

type PhotoDecorToolsProps = {
  decor: PhotoDecor;
  onChange: (key: DecorKey, value: number) => void;
  onReset: (key: DecorKey) => void;
  onColorChange: (key: 'glowColor' | 'outlineColor', color: EffectColor) => void;
  onCommit: () => void;
};

const PhotoDecorTools = ({ decor, onChange, onReset, onColorChange, onCommit }: PhotoDecorToolsProps) => {
  const texts = ui.photoEditor.effects;
  const groups = DECOR_GROUPS.map((group) => ({
    group,
    colorKey: COLOR_KEYS[group],
    sliders: DECOR_SLIDERS.filter((slider) => slider.group === group),
  }));

  return (
    <div className={styles.tools}>
      <p className={styles.hint}>{texts.decorHint}</p>
      {groups.map(({ group, colorKey, sliders }) => (
        <section key={group} className={styles.block}>
          <h3 className={styles.title}>{texts.decorGroups[group]}</h3>
          {colorKey && (
            <EffectColorPicker
              label={texts.decorGroups[group]}
              value={decor[colorKey]}
              onChange={(color) => color && onColorChange(colorKey, color)}
            />
          )}
          <div className={styles.sliders}>
            {sliders.map(({ key, max, unit }) => (
              <PhotoSlider
                key={key}
                label={texts.decorKeys[key]}
                value={decor[key]}
                min={0}
                max={max}
                defaultValue={DEFAULT_DECOR[key]}
                unit={unit}
                onChange={(value) => onChange(key, value)}
                onCommit={onCommit}
                onReset={() => onReset(key)}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};

export { PhotoDecorTools };
