import type { DesignDocument, DesignElement, ImageElement } from '../design/types';
import { imageDatabaseUtils } from './imageDatabaseUtils';
import { photoRefUtils } from './photoRefUtils';

const savedSources = new Map<string, string>();

const forgetKeys = async (keys: string[]) => {
  await imageDatabaseUtils.deleteKeys(keys);
  keys.forEach((key) => savedSources.delete(key));
};

const saveImage = async (designId: string, element: ImageElement, usedKeys: Set<string>) => {
  for (const field of photoRefUtils.PHOTO_FIELDS) {
    const source = element[field];
    if (!source) continue;
    if (photoRefUtils.isPhotoRef(source)) {
      usedKeys.add(photoRefUtils.getRefKey(source));
      continue;
    }

    const key = photoRefUtils.getFieldKey(designId, element.id, field);
    usedKeys.add(key);
    if (savedSources.get(key) === source) continue;

    const blob = await fetch(source).then((response) => response.blob());
    await imageDatabaseUtils.writeBlob(key, blob);
    savedSources.set(key, source);
  }
};

const savePhotos = async (designId: string, document: DesignDocument) => {
  const usedKeys = new Set<string>();
  for (const element of document.elements) {
    if (element.type === 'image') await saveImage(designId, element, usedKeys);
  }
  const staleKeys = (await imageDatabaseUtils.listKeys([`${designId}:`])).filter((key) => !usedKeys.has(key));
  await forgetKeys(staleKeys);
};

const restoreElement = async (element: DesignElement): Promise<DesignElement> => {
  if (element.type !== 'image') return element;

  const restored = { ...element };
  for (const field of photoRefUtils.PHOTO_FIELDS) {
    const source = element[field];
    if (!source || !photoRefUtils.isPhotoRef(source)) continue;

    const key = photoRefUtils.getRefKey(source);
    const blob = await imageDatabaseUtils.readBlob(key);
    if (!blob) continue;

    const url = URL.createObjectURL(blob);
    savedSources.set(key, url);
    restored[field] = url;
  }
  return restored;
};

const restorePhotos = async (document: DesignDocument): Promise<DesignDocument> => ({
  ...document,
  elements: await Promise.all(document.elements.map(restoreElement)),
});

const copyElement = async (fromId: string, toId: string, element: DesignElement): Promise<DesignElement> => {
  if (element.type !== 'image') return element;

  const copied = { ...element };
  for (const field of photoRefUtils.PHOTO_FIELDS) {
    const source = element[field];
    if (!source || !photoRefUtils.isPhotoRef(source)) continue;

    const sourceKey = photoRefUtils.getRefKey(source);
    if (!sourceKey.startsWith(`${fromId}:`)) continue;

    const blob = await imageDatabaseUtils.readBlob(sourceKey);
    if (!blob) continue;

    const key = photoRefUtils.getFieldKey(toId, element.id, field);
    await imageDatabaseUtils.writeBlob(key, blob);
    copied[field] = photoRefUtils.toRef(key);
  }
  return copied;
};

const copyPhotos = async (fromId: string, toId: string, document: DesignDocument): Promise<DesignDocument> => {
  const elements: DesignElement[] = [];
  for (const element of document.elements) elements.push(await copyElement(fromId, toId, element));
  return { ...document, elements };
};

const deletePhotos = async (designId: string) => {
  try {
    await forgetKeys(await imageDatabaseUtils.listKeys([`${designId}:`]));
  } catch {
    return;
  }
};

const designPhotoUtils = {
  savePhotos,
  restorePhotos,
  copyPhotos,
  deletePhotos,
};

export { designPhotoUtils };
