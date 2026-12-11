import type Konva from 'konva';
import type { Vector2d } from 'konva/lib/types';
import type { DragEvent, RefObject } from 'react';
import { elementFactory } from '../design/elementFactory';
import { photoDropUtils } from '../design/photoDropUtils';
import type { ImageElement } from '../design/types';
import { photoLibraryUtils } from '../designs/photoLibraryUtils';
import { imageFileUtils, type LoadedImage } from '../utils/imageFileUtils';
import { photoTransferUtils, type PhotoTransfer } from '../utils/photoTransferUtils';
import { useDesign } from './useDesign';
import type { usePhotoDrop } from './usePhotoDrop';

type StageFileDropOptions = {
  stageRef: RefObject<Konva.Stage | null>;
  photoDrop: ReturnType<typeof usePhotoDrop>;
};

const hasFiles = (event: DragEvent) => event.dataTransfer.types.includes('Files');

const isPhotoDrag = (event: DragEvent) => hasFiles(event) || photoTransferUtils.hasPhoto(event);

const openTransfer = (transfer: PhotoTransfer) => {
  if (transfer.kind === 'library') return photoLibraryUtils.openPhoto(transfer.id);
  return imageFileUtils.measureUrl(transfer.url);
};

const readDroppedImage = async (event: DragEvent): Promise<LoadedImage | null> => {
  const transfer = photoTransferUtils.readPhoto(event);
  if (transfer) return openTransfer(transfer);

  const file = [...event.dataTransfer.files].find(imageFileUtils.isImageFile);
  if (!file) return null;

  const image = await imageFileUtils.readImage(file);
  photoLibraryUtils.addImages([image]);
  return image;
};

const centerAt = (element: ImageElement, point: Vector2d | null): ImageElement => {
  if (!point) return element;
  return { ...element, x: Math.round(point.x - element.width / 2), y: Math.round(point.y - element.height / 2) };
};

const useStageFileDrop = ({ stageRef, photoDrop }: StageFileDropOptions) => {
  const { document, addElement, updateElement, selectOnly } = useDesign();

  const locateTarget = (event: DragEvent) => {
    stageRef.current?.setPointersPositions(event.nativeEvent);
    return photoDrop.findTargetNode(null);
  };

  const handleDragOver = (event: DragEvent) => {
    if (!isPhotoDrag(event)) return;

    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
    photoDrop.showHighlight(locateTarget(event)?.node ?? null);
  };

  const handleDragLeave = () => photoDrop.showHighlight(null);

  const placeImage = (image: LoadedImage, point: Vector2d | null) => {
    const { element } = elementFactory.createImage(image, document);
    if (element.type === 'image') addElement(centerAt(element, point));
  };

  const handleDrop = async (event: DragEvent) => {
    if (!isPhotoDrag(event)) return;

    event.preventDefault();
    const target = locateTarget(event)?.element ?? null;
    const point = stageRef.current?.getRelativePointerPosition() ?? null;
    photoDrop.showHighlight(null);

    try {
      const image = await readDroppedImage(event);
      if (!image) return;
      if (!target) return placeImage(image, point);

      updateElement(target.id, photoDropUtils.fromUpload(image.url));
      selectOnly(target.id);
    } catch (error) {
      console.error(error);
    }
  };

  return { handleDragOver, handleDragLeave, handleDrop };
};

export { useStageFileDrop };
