import { imageFileUtils, type LoadedImage } from '../utils/imageFileUtils';
import { imageDatabaseUtils } from './imageDatabaseUtils';

const PHOTO_PREFIX = 'library:';
const THUMB_PREFIX = 'library-thumb:';
const THUMB_SIDE = 320;
const THUMB_QUALITY = 0.82;
const ID_RADIX = 36;

type LibraryPhoto = {
  id: string;
  thumbUrl: string;
};

const listeners = new Set<() => void>();

const notify = () => listeners.forEach((listener) => listener());

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const getSizeTag = (blob: Blob) => `-${blob.size}`;

const createId = (blob: Blob) => `${Date.now().toString(ID_RADIX)}${getSizeTag(blob)}`;

const createThumb = async (image: LoadedImage) => {
  const scale = Math.min(1, THUMB_SIDE / Math.min(image.width, image.height));
  const source = new Image();
  source.src = image.url;
  await source.decode();

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext('2d')?.drawImage(source, 0, 0, canvas.width, canvas.height);
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Thumb encode failed'))),
      'image/jpeg',
      THUMB_QUALITY,
    );
  });
};

const listIds = async () => {
  const keys = await imageDatabaseUtils.listKeys([THUMB_PREFIX]);
  return keys.map((key) => key.slice(THUMB_PREFIX.length)).sort((first, second) => second.localeCompare(first));
};

const addImage = async (image: LoadedImage, knownIds: string[]) => {
  const blob = await fetch(image.url).then((response) => response.blob());
  if (knownIds.some((id) => id.endsWith(getSizeTag(blob)))) return;

  const id = createId(blob);
  await imageDatabaseUtils.writeBlob(`${PHOTO_PREFIX}${id}`, blob);
  await imageDatabaseUtils.writeBlob(`${THUMB_PREFIX}${id}`, await createThumb(image));
  knownIds.push(id);
};

const addImages = async (images: LoadedImage[]) => {
  try {
    const knownIds = await listIds();
    for (const image of images) await addImage(image, knownIds);
    notify();
  } catch (error) {
    console.error(error);
  }
};

const listPhotos = async (): Promise<LibraryPhoto[]> => {
  const ids = await listIds();
  const photos = await Promise.all(
    ids.map(async (id) => {
      const thumb = await imageDatabaseUtils.readBlob(`${THUMB_PREFIX}${id}`);
      return thumb ? [{ id, thumbUrl: URL.createObjectURL(thumb) }] : [];
    }),
  );
  return photos.flat();
};

const openPhoto = async (id: string) => {
  const blob = await imageDatabaseUtils.readBlob(`${PHOTO_PREFIX}${id}`);
  return blob ? imageFileUtils.measureUrl(URL.createObjectURL(blob)) : null;
};

const removePhoto = async (id: string) => {
  await imageDatabaseUtils.deleteKeys([`${PHOTO_PREFIX}${id}`, `${THUMB_PREFIX}${id}`]);
  notify();
};

const photoLibraryUtils = {
  subscribe,
  addImages,
  listPhotos,
  openPhoto,
  removePhoto,
};

export { photoLibraryUtils, type LibraryPhoto };
