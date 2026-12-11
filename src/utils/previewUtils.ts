const AVATAR_SIZE = 128;
const AVATAR_QUALITY = 0.85;
const CAPTION_SHORT_LENGTH = 90;
const CAPTION_PART = /([#@][\p{L}\p{N}_.]+)/u;
const HASHTAG = /#[\p{L}\p{N}_]+/gu;

type CaptionPart = {
  text: string;
  isTag: boolean;
};

const loadImage = (url: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Avatar image failed to load'));
    image.src = url;
  });

const createAvatar = async (url: string) => {
  const image = await loadImage(url);
  const side = Math.min(image.naturalWidth, image.naturalHeight);
  const canvas = document.createElement('canvas');
  canvas.width = AVATAR_SIZE;
  canvas.height = AVATAR_SIZE;
  const context = canvas.getContext('2d');
  if (!context) return null;

  const sourceX = (image.naturalWidth - side) / 2;
  const sourceY = (image.naturalHeight - side) / 2;
  context.drawImage(image, sourceX, sourceY, side, side, 0, 0, AVATAR_SIZE, AVATAR_SIZE);
  return canvas.toDataURL('image/jpeg', AVATAR_QUALITY);
};

const splitCaption = (text: string): CaptionPart[] => {
  return text
    .split(CAPTION_PART)
    .map((part, index) => ({ text: part, isTag: index % 2 === 1 }))
    .filter((part) => part.text !== '');
};

const isLongCaption = (text: string) => text.length > CAPTION_SHORT_LENGTH || text.includes('\n');

const getShortCaption = (text: string) => {
  const firstLine = text.split('\n')[0];
  return firstLine.length > CAPTION_SHORT_LENGTH ? firstLine.slice(0, CAPTION_SHORT_LENGTH).trimEnd() : firstLine;
};

const countHashtags = (text: string) => text.match(HASHTAG)?.length ?? 0;

const previewUtils = {
  createAvatar,
  splitCaption,
  isLongCaption,
  getShortCaption,
  countHashtags,
};

export { previewUtils, type CaptionPart };
