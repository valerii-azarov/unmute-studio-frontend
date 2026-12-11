import { ui } from '../../content/ui';
import { designTokens } from '../../design/designTokens';
import type { BackgroundGradient, ColorToken, GradientKind } from '../../design/types';
import { useDesign } from '../../hooks/useDesign';
import { usePlanAccess } from '../../hooks/usePlanAccess';
import { gradientUtils } from '../../utils/gradientUtils';
import { ColorTokenField } from '../ColorTokenField/ColorTokenField';
import { ProMark } from '../ProMark/ProMark';
import { RangeField } from '../RangeField/RangeField';
import styles from './GradientFields.module.scss';

const TEXTS = ui.freeMode.backgroundPanel.gradient;
const ANGLE_RANGE = { min: 0, max: 360, step: 15 };
const GRADIENT_COALESCE = 'background-gradient';
const KINDS: GradientKind[] = ['linear', 'radial'];

const PRESETS: BackgroundGradient[] = [
  { kind: 'linear', to: 'lime', angle: 180 },
  { kind: 'linear', to: 'fg-3', angle: 135 },
  { kind: 'linear', to: 'fg', angle: 0 },
  { kind: 'radial', to: 'lime', angle: 180 },
  { kind: 'radial', to: 'fg-3', angle: 180 },
  { kind: 'radial', to: 'fg', angle: 180 },
];

const isSame = (first: BackgroundGradient | null, second: BackgroundGradient | null) => {
  if (!first || !second) return first === second;
  return (
    first.kind === second.kind && first.to === second.to && (first.kind === 'radial' || first.angle === second.angle)
  );
};

const GradientFields = () => {
  const { document, setBackgroundGradient, endCoalesce } = useDesign();
  const access = usePlanAccess();
  const palette = designTokens.getPalette(document);
  const gradient = document.backgroundGradient ?? null;
  const radialPlan = access.can('backgroundGradients') ? null : access.getRequiredPlan('backgroundGradients');
  const colors = { from: palette[document.background] };

  const getLockedPlan = (kind: GradientKind) => (kind === 'radial' ? radialPlan : null);

  const choose = (next: BackgroundGradient | null) => {
    if (next && getLockedPlan(next.kind) && next.kind !== gradient?.kind) {
      return access.requestUpgrade('backgroundGradients');
    }
    setBackgroundGradient(next);
  };

  const change = (patch: Partial<BackgroundGradient>) => {
    if (gradient) setBackgroundGradient({ ...gradient, ...patch }, { coalesceKey: GRADIENT_COALESCE });
  };

  const handleColor = (to: ColorToken | null) => {
    if (to && gradient) setBackgroundGradient({ ...gradient, to });
  };

  const cards = [
    { key: 'none', label: TEXTS.none, preset: null, previewStyle: { background: colors.from }, lockedPlan: null },
    ...PRESETS.map((preset, index) => ({
      key: `${preset.kind}-${index}`,
      label: TEXTS.kinds[preset.kind],
      preset,
      previewStyle: { background: gradientUtils.toCss(preset, { ...colors, to: palette[preset.to] }) },
      lockedPlan: getLockedPlan(preset.kind),
    })),
  ];

  const kinds = KINDS.map((kind) => ({
    kind,
    label: TEXTS.kinds[kind],
    isActive: gradient?.kind === kind,
    lockedPlan: gradient?.kind === kind ? null : getLockedPlan(kind),
  }));

  return (
    <>
      <div className={styles.cards} role="radiogroup" aria-label={TEXTS.title}>
        {cards.map((card) => (
          <button
            key={card.key}
            type="button"
            role="radio"
            className={styles.card}
            aria-checked={isSame(card.preset, gradient)}
            aria-label={card.label}
            title={card.label}
            data-locked={card.lockedPlan !== null}
            onClick={() => choose(card.preset)}
          >
            <span className={styles.preview} style={card.previewStyle} />
            {card.lockedPlan && <ProMark plan={card.lockedPlan} className={styles.pro} />}
          </button>
        ))}
      </div>
      {gradient && (
        <div className={styles.controls}>
          <ColorTokenField label={TEXTS.color} value={gradient.to} palette={palette} onChange={handleColor} />
          <div className={styles.field}>
            <span className={styles.label}>{TEXTS.kind}</span>
            <div className={styles.kinds} role="radiogroup" aria-label={TEXTS.kind}>
              {kinds.map(({ kind, label, isActive, lockedPlan }) => (
                <button
                  key={kind}
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  className={isActive ? styles.kindActive : styles.kind}
                  onClick={() => choose({ ...gradient, kind })}
                >
                  {label}
                  {lockedPlan && <ProMark plan={lockedPlan} />}
                </button>
              ))}
            </div>
          </div>
          {gradient.kind === 'linear' && (
            <RangeField
              label={TEXTS.angle}
              value={gradient.angle}
              {...ANGLE_RANGE}
              unit="°"
              onChange={(angle) => change({ angle })}
              onCommit={endCoalesce}
            />
          )}
        </div>
      )}
    </>
  );
};

export { GradientFields };
