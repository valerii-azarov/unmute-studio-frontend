const HEIC_TYPES = new Set(['image/heic', 'image/heif', 'image/heic-sequence', 'image/heif-sequence']);
const HEIC_EXTENSION = /\.(heic|heif)$/i;
const HEIC_QUALITY = 0.92;
const IMAGE_ACCEPT = 'image/*,.heic,.heif';

type LoadedImage = {
  url: string;
  width: number;
  height: number;
};

const isHeicFile = (file: File) => HEIC_TYPES.has(file.type.toLowerCase()) || HEIC_EXTENSION.test(file.name);

const isImageFile = (file: File) => file.type.startsWith('image/') || isHeicFile(file);

const loadUrl = (url: string) => {
  return new Promise<LoadedImage>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve({ url, width: image.naturalWidth, height: image.naturalHeight });
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Image failed to load'));
    };
    image.src = url;
  });
};

const convertHeic = async (file: File) => {
  const { heicTo } = await import('heic-to');
  return heicTo({ blob: file, type: 'image/jpeg', quality: HEIC_QUALITY });
};

const readImage = async (file: File) => {
  if (!isImageFile(file)) throw new Error('Not an image');

  try {
    return await loadUrl(URL.createObjectURL(file));
  } catch (error) {
    if (!isHeicFile(file)) throw error;
  }
  return loadUrl(URL.createObjectURL(await convertHeic(file)));
};

const imageFileUtils = {
  IMAGE_ACCEPT,
  isImageFile,
  readImage,
};

export { imageFileUtils, type LoadedImage };
