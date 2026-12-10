import { imageNodeUtils } from '../canvas/ImageNode/utils/imageNodeUtils';
import { ui } from '../content/ui';
import type { ImageElement } from '../design/types';
import { exportUtils } from '../utils/exportUtils';
import { photoEditUtils } from './photoEditUtils';
import { photoFormUtils } from './photoFormUtils';
import { photoGeometryUtils } from './photoGeometryUtils';
import { EFFECT_COLORS } from './photoPresets';
import { photoRenderer } from './photoRenderer';

type PhotoFileType = 'jpeg' | 'png';

const JPEG_QUALITY = 0.92;
const EXTENSIONS: Record<PhotoFileType, string> = { jpeg: 'jpg', png: 'png' };

const renderEdits = (image: HTMLImageElement, element: ImageElement) => {
  const edits = photoEditUtils.normalize(element.edits);
  const source = { width: image.naturalWidth, height: image.naturalHeight };
  const output = photoGeometryUtils.getOutputSize(source, edits, edits.crop, photoRenderer.FULL_TEXTURE_SIDE);
  const canvas = document.createElement('canvas');
  photoRenderer.render({ source: image, edits, output, target: canvas, isFullSize: true });
  return canvas;
};

const createCanvas = (width: number, height: number) => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
};

const applyForm = (photo: HTMLCanvasElement, element: ImageElement) => {
  const form = photoFormUtils.normalize(element.form);
  if (photoFormUtils.isDefault(form) && element.cornerRadius <= 0) return photo;

  const canvas = createCanvas(photo.width, photo.height);
  const unit = photo.width / Math.max(element.width, 1);
  const options = { image: photo, width: photo.width, height: photo.height, fit: 'cover' as const, form };
  const context = canvas.getContext('2d');
  if (!context) return photo;

  photoFormUtils.draw(context, {
    ...options,
    focus: imageNodeUtils.DEFAULT_FOCUS,
    cornerRadius: element.cornerRadius * unit,
    unit,
  });
  return canvas;
};

const flatten = (photo: HTMLCanvasElement) => {
  const canvas = createCanvas(photo.width, photo.height);
  const context = canvas.getContext('2d');
  if (!context) return photo;

  context.fillStyle = EFFECT_COLORS.paper;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(photo, 0, 0);
  return canvas;
};

const toBlob = (canvas: HTMLCanvasElement, type: PhotoFileType) => {
  return new Promise<Blob>((resolve, reject) => {
    const callback = (blob: Blob | null) => (blob ? resolve(blob) : reject(new Error('Photo encode failed')));
    canvas.toBlob(callback, `image/${type}`, JPEG_QUALITY);
  });
};

const getFilename = (type: PhotoFileType) => {
  const date = new Date().toISOString().slice(0, 10);
  return `${ui.filePrefix}-photo-${date}.${EXTENSIONS[type]}`;
};

const loadImage = (src: string) => {
  const image = new Image();
  image.src = src;
  return image.decode().then(() => image);
};

const save = async (element: ImageElement, type: PhotoFileType) => {
  const image = await loadImage(element.src);
  const photo = applyForm(renderEdits(image, element), element);
  const blob = await toBlob(type === 'jpeg' ? flatten(photo) : photo, type);
  await exportUtils.saveBlob(blob, getFilename(type));
};

const photoExportUtils = {
  save,
};

export { photoExportUtils, type PhotoFileType };
