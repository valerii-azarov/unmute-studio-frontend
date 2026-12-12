import { useEffect, useState, useSyncExternalStore } from 'react';
import { elementFactory } from '../design/elementFactory';
import type { Point } from '../photo/photoGeometryUtils';
import { photoPersonMaskStore } from '../photo/photoPersonMaskStore';
import { photoPerspectiveUtils } from '../photo/photoPerspectiveUtils';
import { DEFAULT_RETOUCH, MAX_SPOTS, SPOT_SIZE } from '../photo/photoPresets';
import type { PhotoEdits, PhotoSize, RetouchKey, RetouchSpot, SpotKind } from '../photo/photoTypes';

type PhotoRetouchOptions = {
  edits: PhotoEdits;
  image: HTMLImageElement | null;
  view: PhotoSize;
  preview: (edits: PhotoEdits) => void;
  apply: (edits: PhotoEdits) => void;
  commit: () => void;
};

const PERCENT = 100;
const SOURCE_DISTANCE = 2.4;

const getSourcePoint = (target: Point, size: number, view: PhotoSize): Point => {
  const longSide = Math.max(view.width, view.height);
  const offsetX = ((SOURCE_DISTANCE * size) / PERCENT) * (longSide / view.width);
  const x = target.x + offsetX <= 1 ? target.x + offsetX : target.x - offsetX;
  return { x: Math.min(1, Math.max(0, x)), y: target.y };
};

const usePhotoRetouch = ({ edits, image, view, preview, apply, commit }: PhotoRetouchOptions) => {
  const [isSpotting, setIsSpotting] = useState(false);
  const [spotKind, setSpotKind] = useState<SpotKind>('heal');
  const [spotSize, setSpotSize] = useState(SPOT_SIZE.initial);
  const [activeSpotId, setActiveSpotId] = useState<string | null>(null);
  const personStatus = useSyncExternalStore(photoPersonMaskStore.subscribe, () =>
    photoPersonMaskStore.getStatus(image),
  );
  const { retouch } = edits;
  const activeSpot = retouch.spots.find((spot) => spot.id === activeSpotId) ?? null;
  const canAddSpot = retouch.spots.length < MAX_SPOTS;

  useEffect(() => {
    if (image && retouch.isPersonOnly) photoPersonMaskStore.request(image);
  }, [image, retouch.isPersonOnly]);

  const withSpots = (spots: RetouchSpot[]) => ({ ...edits, retouch: { ...retouch, spots } });

  const updateSpot = (id: string, patch: Partial<RetouchSpot>) =>
    withSpots(retouch.spots.map((spot) => (spot.id === id ? { ...spot, ...patch } : spot)));

  const change = (key: RetouchKey, value: number, isFinal: boolean) => {
    const next = { ...edits, retouch: { ...retouch, [key]: value } };
    if (isFinal) apply(next);
    else preview(next);
  };

  const reset = (key: RetouchKey) => change(key, DEFAULT_RETOUCH[key], true);

  const togglePersonOnly = () => apply({ ...edits, retouch: { ...retouch, isPersonOnly: !retouch.isPersonOnly } });

  const addSpot = (viewPoint: Point) => {
    if (!canAddSpot) return;

    const target = photoPerspectiveUtils.toImagePoint(retouch, viewPoint);
    const source = getSourcePoint(target, spotSize, view);
    const spot: RetouchSpot = {
      id: elementFactory.createId(),
      kind: spotKind,
      targetX: target.x,
      targetY: target.y,
      sourceX: source.x,
      sourceY: source.y,
      size: spotSize,
    };
    apply(withSpots([...retouch.spots, spot]));
    setActiveSpotId(spot.id);
  };

  const previewSource = (id: string, viewPoint: Point) => {
    const source = photoPerspectiveUtils.toImagePoint(retouch, viewPoint);
    preview(updateSpot(id, { sourceX: source.x, sourceY: source.y }));
  };

  const changeKind = (kind: SpotKind) => {
    setSpotKind(kind);
    if (activeSpot) apply(updateSpot(activeSpot.id, { kind }));
  };

  const changeSize = (size: number, isFinal: boolean) => {
    setSpotSize(size);
    if (!activeSpot) return;

    const next = updateSpot(activeSpot.id, { size });
    if (isFinal) apply(next);
    else preview(next);
  };

  const removeSpot = (id: string) => {
    apply(withSpots(retouch.spots.filter((spot) => spot.id !== id)));
    setActiveSpotId(null);
  };

  const removeAllSpots = () => {
    apply(withSpots([]));
    setActiveSpotId(null);
  };

  return {
    retouch,
    isSpotting,
    setIsSpotting,
    spotKind: activeSpot?.kind ?? spotKind,
    spotSize: activeSpot?.size ?? spotSize,
    activeSpotId: activeSpot?.id ?? null,
    selectSpot: setActiveSpotId,
    canAddSpot,
    personStatus,
    change,
    reset,
    togglePersonOnly,
    addSpot,
    previewSource,
    changeKind,
    changeSize,
    removeSpot,
    removeAllSpots,
    commit,
  };
};

type PhotoRetouchTools = ReturnType<typeof usePhotoRetouch>;

export type { PhotoRetouchTools };
export { usePhotoRetouch };
