import { ui } from '../../content/ui';
import { elementFactory, type AddableBrand, type ShapePreset } from '../../design/elementFactory';
import { useDesign } from '../../hooks/useDesign';
import styles from './AddElements.module.scss';

const SHAPE_PRESETS: ShapePreset[] = ['rect', 'ellipse', 'triangle', 'polygon', 'star', 'arrow', 'bubble', 'badge'];
const LINE_PRESETS: ShapePreset[] = ['line', 'dashedLine', 'dottedLine', 'arrowLine', 'bentLine', 'muteLine'];
const BRAND_KINDS: AddableBrand[] = ['logo', 'mic', 'soundWave', 'equalizer', 'corners'];
const BRAND_SHAPES: ShapePreset[] = ['plate', 'disc'];
const MARK_KINDS: AddableBrand[] = ['scribbleCircle', 'scribbleUnderline', 'curlyArrow'];

type CreatedElement = ReturnType<typeof elementFactory.createText>;

type AddAction = {
  key: string;
  label: string;
  className: string;
  create: () => CreatedElement;
};

const AddElements = () => {
  const { document, addElement } = useDesign();
  const labels = ui.freeMode.add;

  const toShapeAction = (preset: ShapePreset): AddAction => ({
    key: preset,
    label: labels[preset],
    className: styles.button,
    create: () => elementFactory.createShape(preset, document),
  });

  const toBrandAction = (kind: AddableBrand): AddAction => ({
    key: kind,
    label: labels[kind],
    className: styles.button,
    create: () => elementFactory.createBrand(kind, document),
  });

  const sections = [
    { key: 'shapes', label: labels.shapes, actions: SHAPE_PRESETS.map(toShapeAction) },
    { key: 'lines', label: labels.lines, actions: LINE_PRESETS.map(toShapeAction) },
    {
      key: 'brand',
      label: labels.brand,
      actions: [...BRAND_KINDS.map(toBrandAction), ...BRAND_SHAPES.map(toShapeAction)],
    },
    { key: 'marks', label: labels.marks, actions: MARK_KINDS.map(toBrandAction) },
    {
      key: 'more',
      label: labels.more,
      actions: [
        { key: 'qr', label: labels.qr, className: styles.button, create: () => elementFactory.createQr(document) },
        {
          key: 'table',
          label: labels.table,
          className: styles.button,
          create: () => elementFactory.createTable(document),
        },
      ],
    },
  ];

  const add = ({ element, index }: CreatedElement) => addElement(element, { index });

  const renderButtons = (actions: AddAction[]) => {
    return actions.map(({ key, label, className, create }) => (
      <button key={key} type="button" className={className} onClick={() => add(create())}>
        {label}
      </button>
    ));
  };

  return (
    <div className={styles.group}>
      {sections.map(({ key, label, actions }) => (
        <div key={key} className={styles.block}>
          <span className={styles.label}>{label}</span>
          <div className={styles.grid}>{renderButtons(actions)}</div>
        </div>
      ))}
    </div>
  );
};

export { AddElements };
