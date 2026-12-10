import { useRef, useState } from 'react';
import type { ImageElement } from '../design/types';
import { photoEditUtils } from '../photo/photoEditUtils';
import { photoGeometryUtils } from '../photo/photoGeometryUtils';
import { DEFAULT_EDITS } from '../photo/photoPresets';
import type { AdjustmentKey, AspectId, CropRect, PhotoEdits, PhotoTab } from '../photo/photoTypes';
import { useEscapeKey } from './useEscapeKey';
import { useHistoryShortcuts } from './useHistoryShortcuts';
import { useImageElement } from './useImageElement';
import { usePhotoEditHistory } from './usePhotoEditHistory';

type PhotoEditorOptions = {
  element: ImageElement;
  onDone: (edits: PhotoEdits | undefined) => void;
  onCancel: () => void;
};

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

  const turn = () => apply(photoGeometryUtils.turnEdits(edits));

  const flip = (axis: 'x' | 'y') => apply(photoGeometryUtils.flipEdits(edits, axis));

  const resetCrop = () => apply({ ...DEFAULT_EDITS, adjustments: edits.adjustments });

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
    turn,
    flip,
    resetCrop,
    applyAuto,
    resetAll,
    done,
  };
};

export { usePhotoEditor };
