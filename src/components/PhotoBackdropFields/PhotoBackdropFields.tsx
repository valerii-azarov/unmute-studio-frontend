import { ui } from '../../content/ui';
import { designTokens } from '../../design/designTokens';
import type { BackdropBlur, ColorToken, ElementPatch, ImageElement, PhotoBackdrop } from '../../design/types';
import { useDesign } from '../../hooks/useDesign';
import { usePlanAccess } from '../../hooks/usePlanAccess';
import { ColorTokenField } from '../ColorTokenField/ColorTokenField';
import { ProMark } from '../ProMark/ProMark';
import { Segmented } from '../Segmented/Segmented';
import styles from './PhotoBackdropFields.module.scss';

type BackdropMode = 'none' | PhotoBackdrop['kind'];

const TEXTS = ui.ai.backdrop;
const MODE_OPTIONS: { value: BackdropMode; label: string }[] = [
  { value: 'none', label: TEXTS.modes.none },
  { value: 'blur', label: TEXTS.modes.blur },
  { value: 'color', label: TEXTS.modes.color },
];
const BLUR_OPTIONS: { value: BackdropBlur; label: string }[] = [
  { value: 'soft', label: TEXTS.blurs.soft },
  { value: 'medium', label: TEXTS.blurs.medium },
  { value: 'strong', label: TEXTS.blurs.strong },
];
const COLOR_TOKENS: ColorToken[] = ['bg', 'fg', 'fg-2', 'line', 'lime'];
const DEFAULT_BACKDROPS: Record<PhotoBackdrop['kind'], PhotoBackdrop> = {
  blur: { kind: 'blur', blur: 'medium' },
  color: { kind: 'color', color: 'lime' },
};

type PhotoBackdropFieldsProps = {
  element: ImageElement;
  onChange: (patch: ElementPatch) => void;
};

const PhotoBackdropFields = ({ element, onChange }: PhotoBackdropFieldsProps) => {
  const { document } = useDesign();
  const access = usePlanAccess();
  const canStyle = access.can('backgroundStyles');
  const palette = designTokens.PALETTES[document.theme];
  const { backdrop } = element;
  const mode: BackdropMode = backdrop?.kind ?? 'none';

  const handleModeChange = (nextMode: BackdropMode) => {
    if (nextMode === 'none') return onChange({ backdrop: undefined });
    if (!canStyle) return access.requestUpgrade('backgroundStyles');

    onChange({ backdrop: DEFAULT_BACKDROPS[nextMode] });
  };

  return (
    <div className={styles.fields}>
      {!canStyle && <ProMark plan={access.getRequiredPlan('backgroundStyles')} className={styles.mark} />}
      <Segmented label={TEXTS.label} value={mode} options={MODE_OPTIONS} onChange={handleModeChange} />
      {backdrop?.kind === 'blur' && (
        <Segmented
          label={TEXTS.blurLabel}
          value={backdrop.blur}
          options={BLUR_OPTIONS}
          onChange={(blur) => onChange({ backdrop: { kind: 'blur', blur } })}
        />
      )}
      {backdrop?.kind === 'color' && (
        <ColorTokenField
          label={TEXTS.colorLabel}
          value={backdrop.color}
          palette={palette}
          tokens={COLOR_TOKENS}
          onChange={(color) => onChange({ backdrop: { kind: 'color', color: color ?? 'bg' } })}
        />
      )}
    </div>
  );
};

export { PhotoBackdropFields };
