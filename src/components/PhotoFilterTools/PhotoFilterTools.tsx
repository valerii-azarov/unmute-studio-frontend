import { ui } from '../../content/ui';
import { photoEditUtils } from '../../photo/photoEditUtils';
import { DEFAULT_FILTER_STRENGTH, FILTER_GROUPS, FILTERS } from '../../photo/photoFilters';
import { DEFAULT_EDITS } from '../../photo/photoPresets';
import type { FilterGroup, FilterId, PhotoFilter, PhotoStyle } from '../../photo/photoTypes';
import { PhotoSlider } from '../PhotoSlider/PhotoSlider';
import { PhotoThumb } from '../PhotoThumb/PhotoThumb';
import styles from './PhotoFilterTools.module.scss';

type FilterOption = {
  id: FilterId | null;
  group: FilterGroup;
  style: PhotoStyle;
};

const STRENGTH_MIN = 0;
const STRENGTH_MAX = 100;
const NONE_STYLE = photoEditUtils.getStyle(DEFAULT_EDITS);

const FILTER_OPTIONS: FilterOption[] = [
  { id: null, group: 'brand', style: NONE_STYLE },
  ...FILTERS.map(({ id, group }) => ({
    id,
    group,
    style: { ...NONE_STYLE, filter: { id, strength: DEFAULT_FILTER_STRENGTH } },
  })),
];

type PhotoFilterToolsProps = {
  image: HTMLImageElement;
  filter: PhotoFilter | null;
  onSelect: (id: FilterId | null) => void;
  onStrengthChange: (strength: number) => void;
  onStrengthReset: () => void;
  onCommit: () => void;
};

const PhotoFilterTools = ({
  image,
  filter,
  onSelect,
  onStrengthChange,
  onStrengthReset,
  onCommit,
}: PhotoFilterToolsProps) => {
  const texts = ui.photoEditor;
  const selectedId = filter?.id ?? null;
  const groups = FILTER_GROUPS.map((group) => ({
    group,
    options: FILTER_OPTIONS.filter((option) => option.group === group),
  }));

  return (
    <div className={styles.tools}>
      {groups.map(({ group, options }) => (
        <section key={group} className={styles.group}>
          <h3 className={styles.title}>{texts.filterGroups[group]}</h3>
          <div className={styles.grid} role="radiogroup" aria-label={texts.filterGroups[group]}>
            {options.map(({ id, style }) => (
              <button
                key={id ?? 'none'}
                type="button"
                role="radio"
                className={styles.option}
                aria-checked={selectedId === id}
                onClick={() => onSelect(id)}
              >
                <span className={styles.preview}>
                  <PhotoThumb image={image} style={style} />
                </span>
                <span className={styles.name}>{id ? texts.filters[id] : texts.filterNone}</span>
              </button>
            ))}
          </div>
        </section>
      ))}

      {filter && (
        <PhotoSlider
          label={texts.filterStrength}
          value={filter.strength}
          min={STRENGTH_MIN}
          max={STRENGTH_MAX}
          unit="%"
          onChange={onStrengthChange}
          onCommit={onCommit}
          onReset={onStrengthReset}
        />
      )}
    </div>
  );
};

export { PhotoFilterTools };
