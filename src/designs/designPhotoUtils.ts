import type { DesignDocument, DesignElement } from '../design/types';
import { imageDatabaseUtils } from './imageDatabaseUtils';
import { photoRefUtils } from './photoRefUtils';

const savedSources = new Map<string, string>();

const forgetKeys = async (keys: string[]) => {
  await imageDatabaseUtils.deleteKeys(keys);
  keys.forEach((key) => savedSources.delete(key));
};

const savePhotos = async (designId: string, document: DesignDocument) => {
  const usedKeys = new Set<string>();
  for (const element of document.elements) {
    if (element.type !== 'image' || !element.src) continue;
    if (photoRefUtils.isPhotoRef(element.src)) {
      usedKeys.add(photoRefUtils.getRefKey(element.src));
      continue;
    }
    const key = photoRefUtils.getPhotoKey(designId, element.id);
    usedKeys.add(key);
    if (savedSources.get(key) === element.src) continue;

    const blob = await fetch(element.src).then((response) => response.blob());
    await imageDatabaseUtils.writeBlob(key, blob);
    savedSources.set(key, element.src);
  }
  const staleKeys = (await imageDatabaseUtils.listKeys([`${designId}:`])).filter((key) => !usedKeys.has(key));
  await forgetKeys(staleKeys);
};

const restoreElement = async (element: DesignElement): Promise<DesignElement> => {
  if (element.type !== 'image' || !photoRefUtils.isPhotoRef(element.src)) return element;

  const key = photoRefUtils.getRefKey(element.src);
  const blob = await imageDatabaseUtils.readBlob(key);
  if (!blob) return element;

  const url = URL.createObjectURL(blob);
  savedSources.set(key, url);
  return { ...element, src: url };
};

const restorePhotos = async (document: DesignDocument): Promise<DesignDocument> => ({
  ...document,
  elements: await Promise.all(document.elements.map(restoreElement)),
});

const copyElement = async (fromId: string, toId: string, element: DesignElement): Promise<DesignElement> => {
  if (element.type !== 'image' || !photoRefUtils.isPhotoRef(element.src)) return element;

  const sourceKey = photoRefUtils.getRefKey(element.src);
  if (!sourceKey.startsWith(`${fromId}:`)) return element;

  const blob = await imageDatabaseUtils.readBlob(sourceKey);
  if (!blob) return element;

  const key = photoRefUtils.getPhotoKey(toId, element.id);
  await imageDatabaseUtils.writeBlob(key, blob);
  return { ...element, src: photoRefUtils.toRef(key) };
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
