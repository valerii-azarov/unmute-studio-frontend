const HEIC_TYPES = new Set(['image/heic', 'image/heif', 'image/heic-sequence', 'image/heif-sequence']);
const HEIC_EXTENSION = /\.(heic|heif)$/i;
const HEIC_QUALITY = 0.92;
const IMAGE_ACCEPT = 'image/*,.heic,.heif';
const MAX_PHOTO_SIDE = 4000;
const JPEG_QUALITY = 0.92;
const ALPHA_TYPES = new Set(['image/png', 'image/webp', 'image/gif']);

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

const measureUrl = async (url: string): Promise<LoadedImage> => {
  const image = new Image();
  image.src = url;
  await image.decode();
  return { url, width: image.naturalWidth, height: image.naturalHeight };
};

const convertHeic = async (file: File) => {
  const { heicTo } = await import('heic-to');
  return heicTo({ blob: file, type: 'image/jpeg', quality: HEIC_QUALITY });
};

const encodeCanvas = (canvas: HTMLCanvasElement, type: string) => {
  return new Promise<Blob>((resolve, reject) => {
    const callback = (blob: Blob | null) => (blob ? resolve(blob) : reject(new Error('Photo encode failed')));
    canvas.toBlob(callback, type, JPEG_QUALITY);
  });
};

const shrinkImage = async (loaded: LoadedImage, type: string) => {
  const factor = MAX_PHOTO_SIDE / Math.max(loaded.width, loaded.height);
  if (factor >= 1) return loaded;

  const image = new Image();
  image.src = loaded.url;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(loaded.width * factor);
  canvas.height = Math.round(loaded.height * factor);
  canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height);
  const blob = await encodeCanvas(canvas, ALPHA_TYPES.has(type) ? 'image/png' : 'image/jpeg');
  URL.revokeObjectURL(loaded.url);
  return { url: URL.createObjectURL(blob), width: canvas.width, height: canvas.height };
};

const openFile = async (file: File) => {
  try {
    return await loadUrl(URL.createObjectURL(file));
  } catch (error) {
    if (!isHeicFile(file)) throw error;
  }
  return loadUrl(URL.createObjectURL(await convertHeic(file)));
};

const readImage = async (file: File) => {
  if (!isImageFile(file)) throw new Error('Not an image');

  const loaded = await openFile(file);
  return shrinkImage(loaded, file.type.toLowerCase());
};

const readImages = async (files: File[]) => {
  const results = await Promise.allSettled(files.map(readImage));
  const images = results.flatMap((result) => (result.status === 'fulfilled' ? [result.value] : []));
  return { images, failedCount: results.length - images.length };
};

const imageFileUtils = {
  IMAGE_ACCEPT,
  isImageFile,
  readImage,
  readImages,
  measureUrl,
};

export { imageFileUtils, type LoadedImage };
