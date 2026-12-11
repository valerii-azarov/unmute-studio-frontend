import type Konva from 'konva';
import type { DragEvent, RefObject } from 'react';
import { elementFactory } from '../design/elementFactory';
import { photoDropUtils } from '../design/photoDropUtils';
import { photoLibraryUtils } from '../designs/photoLibraryUtils';
import { imageFileUtils } from '../utils/imageFileUtils';
import { useDesign } from './useDesign';
import type { usePhotoDrop } from './usePhotoDrop';

type StageFileDropOptions = {
  stageRef: RefObject<Konva.Stage | null>;
  photoDrop: ReturnType<typeof usePhotoDrop>;
};

const hasFiles = (event: DragEvent) => event.dataTransfer.types.includes('Files');

const useStageFileDrop = ({ stageRef, photoDrop }: StageFileDropOptions) => {
  const { document, addElement, updateElement, selectOnly } = useDesign();

  const locateTarget = (event: DragEvent) => {
    stageRef.current?.setPointersPositions(event.nativeEvent);
    return photoDrop.findTargetNode(null);
  };

  const handleDragOver = (event: DragEvent) => {
    if (!hasFiles(event)) return;

    event.preventDefault();
    photoDrop.showHighlight(locateTarget(event)?.node ?? null);
  };

  const handleDragLeave = () => photoDrop.showHighlight(null);

  const handleDrop = async (event: DragEvent) => {
    const file = [...event.dataTransfer.files].find(imageFileUtils.isImageFile);
    if (!hasFiles(event)) return;

    event.preventDefault();
    const target = locateTarget(event)?.element ?? null;
    photoDrop.showHighlight(null);
    if (!file) return;

    try {
      const image = await imageFileUtils.readImage(file);
      photoLibraryUtils.addImages([image]);
      if (!target) return addElement(elementFactory.createImage(image, document).element);

      updateElement(target.id, photoDropUtils.fromUpload(image.url));
      selectOnly(target.id);
    } catch (error) {
      console.error(error);
    }
  };

  return { handleDragOver, handleDragLeave, handleDrop };
};

export { useStageFileDrop };
