import type { DesignElement, ImageElement } from './types';

const DEFAULT_FOCUS_Y = 50;

type PhotoFields = Pick<
  ImageElement,
  'src' | 'originalSrc' | 'backdrop' | 'isPersonInFront' | 'edits' | 'focusX' | 'focusY' | 'zoom'
>;

type DropResult = {
  elements: DesignElement[];
  selectedId: string;
};

const EMPTY_PHOTO: PhotoFields = {
  src: '',
  originalSrc: undefined,
  backdrop: undefined,
  isPersonInFront: undefined,
  edits: undefined,
  focusX: undefined,
  focusY: DEFAULT_FOCUS_Y,
  zoom: undefined,
};

const takePhoto = (element: ImageElement): PhotoFields => ({
  src: element.src,
  originalSrc: element.originalSrc,
  backdrop: element.backdrop,
  isPersonInFront: element.isPersonInFront,
  edits: element.edits,
  focusX: element.focusX,
  focusY: element.focusY,
  zoom: element.zoom,
});

const fromUpload = (src: string): PhotoFields => ({ ...EMPTY_PHOTO, src });

const isDropTarget = (element: DesignElement): element is ImageElement => {
  return element.type === 'image' && !element.hidden && !element.locked && Boolean(element.isFrame || element.collage);
};

const canCarryPhoto = (element: DesignElement): element is ImageElement => {
  return element.type === 'image' && Boolean(element.src) && (Boolean(element.collage) || !element.isFrame);
};

const isSnapping = (element: DesignElement) => element.type === 'image' && Boolean(element.collage);

const findImage = (elements: DesignElement[], id: string) => {
  return elements.find((element): element is ImageElement => element.id === id && element.type === 'image');
};

const dropPhoto = (elements: DesignElement[], draggedId: string, targetId: string | null): DropResult | null => {
  const dragged = findImage(elements, draggedId);
  const target = targetId ? findImage(elements, targetId) : undefined;
  if (!dragged) return null;
  if (!target) return isSnapping(dragged) ? { elements, selectedId: dragged.id } : null;

  if (dragged.collage) {
    const swapped = elements.map((element) => {
      if (element.id === dragged.id) return { ...element, ...takePhoto(target) };
      if (element.id === target.id) return { ...element, ...takePhoto(dragged) };
      return element;
    });
    return { elements: swapped, selectedId: target.id };
  }

  const filled = elements
    .filter((element) => element.id !== dragged.id)
    .map((element) => (element.id === target.id ? { ...element, ...takePhoto(dragged) } : element));
  return { elements: filled, selectedId: target.id };
};

const photoDropUtils = {
  EMPTY_PHOTO,
  fromUpload,
  isDropTarget,
  canCarryPhoto,
  dropPhoto,
};

export { photoDropUtils };
