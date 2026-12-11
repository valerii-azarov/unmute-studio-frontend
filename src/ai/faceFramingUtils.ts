import type { Face } from './faceDetectionTypes';

type Size = {
  width: number;
  height: number;
};

type Bounds = {
  left: number;
  top: number;
  right: number;
  bottom: number;
  faceHeight: number;
};

type FramingInput = {
  faces: Face[];
  image: Size;
  box: Size;
};

type CropStartInput = {
  center: number;
  crop: number;
  free: number;
};

const GROUP_AREA_SHARE = 0.3;
const FACE_SHARE = 0.24;
const FACE_LINE = 0.4;
const SIDE_MARGIN = 0.9;
const HAIR_MARGIN = 0.6;
const CHIN_MARGIN = 0.8;
const MIN_ZOOM = 1;
const MAX_FACE_ZOOM = 2.5;
const CENTER = 50;
const PERCENT = 100;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const roundTo = (value: number, digits: number) => Number(value.toFixed(digits));

const getArea = (face: Face) => (face.right - face.left) * (face.bottom - face.top);

const pickGroup = (faces: Face[]) => {
  const largest = Math.max(...faces.map(getArea));
  return faces.filter((face) => getArea(face) >= largest * GROUP_AREA_SHARE);
};

const getBounds = (faces: Face[], image: Size): Bounds => {
  const heights = faces.map((face) => (face.bottom - face.top) * image.height);
  return {
    left: Math.min(...faces.map((face) => face.left)) * image.width,
    top: Math.min(...faces.map((face) => face.top)) * image.height,
    right: Math.max(...faces.map((face) => face.right)) * image.width,
    bottom: Math.max(...faces.map((face) => face.bottom)) * image.height,
    faceHeight: Math.max(...heights),
  };
};

const getZoom = (bounds: Bounds, cover: Size) => {
  const sideMargin = bounds.faceHeight * SIDE_MARGIN * 2;
  const heightNeeded = bounds.bottom - bounds.top + bounds.faceHeight * (HAIR_MARGIN + CHIN_MARGIN);
  const zoomByFace = (cover.height * FACE_SHARE) / bounds.faceHeight;
  const zoomByWidth = cover.width / (bounds.right - bounds.left + sideMargin);
  const zoomByHeight = cover.height / heightNeeded;
  return roundTo(clamp(Math.min(zoomByFace, zoomByWidth, zoomByHeight), MIN_ZOOM, MAX_FACE_ZOOM), 2);
};

const getCropStart = ({ center, crop, free }: CropStartInput) => clamp(center - crop / 2, 0, free);

const getCropTop = (bounds: Bounds, crop: number) => {
  const facesCenter = (bounds.top + bounds.bottom) / 2;
  const hairTop = bounds.top - bounds.faceHeight * HAIR_MARGIN;
  const chinBottom = bounds.bottom + bounds.faceHeight * CHIN_MARGIN;
  if (facesCenter - hairTop <= crop * FACE_LINE) return facesCenter - crop * FACE_LINE;
  if (chinBottom - hairTop <= crop) return hairTop;
  return facesCenter - crop / 2;
};

const getFocusPercent = (start: number, free: number) => (free > 1 ? roundTo((start / free) * PERCENT, 1) : CENTER);

const getFraming = ({ faces, image, box }: FramingInput) => {
  const bounds = getBounds(pickGroup(faces), image);
  const boxRatio = box.width / box.height;
  const isWider = image.width / image.height > boxRatio;
  const cover = {
    width: isWider ? image.height * boxRatio : image.width,
    height: isWider ? image.height : image.width / boxRatio,
  };
  const zoom = getZoom(bounds, cover);
  const cropWidth = cover.width / zoom;
  const cropHeight = cover.height / zoom;
  const freeX = image.width - cropWidth;
  const freeY = image.height - cropHeight;
  const cropX = getCropStart({ center: (bounds.left + bounds.right) / 2, crop: cropWidth, free: freeX });
  const cropY = clamp(getCropTop(bounds, cropHeight), 0, freeY);

  return { focusX: getFocusPercent(cropX, freeX), focusY: getFocusPercent(cropY, freeY), zoom };
};

const faceFramingUtils = {
  getFraming,
};

export { faceFramingUtils };
