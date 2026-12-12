import { useState, useSyncExternalStore } from 'react';
import { elementFactory } from '../design/elementFactory';
import type { PickedColor } from '../photo/photoColorPickUtils';
import { photoLutStore } from '../photo/photoLutStore';
import { photoLutUtils } from '../photo/photoLutUtils';
import { DEFAULT_GRADING, DEFAULT_SELECTIVE_RANGE, DEFAULT_SKIN, MAX_SELECTIVE_COLORS } from '../photo/photoPresets';
import type { GradeRange, GradeWheel, PhotoEdits, SelectiveColor, SkinKey } from '../photo/photoTypes';

type LutError = 'invalid' | 'storage' | null;

type PhotoGradingOptions = {
  edits: PhotoEdits;
  preview: (edits: PhotoEdits) => void;
  apply: (edits: PhotoEdits) => void;
  commit: () => void;
};

const DEFAULT_LUT_STRENGTH = 100;
const CUBE_EXTENSION = /\.cube$/i;

const usePhotoGrading = ({ edits, preview, apply, commit }: PhotoGradingOptions) => {
  const [activeRange, setActiveRange] = useState<GradeRange>('midtones');
  const [isPicking, setIsPicking] = useState(false);
  const [activeSelectiveId, setActiveSelectiveId] = useState<string | null>(null);
  const [lutError, setLutError] = useState<LutError>(null);
  const luts = useSyncExternalStore(photoLutStore.subscribe, photoLutStore.list);
  const { grading, skin, selectiveColors, lut } = edits;
  const activeSelective = selectiveColors.find((color) => color.id === activeSelectiveId) ?? null;

  const update = (next: PhotoEdits, isFinal: boolean) => (isFinal ? apply(next) : preview(next));

  const changeWheel = (range: GradeRange, patch: Partial<GradeWheel>, isFinal: boolean) => {
    update({ ...edits, grading: { ...grading, [range]: { ...grading[range], ...patch } } }, isFinal);
  };

  const resetWheel = (range: GradeRange) => changeWheel(range, DEFAULT_GRADING[range], true);

  const changeGrading = (key: 'blending' | 'balance', value: number, isFinal: boolean) => {
    update({ ...edits, grading: { ...grading, [key]: value } }, isFinal);
  };

  const changeSkin = (key: SkinKey, value: number, isFinal: boolean) => {
    update({ ...edits, skin: { ...skin, [key]: value } }, isFinal);
  };

  const resetSkin = (key: SkinKey) => changeSkin(key, DEFAULT_SKIN[key], true);

  const pickColor = ({ hue, swatch }: PickedColor) => {
    setIsPicking(false);
    if (selectiveColors.length >= MAX_SELECTIVE_COLORS) return;

    const color: SelectiveColor = {
      id: elementFactory.createId(),
      hue,
      swatch,
      range: DEFAULT_SELECTIVE_RANGE,
      hueShift: 0,
      saturation: 0,
      luminance: 0,
    };
    apply({ ...edits, selectiveColors: [...selectiveColors, color] });
    setActiveSelectiveId(color.id);
  };

  const changeSelective = (patch: Partial<SelectiveColor>, isFinal: boolean) => {
    if (!activeSelective) return;

    const next = selectiveColors.map((color) => (color.id === activeSelective.id ? { ...color, ...patch } : color));
    update({ ...edits, selectiveColors: next }, isFinal);
  };

  const removeSelective = (id: string) => {
    apply({ ...edits, selectiveColors: selectiveColors.filter((color) => color.id !== id) });
    setActiveSelectiveId(null);
  };

  const importLut = async (file: File) => {
    setLutError(null);
    const parsed = CUBE_EXTENSION.test(file.name) ? photoLutUtils.parseCube(await file.text()) : null;
    if (!parsed) {
      setLutError('invalid');
      return;
    }

    const saved = photoLutStore.save(parsed.title ?? file.name.replace(CUBE_EXTENSION, ''), parsed.table);
    if (!saved) {
      setLutError('storage');
      return;
    }
    apply({ ...edits, lut: { ...saved, strength: DEFAULT_LUT_STRENGTH } });
  };

  const selectLut = (id: string | null) => {
    const saved = luts.find((item) => item.id === id);
    apply({ ...edits, lut: saved ? { ...saved, strength: lut?.strength ?? DEFAULT_LUT_STRENGTH } : null });
  };

  const changeLutStrength = (strength: number, isFinal: boolean) => {
    if (lut) update({ ...edits, lut: { ...lut, strength } }, isFinal);
  };

  const removeLut = (id: string) => {
    photoLutStore.remove(id);
    if (lut?.id === id) apply({ ...edits, lut: null });
  };

  return {
    grading,
    skin,
    selectiveColors,
    lut,
    luts,
    activeRange,
    activeSelective,
    isPicking,
    lutError,
    canPick: selectiveColors.length < MAX_SELECTIVE_COLORS,
    canImportLut: luts.length < photoLutStore.MAX_LUTS,
    defaultLutStrength: DEFAULT_LUT_STRENGTH,
    setActiveRange,
    setIsPicking,
    selectSelective: setActiveSelectiveId,
    changeWheel,
    resetWheel,
    changeGrading,
    changeSkin,
    resetSkin,
    pickColor,
    changeSelective,
    removeSelective,
    importLut,
    selectLut,
    changeLutStrength,
    removeLut,
    commit,
  };
};

type PhotoGrading = ReturnType<typeof usePhotoGrading>;

export type { LutError, PhotoGrading };
export { usePhotoGrading };
