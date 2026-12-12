import { DEFAULT_FX } from '../photo/photoPresets';
import type { CropRect, FocusMode, FxKey, LeakColor, PhotoEdits } from '../photo/photoTypes';

type PhotoFxOptions = {
  edits: PhotoEdits;
  preview: (edits: PhotoEdits) => void;
  apply: (edits: PhotoEdits) => void;
  commit: () => void;
};

const usePhotoFx = ({ edits, preview, apply, commit }: PhotoFxOptions) => {
  const { fx } = edits;

  const change = (key: FxKey, value: number, isFinal: boolean) => {
    const next = { ...edits, fx: { ...fx, [key]: value } };
    if (isFinal) apply(next);
    else preview(next);
  };

  const reset = (key: FxKey) => change(key, DEFAULT_FX[key], true);

  const setFocusMode = (focusMode: FocusMode) => apply({ ...edits, fx: { ...fx, focusMode } });

  const previewFocusArea = (focusArea: CropRect) => preview({ ...edits, fx: { ...fx, focusArea } });

  const setLeak = (leak: LeakColor | null) => apply({ ...edits, fx: { ...fx, leak } });

  return {
    fx,
    change,
    reset,
    setFocusMode,
    previewFocusArea,
    setLeak,
    commit,
  };
};

type PhotoFxTools = ReturnType<typeof usePhotoFx>;

export type { PhotoFxTools };
export { usePhotoFx };
