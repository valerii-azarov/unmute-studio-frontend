import { Droplets, Eraser, Layers2, ScanFace, type IconNode } from 'lucide';
import type { DesignElement, ImageElement } from '../../../design/types';
import { photoRefUtils } from '../../../designs/photoRefUtils';

const TOOL_ICONS: Record<string, IconNode> = {
  removeBackground: Eraser,
  backgroundStyles: Droplets,
  personInFront: Layers2,
  faceFraming: ScanFace,
};

const isPhoto = (element: DesignElement): element is ImageElement => {
  return element.type === 'image' && Boolean(element.src) && !photoRefUtils.isPhotoRef(element.src) && !element.hidden;
};

const getToolIcon = (toolId: string) => TOOL_ICONS[toolId] ?? Eraser;

const aiPanelUtils = { isPhoto, getToolIcon };

export { aiPanelUtils };
