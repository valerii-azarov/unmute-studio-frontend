import { useRef, useState } from 'react';
import type { ImageElement } from '../design/types';
import { photoEditUtils } from '../photo/photoEditUtils';
import { photoGeometryUtils } from '../photo/photoGeometryUtils';
import { DEFAULT_FILTER_STRENGTH } from '../photo/photoFilters';
import { DEFAULT_EDITS, DEFAULT_HSL, IDENTITY_CURVE } from '../photo/photoPresets';
import type {
  AdjustmentKey,
  AspectId,
  CropRect,
  CurveChannel,
  CurvePoint,
  FilterId,
  HslColor,
  HslKey,
  LevelKey,
  PhotoEdits,
  PhotoStyle,
  PhotoTab,
  ToningRange,
} from '../photo/photoTypes';
import { useEscapeKey } from './useEscapeKey';
import { useHistoryShortcuts } from './useHistoryShortcuts';
import { useImageElement } from './useImageElement';
import { usePhotoEditHistory } from './usePhotoEditHistory';

type PhotoEditorOptions = {
  element: ImageElement;
  onDone: (edits: PhotoEdits | undefined) => void;
  onCancel: () => void;
};

const TONING_START_SATURATION = 30;

const usePhotoEditor = ({ element, onDone, onCancel }: PhotoEditorOptions) => {
  const image = useImageElement(element.src);
  const history = usePhotoEditHistory(photoEditUtils.normalize(element.edits));
  const [tab, setTab] = useState<PhotoTab>('light');
  const [isComparing, setIsComparing] = useState(false);
  const straightenBaseRef = useRef<CropRect | null>(null);
  const { edits, preview, commit, apply } = history;
  const source = image ? { width: image.naturalWidth, height: image.naturalHeight } : { width: 1, height: 1 };
  const view = photoGeometryUtils.getViewSize(source, edits.quarterTurns);
  const cropRatio = edits.aspect === 'free' ? null : photoGeometryUtils.getAspectRatio(edits.aspect, view);

  useHistoryShortcuts({ isEnabled: true, onUndo: history.undo, onRedo: history.redo });
  useEscapeKey(onCancel);

  const changeAdjustment = (key: AdjustmentKey, value: number) => {
    preview({ ...edits, adjustments: { ...edits.adjustments, [key]: value } });
  };

  const resetAdjustment = (key: AdjustmentKey) => {
    apply({ ...edits, adjustments: { ...edits.adjustments, [key]: 0 } });
  };

  const changeStraighten = (straighten: number) => {
    const base = straightenBaseRef.current ?? edits.crop;
    straightenBaseRef.current = base;
    preview({ ...edits, straighten, crop: photoGeometryUtils.fitCrop(base, view, straighten) });
  };

  const commitStraighten = () => {
    straightenBaseRef.current = null;
    commit();
  };

  const changeAspect = (aspect: AspectId) => {
    const ratio = photoGeometryUtils.getAspectRatio(aspect, view);
    apply({ ...edits, aspect, crop: photoGeometryUtils.createCropForRatio(ratio, view, edits.straighten) });
  };

  const changeCrop = (crop: CropRect) => preview({ ...edits, crop });

  const changeCurve = (channel: CurveChannel, points: CurvePoint[]) => {
    preview({ ...edits, curves: { ...edits.curves, [channel]: points } });
  };

  const resetCurve = (channel: CurveChannel) =>
    apply({ ...edits, curves: { ...edits.curves, [channel]: IDENTITY_CURVE } });

  const changeLevel = (key: LevelKey, value: number) =>
    preview({ ...edits, levels: { ...edits.levels, [key]: value } });

  const resetLevel = (key: LevelKey) => apply({ ...edits, levels: { ...edits.levels, [key]: 0 } });

  const changeHsl = (color: HslColor, key: HslKey, value: number) => {
    preview({ ...edits, hsl: { ...edits.hsl, [color]: { ...edits.hsl[color], [key]: value } } });
  };

  const resetHsl = (color: HslColor, key?: HslKey) => {
    const next = key ? { ...edits.hsl[color], [key]: 0 } : DEFAULT_HSL[color];
    apply({ ...edits, hsl: { ...edits.hsl, [color]: next } });
  };

  const changeToningHue = (range: ToningRange, hue: number) => {
    const saturation = edits.toning[range].saturation || TONING_START_SATURATION;
    apply({ ...edits, toning: { ...edits.toning, [range]: { hue, saturation } } });
  };

  const changeToningSaturation = (range: ToningRange, saturation: number) => {
    preview({ ...edits, toning: { ...edits.toning, [range]: { ...edits.toning[range], saturation } } });
  };

  const changeToningBalance = (balance: number) => preview({ ...edits, toning: { ...edits.toning, balance } });

  const selectFilter = (id: FilterId | null) => {
    if (id !== (edits.filter?.id ?? null))
      apply({ ...edits, filter: id ? { id, strength: DEFAULT_FILTER_STRENGTH } : null });
  };

  const changeFilterStrength = (strength: number) => {
    if (edits.filter) preview({ ...edits, filter: { ...edits.filter, strength } });
  };

  const resetFilterStrength = () => {
    if (edits.filter) apply({ ...edits, filter: { ...edits.filter, strength: DEFAULT_FILTER_STRENGTH } });
  };

  const applyStyle = (style: PhotoStyle) => apply(photoEditUtils.withStyle(edits, style));

  const turn = () => apply(photoGeometryUtils.turnEdits(edits));

  const flip = (axis: 'x' | 'y') => apply(photoGeometryUtils.flipEdits(edits, axis));

  const resetCrop = () => apply(photoEditUtils.withStyle(DEFAULT_EDITS, photoEditUtils.getStyle(edits)));

  const applyAuto = () => {
    if (image) apply({ ...edits, adjustments: photoEditUtils.getAutoAdjustments(image, edits.adjustments) });
  };

  const resetAll = () => apply(DEFAULT_EDITS);

  const done = () => onDone(photoEditUtils.isDefault(edits) ? undefined : edits);

  return {
    image,
    edits,
    tab,
    view,
    cropRatio,
    isComparing,
    canUndo: history.canUndo,
    canRedo: history.canRedo,
    setTab,
    setIsComparing,
    undo: history.undo,
    redo: history.redo,
    commit,
    changeAdjustment,
    resetAdjustment,
    changeStraighten,
    commitStraighten,
    changeAspect,
    changeCrop,
    changeCurve,
    resetCurve,
    changeLevel,
    resetLevel,
    changeHsl,
    resetHsl,
    changeToningHue,
    changeToningSaturation,
    changeToningBalance,
    selectFilter,
    changeFilterStrength,
    resetFilterStrength,
    applyStyle,
    turn,
    flip,
    resetCrop,
    applyAuto,
    resetAll,
    done,
  };
};

export { usePhotoEditor };
