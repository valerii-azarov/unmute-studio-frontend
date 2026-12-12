import { useRef, useState } from 'react';
import type { ImageElement } from '../design/types';
import { photoEditUtils } from '../photo/photoEditUtils';
import { photoGeometryUtils } from '../photo/photoGeometryUtils';
import { elementFactory } from '../design/elementFactory';
import { DEFAULT_FILTER_STRENGTH } from '../photo/photoFilters';
import { DEFAULT_DECOR, DEFAULT_EDITS, DEFAULT_HSL, IDENTITY_CURVE } from '../photo/photoPresets';
import { photoRegionUtils } from '../photo/photoRegionUtils';
import { designTokens } from '../design/designTokens';
import { useBackdropSrc } from './useBackdropSrc';
import { useDesign } from './useDesign';
import { usePlanAccess } from './usePlanAccess';
import type {
  AdjustmentKey,
  AspectId,
  CropRect,
  CurveChannel,
  CurvePoint,
  DecorKey,
  DuotoneId,
  EffectColor,
  FilterId,
  HslColor,
  HslKey,
  LevelKey,
  PhotoEdits,
  PhotoEffects,
  PhotoRegion,
  PhotoStyle,
  PhotoTab,
  RegionKind,
  ToningRange,
} from '../photo/photoTypes';
import { useEscapeKey } from './useEscapeKey';
import { useHistoryShortcuts } from './useHistoryShortcuts';
import { usePhotoEditorShortcuts } from './usePhotoEditorShortcuts';
import { useImageElement } from './useImageElement';
import { usePhotoEditHistory } from './usePhotoEditHistory';
import { usePhotoFx } from './usePhotoFx';
import { usePhotoGrading } from './usePhotoGrading';
import { usePhotoRetouch } from './usePhotoRetouch';
import { usePhotoMasks } from './usePhotoMasks';

type PhotoEditorOptions = {
  element: ImageElement;
  onDone: (edits: PhotoEdits | undefined) => void;
  onCancel: () => void;
};

const TONING_START_SATURATION = 30;

const DECOR_START: Record<'glowColor' | 'outlineColor', { key: DecorKey; value: number }> = {
  glowColor: { key: 'glowSize', value: 24 },
  outlineColor: { key: 'outlineWidth', value: 8 },
};

const usePhotoEditor = ({ element, onDone, onCancel }: PhotoEditorOptions) => {
  const { document } = useDesign();
  const photoSrc = useBackdropSrc(element, designTokens.getPalette(document));
  const image = useImageElement(photoSrc);
  const history = usePhotoEditHistory(photoEditUtils.normalize(element.edits));
  const [tab, setTab] = useState<PhotoTab>('light');
  const access = usePlanAccess();
  const [isComparing, setIsComparing] = useState(false);
  const [isSplitView, setIsSplitView] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [activeRegionId, setActiveRegionId] = useState<string | null>(null);
  const straightenBaseRef = useRef<CropRect | null>(null);
  const { edits, preview, commit, apply } = history;
  const grading = usePhotoGrading({ edits, preview, apply, commit });
  const fx = usePhotoFx({ edits, preview, apply, commit });
  const masks = usePhotoMasks({ edits, preview, previewWith: history.previewWith, apply, commit });
  const source = image ? { width: image.naturalWidth, height: image.naturalHeight } : { width: 1, height: 1 };
  const view = photoGeometryUtils.getViewSize(source, edits.quarterTurns);
  const retouch = usePhotoRetouch({ edits, image, view, preview, apply, commit });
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

  const selectDuotone = (duotone: DuotoneId | null) => {
    apply({ ...edits, effects: { ...edits.effects, duotone, duotoneStrength: DEFAULT_EDITS.effects.duotoneStrength } });
  };

  const selectOverlay = (overlayColor: EffectColor | null) => {
    apply({ ...edits, effects: { ...edits.effects, overlayColor } });
  };

  const changeEffect = (key: keyof Pick<PhotoEffects, 'duotoneStrength' | 'overlayOpacity'>, value: number) => {
    preview({ ...edits, effects: { ...edits.effects, [key]: value } });
  };

  const changeDecor = (key: DecorKey, value: number) => preview({ ...edits, decor: { ...edits.decor, [key]: value } });

  const resetDecor = (key: DecorKey) => apply({ ...edits, decor: { ...edits.decor, [key]: DEFAULT_DECOR[key] } });

  const changeDecorColor = (key: 'glowColor' | 'outlineColor', color: EffectColor) => {
    const start = DECOR_START[key];
    const size = edits.decor[start.key] || start.value;
    apply({ ...edits, decor: { ...edits.decor, [key]: color, [start.key]: size } });
  };

  const addRegion = (kind: RegionKind) => {
    const region = photoRegionUtils.createRegion(elementFactory.createId(), kind, edits.crop);
    apply({ ...edits, regions: [...edits.regions, region] });
    setActiveRegionId(region.id);
  };

  const changeRegion = (id: string, patch: Partial<PhotoRegion>, isFinal: boolean) => {
    const next = {
      ...edits,
      regions: edits.regions.map((region) => (region.id === id ? { ...region, ...patch } : region)),
    };
    if (isFinal) apply(next);
    else preview(next);
  };

  const previewRegion = (region: PhotoRegion) => changeRegion(region.id, region, false);

  const removeRegion = (id: string) => {
    apply({ ...edits, regions: edits.regions.filter((region) => region.id !== id) });
    setActiveRegionId(null);
  };

  const applyStyle = (style: PhotoStyle) => apply(photoEditUtils.withStyle(edits, style));

  const turn = () => apply(photoGeometryUtils.turnEdits(edits));

  const flip = (axis: 'x' | 'y') => apply(photoGeometryUtils.flipEdits(edits, axis));

  const resetCrop = () => {
    const isTurned = edits.quarterTurns !== 0 || edits.flipX || edits.flipY;
    const regions = isTurned ? [] : edits.regions;
    apply({ ...photoEditUtils.withStyle(DEFAULT_EDITS, photoEditUtils.getStyle(edits)), decor: edits.decor, regions });
  };

  const applyAuto = () => {
    if (image) apply({ ...edits, adjustments: photoEditUtils.getAutoAdjustments(image, edits.adjustments) });
  };

  const resetAll = () => apply(DEFAULT_EDITS);

  const toggleSplitView = () => setIsSplitView((current) => !current);

  const toggleShortcuts = () => setIsShortcutsOpen((current) => !current);

  const closeShortcuts = () => setIsShortcutsOpen(false);

  const done = () => {
    if (image) onDone(photoEditUtils.isDefault(edits) ? undefined : edits);
  };

  const chooseTab = (nextTab: PhotoTab) => {
    if (access.canUsePhotoTab(nextTab)) setTab(nextTab);
    else access.requestUpgrade(access.getPhotoTabFeature(nextTab));
  };

  usePhotoEditorShortcuts({
    onDone: done,
    onAuto: applyAuto,
    onToggleSplit: toggleSplitView,
    onToggleHelp: toggleShortcuts,
    onTab: chooseTab,
    onCompare: setIsComparing,
  });

  return {
    image,
    edits,
    tab,
    view,
    cropRatio,
    isComparing,
    isSplitView,
    isShortcutsOpen,
    canUndo: history.canUndo,
    canRedo: history.canRedo,
    canUseTab: access.canUsePhotoTab,
    getTabPlan: (photoTab: PhotoTab) => access.getRequiredPlan(access.getPhotoTabFeature(photoTab)),
    chooseTab,
    setIsComparing,
    toggleSplitView,
    toggleShortcuts,
    closeShortcuts,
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
    masks,
    grading,
    fx,
    retouch,
    activeRegion: edits.regions.find((region) => region.id === activeRegionId) ?? null,
    activeRegionId,
    setActiveRegionId,
    selectDuotone,
    selectOverlay,
    changeEffect,
    changeDecor,
    resetDecor,
    changeDecorColor,
    addRegion,
    changeRegion,
    previewRegion,
    removeRegion,
    turn,
    flip,
    resetCrop,
    applyAuto,
    resetAll,
    done,
  };
};

export { usePhotoEditor };
