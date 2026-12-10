import { ui } from '../../content/ui';
import { DUOTONES, MAX_REGIONS } from '../../photo/photoPresets';
import type {
  DuotoneId,
  EffectColor,
  PhotoEffects,
  PhotoRegion,
  RegionKind,
  RegionShape,
} from '../../photo/photoTypes';
import { EffectColorPicker } from '../EffectColorPicker/EffectColorPicker';
import { PhotoSlider } from '../PhotoSlider/PhotoSlider';
import { Segmented } from '../Segmented/Segmented';
import styles from './PhotoEffectTools.module.scss';

const PERCENT_MAX = 100;
const REGION_KINDS: RegionKind[] = ['pixelate', 'blur'];

type PhotoEffectToolsProps = {
  effects: PhotoEffects;
  regions: PhotoRegion[];
  activeRegionId: string | null;
  onDuotoneSelect: (id: DuotoneId | null) => void;
  onOverlaySelect: (color: EffectColor | null) => void;
  onEffectChange: (key: 'duotoneStrength' | 'overlayOpacity', value: number) => void;
  onRegionAdd: (kind: RegionKind) => void;
  onRegionSelect: (id: string) => void;
  onRegionChange: (id: string, patch: Partial<PhotoRegion>, isFinal: boolean) => void;
  onRegionRemove: (id: string) => void;
  onCommit: () => void;
};

const PhotoEffectTools = (props: PhotoEffectToolsProps) => {
  const { effects, regions, activeRegionId, onCommit } = props;
  const texts = ui.photoEditor.effects;
  const activeRegion = regions.find((region) => region.id === activeRegionId) ?? null;
  const canAddRegion = regions.length < MAX_REGIONS;
  const shapeOptions = (['rect', 'ellipse'] as RegionShape[]).map((value) => ({
    value,
    label: texts.regionShapes[value],
  }));
  const duotoneOptions = [
    { id: null, label: texts.duotoneNone, shadow: null, highlight: null },
    ...DUOTONES.map(({ id, shadow, highlight }) => ({ id, label: texts.duotones[id], shadow, highlight })),
  ];

  return (
    <div className={styles.tools}>
      <section className={styles.block}>
        <h3 className={styles.title}>{texts.duotone}</h3>
        <div className={styles.duotones} role="radiogroup" aria-label={texts.duotone}>
          {duotoneOptions.map((option) => (
            <button
              key={option.id ?? 'none'}
              type="button"
              role="radio"
              className={styles.duotone}
              aria-checked={effects.duotone === option.id}
              aria-label={option.label}
              title={option.label}
              onClick={() => props.onDuotoneSelect(option.id)}
            >
              {option.shadow && option.highlight ? (
                <>
                  <span className={styles.half} style={{ background: option.shadow }} aria-hidden="true" />
                  <span className={styles.half} style={{ background: option.highlight }} aria-hidden="true" />
                </>
              ) : (
                <span className={styles.empty} aria-hidden="true" />
              )}
            </button>
          ))}
        </div>
        {effects.duotone && (
          <PhotoSlider
            label={texts.duotoneStrength}
            value={effects.duotoneStrength}
            min={0}
            max={PERCENT_MAX}
            defaultValue={PERCENT_MAX}
            unit="%"
            onChange={(value) => props.onEffectChange('duotoneStrength', value)}
            onCommit={onCommit}
            onReset={() => props.onEffectChange('duotoneStrength', PERCENT_MAX)}
          />
        )}
      </section>

      <section className={styles.block}>
        <h3 className={styles.title}>{texts.overlay}</h3>
        <EffectColorPicker
          label={texts.overlay}
          value={effects.overlayColor}
          isOptional
          onChange={props.onOverlaySelect}
        />
        {effects.overlayColor && (
          <PhotoSlider
            label={texts.overlayOpacity}
            value={effects.overlayOpacity}
            min={0}
            max={PERCENT_MAX}
            unit="%"
            onChange={(value) => props.onEffectChange('overlayOpacity', value)}
            onCommit={onCommit}
            onReset={() => props.onOverlaySelect(null)}
          />
        )}
      </section>

      <section className={styles.block}>
        <h3 className={styles.title}>{texts.regions}</h3>
        <p className={styles.hint}>{texts.regionHint}</p>
        <div className={styles.row}>
          {REGION_KINDS.map((kind) => (
            <button
              key={kind}
              type="button"
              className={styles.add}
              disabled={!canAddRegion}
              onClick={() => props.onRegionAdd(kind)}
            >
              + {texts.regionKinds[kind]}
            </button>
          ))}
        </div>
        {regions.length > 0 && (
          <div className={styles.chips} role="radiogroup" aria-label={texts.regions}>
            {regions.map((region, index) => (
              <button
                key={region.id}
                type="button"
                role="radio"
                className={styles.chip}
                aria-checked={region.id === activeRegionId}
                onClick={() => props.onRegionSelect(region.id)}
              >
                {`${texts.regionKinds[region.kind]} ${index + 1}`}
              </button>
            ))}
          </div>
        )}
        {activeRegion && (
          <div className={styles.region}>
            <Segmented
              label={texts.regionShape}
              value={activeRegion.shape}
              options={shapeOptions}
              onChange={(shape) => props.onRegionChange(activeRegion.id, { shape }, true)}
            />
            <PhotoSlider
              label={texts.regionStrength}
              value={activeRegion.strength}
              min={0}
              max={PERCENT_MAX}
              unit="%"
              onChange={(strength) => props.onRegionChange(activeRegion.id, { strength }, false)}
              onCommit={onCommit}
              onReset={() => props.onRegionChange(activeRegion.id, { strength: 0 }, true)}
            />
            <button type="button" className={styles.remove} onClick={() => props.onRegionRemove(activeRegion.id)}>
              {texts.removeRegion}
            </button>
          </div>
        )}
      </section>
    </div>
  );
};

export { PhotoEffectTools };
