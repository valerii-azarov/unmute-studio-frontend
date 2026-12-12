import { useState } from 'react';
import { elementFactory } from '../design/elementFactory';
import type { Point } from '../photo/photoGeometryUtils';
import { photoMaskUtils } from '../photo/photoMaskUtils';
import { DEFAULT_MASK_ADJUSTMENTS, MAX_MASKS } from '../photo/photoPresets';
import type { MaskAdjustmentKey, MaskKind, PhotoEdits, PhotoMask } from '../photo/photoTypes';

type PhotoMasksOptions = {
  edits: PhotoEdits;
  preview: (edits: PhotoEdits) => void;
  previewWith: (update: (edits: PhotoEdits) => PhotoEdits) => void;
  apply: (edits: PhotoEdits) => void;
  commit: () => void;
};

const usePhotoMasks = ({ edits, preview, previewWith, apply, commit }: PhotoMasksOptions) => {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isShown, setIsShown] = useState(false);
  const [brushSize, setBrushSize] = useState(photoMaskUtils.DEFAULT_BRUSH_SIZE);
  const [isErasing, setIsErasing] = useState(false);
  const active = edits.masks.find((mask) => mask.id === activeId) ?? null;

  const replace = (mask: PhotoMask, isFinal: boolean) => {
    const next = { ...edits, masks: edits.masks.map((item) => (item.id === mask.id ? mask : item)) };
    if (isFinal) apply(next);
    else preview(next);
  };

  const add = (kind: MaskKind) => {
    if (edits.masks.length >= MAX_MASKS) return;

    const mask = photoMaskUtils.createMask(elementFactory.createId(), kind, edits.crop);
    apply({ ...edits, masks: [...edits.masks, mask] });
    setActiveId(mask.id);
    setIsErasing(false);
  };

  const remove = (id: string) => {
    apply({ ...edits, masks: edits.masks.filter((mask) => mask.id !== id) });
    if (id === activeId) setActiveId(null);
  };

  const change = (patch: Partial<PhotoMask>, isFinal: boolean) => {
    if (active) replace({ ...active, ...patch }, isFinal);
  };

  const changeAdjustment = (key: MaskAdjustmentKey, value: number) => {
    if (active) replace({ ...active, adjustments: { ...active.adjustments, [key]: value } }, false);
  };

  const resetAdjustment = (key: MaskAdjustmentKey) => {
    if (active)
      replace({ ...active, adjustments: { ...active.adjustments, [key]: DEFAULT_MASK_ADJUSTMENTS[key] } }, true);
  };

  const updateActive = (update: (mask: PhotoMask) => PhotoMask) => {
    if (!activeId) return;

    previewWith((current) => ({
      ...current,
      masks: current.masks.map((mask) => (mask.id === activeId ? update(mask) : mask)),
    }));
  };

  const startStroke = (point: Point) => {
    updateActive((mask) => photoMaskUtils.startStroke(mask, point, brushSize, isErasing));
  };

  const extendStroke = (point: Point) => updateActive((mask) => photoMaskUtils.extendStroke(mask, point));

  const clearStrokes = () => change({ strokes: [] }, true);

  return {
    list: edits.masks,
    active,
    activeId,
    isShown,
    brushSize,
    isErasing,
    canAdd: edits.masks.length < MAX_MASKS,
    defaultBrushSize: photoMaskUtils.DEFAULT_BRUSH_SIZE,
    defaultFeather: photoMaskUtils.DEFAULT_FEATHER,
    select: setActiveId,
    setIsShown,
    setBrushSize,
    setIsErasing,
    add,
    remove,
    change,
    preview: (mask: PhotoMask) => replace(mask, false),
    changeAdjustment,
    resetAdjustment,
    startStroke,
    extendStroke,
    clearStrokes,
    commit,
  };
};

type PhotoMasks = ReturnType<typeof usePhotoMasks>;

export type { PhotoMasks };
export { usePhotoMasks };
