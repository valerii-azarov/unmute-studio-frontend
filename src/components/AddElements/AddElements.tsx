import { useEffect, useRef } from 'react';
import { ui } from '../../content/ui';
import { designTokens } from '../../design/designTokens';
import { elementFactory, type AddableBrand, type ShapePreset } from '../../design/elementFactory';
import type { DesignDocument } from '../../design/types';
import { useDesign } from '../../hooks/useDesign';
import { usePlanAccess } from '../../hooks/usePlanAccess';
import { ElementPreview } from '../ElementPreview/ElementPreview';
import { IconLibrary } from '../IconLibrary/IconLibrary';
import { PanelSection } from '../PanelSection/PanelSection';
import { ProMark } from '../ProMark/ProMark';
import styles from './AddElements.module.scss';

const SHAPE_PRESETS: ShapePreset[] = ['rect', 'ellipse', 'triangle', 'polygon', 'star', 'arrow', 'bubble', 'badge'];
const LINE_PRESETS: ShapePreset[] = ['line', 'dashedLine', 'dottedLine', 'arrowLine', 'bentLine', 'muteLine'];
const MARK_KINDS: AddableBrand[] = ['scribbleCircle', 'scribbleUnderline', 'curlyArrow', 'corners', 'equalizer'];
const BRAND_KINDS: AddableBrand[] = ['logo', 'mic', 'soundWave'];
const BRAND_SHAPES: ShapePreset[] = ['plate', 'disc'];
const LITE_ELEMENTS = new Set([
  'polygon',
  'bubble',
  'badge',
  'dottedLine',
  'bentLine',
  'muteLine',
  'curlyArrow',
  'corners',
  'equalizer',
  'table',
]);

type CreatedElement = ReturnType<typeof elementFactory.createText>;

type AddAction = {
  key: string;
  label: string;
  create: (document: DesignDocument) => CreatedElement;
};

type ElementSection = {
  key: string;
  title: string;
  isWide?: boolean;
  actions: AddAction[];
};

const LABELS = ui.freeMode.add;
const WIDE_RATIO = 2;
const ICONS_POSITION = 2;

const toShapeAction = (preset: ShapePreset): AddAction => ({
  key: preset,
  label: LABELS[preset],
  create: (document) => elementFactory.createShape(preset, document),
});

const toBrandAction = (kind: AddableBrand): AddAction => ({
  key: kind,
  label: LABELS[kind],
  create: (document) => elementFactory.createBrand(kind, document),
});

const SECTIONS: ElementSection[] = [
  { key: 'shapes', title: LABELS.shapes, actions: SHAPE_PRESETS.map(toShapeAction) },
  { key: 'lines', title: LABELS.lines, isWide: true, actions: LINE_PRESETS.map(toShapeAction) },
  { key: 'marks', title: LABELS.marks, actions: MARK_KINDS.map(toBrandAction) },
  {
    key: 'more',
    title: LABELS.more,
    actions: [
      { key: 'qr', label: LABELS.qr, create: elementFactory.createQr },
      { key: 'table', label: LABELS.table, create: elementFactory.createTable },
    ],
  },
  {
    key: 'brand',
    title: LABELS.brand,
    actions: [...BRAND_KINDS.map(toBrandAction), ...BRAND_SHAPES.map(toShapeAction)],
  },
];

const PREVIEW_DOCUMENT: DesignDocument = {
  template: 'cover',
  format: 'post',
  theme: 'dark',
  background: 'bg',
  elements: [],
};

const PREVIEWS = new Map(
  SECTIONS.flatMap(({ actions }) => actions.map(({ key, create }) => [key, create(PREVIEW_DOCUMENT).element])),
);

const formatNumber = (index: number) => String(index + 1).padStart(2, '0');

type AddElementsProps = {
  isRevealingIcons: boolean;
  onIconsRevealed: () => void;
};

const AddElements = ({ isRevealingIcons, onIconsRevealed }: AddElementsProps) => {
  const iconsRef = useRef<HTMLDivElement>(null);
  const { document, addElement } = useDesign();
  const access = usePlanAccess();
  const palette = designTokens.getPalette(document);
  const lockedPlan = access.can('elementPacks') ? null : access.getRequiredPlan('elementPacks');

  const handleAdd = (action: AddAction, isLocked: boolean) => {
    if (isLocked) return access.requestUpgrade('elementPacks');

    const { element, index } = action.create(document);
    addElement(element, { index });
  };

  useEffect(() => {
    if (!isRevealingIcons) return;

    iconsRef.current?.scrollIntoView({ block: 'start' });
    onIconsRevealed();
  }, [isRevealingIcons, onIconsRevealed]);

  const artStyle = { background: palette.bg };

  const renderTile = (action: AddAction, ratio: number) => {
    const preview = PREVIEWS.get(action.key);
    const plan = LITE_ELEMENTS.has(action.key) ? lockedPlan : null;
    const isLocked = plan !== null;
    return (
      <button
        key={action.key}
        type="button"
        className={styles.tile}
        data-locked={isLocked}
        aria-label={action.label}
        onClick={() => handleAdd(action, isLocked)}
      >
        <span className={styles.art} style={artStyle}>
          {preview && <ElementPreview element={preview} palette={palette} ratio={ratio} className={styles.drawing} />}
          {plan && <ProMark plan={plan} className={styles.pro} />}
        </span>
        <span className={styles.caption}>{action.label}</span>
      </button>
    );
  };

  const renderSection = ({ key, title, isWide, actions }: ElementSection, index: number) => (
    <PanelSection key={key} number={formatNumber(index)} title={title}>
      <div className={styles.grid} data-wide={Boolean(isWide)}>
        {actions.map((action) => renderTile(action, isWide ? WIDE_RATIO : 1))}
      </div>
    </PanelSection>
  );

  return (
    <div className={styles.panel}>
      {SECTIONS.slice(0, ICONS_POSITION).map(renderSection)}
      <div ref={iconsRef} className={styles.icons}>
        <PanelSection number={formatNumber(ICONS_POSITION)} title={ui.freeMode.icons.title}>
          <IconLibrary />
        </PanelSection>
      </div>
      {SECTIONS.slice(ICONS_POSITION).map((section, index) => renderSection(section, ICONS_POSITION + index + 1))}
    </div>
  );
};

export { AddElements };
