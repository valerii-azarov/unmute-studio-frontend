import type { Format, TemplateId } from '../content/types';
import type { DesignDocument, DesignElement } from '../design/types';

const KEY_PREFIX = 'unmute-studio:';
const CACHE_VERSION = 2;
const PHOTO_PREFIX = 'photo:';
const LEGACY_STORAGE_PREFIX = 'unmute-studio:free:';
const LEGACY_VERSION = 1;
const LEGACY_IMAGE_PREFIX = 'idb:';
const DB_NAME = 'unmute-studio';
const DB_VERSION = 1;
const IMAGE_STORE = 'images';

type CachedDesign = {
  version: number;
  savedAt: number;
  isDirty: boolean;
  remoteRevision: string | null;
  title: string;
  document: DesignDocument;
};

type CacheInput = {
  title: string;
  isDirty: boolean;
  remoteRevision: string | null;
  document: DesignDocument;
};

type LegacyDesign = {
  version: number;
  savedAt: number;
  document: DesignDocument;
};

let databasePromise: Promise<IDBDatabase> | null = null;
const savedImageSources = new Map<string, string>();

const getCacheKey = (uid: string, id: string) => `${KEY_PREFIX}${uid}:design:${id}`;

const getPhotoKey = (designId: string, elementId: string) => `${designId}:${elementId}`;

const isPhotoRef = (src: string) => src.startsWith(PHOTO_PREFIX);

const getRefKey = (src: string) => src.slice(PHOTO_PREFIX.length);

const requestToPromise = <T>(request: IDBRequest<T>) => {
  return new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

const openDatabase = () => {
  if (!databasePromise) {
    databasePromise = new Promise<IDBDatabase>((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('IndexedDB is not available'));
        return;
      }
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(IMAGE_STORE)) request.result.createObjectStore(IMAGE_STORE);
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    databasePromise.catch(() => {
      databasePromise = null;
    });
  }
  return databasePromise;
};

const withStore = async <T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>) => {
  const database = await openDatabase();
  const transaction = database.transaction(IMAGE_STORE, mode);
  const done = new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
  const result = await requestToPromise(run(transaction.objectStore(IMAGE_STORE)));
  await done;
  return result;
};

const getKeysWithPrefix = async (prefixes: string[]) => {
  const keys = await withStore('readonly', (store) => store.getAllKeys());
  return keys.map(String).filter((key) => prefixes.some((prefix) => key.startsWith(prefix)));
};

const readBlob = async (key: string) => {
  try {
    const blob = await withStore<Blob | undefined>('readonly', (store) => store.get(key));
    return blob instanceof Blob ? blob : null;
  } catch {
    return null;
  }
};

const deleteKeys = async (keys: string[]) => {
  for (const key of keys) {
    await withStore('readwrite', (store) => store.delete(key));
    savedImageSources.delete(key);
  }
};

const toStoredElement = (designId: string, element: DesignElement): DesignElement => {
  if (element.type !== 'image' || !element.src || isPhotoRef(element.src)) return element;
  return { ...element, src: `${PHOTO_PREFIX}${getPhotoKey(designId, element.id)}` };
};

const toStoredDocument = (designId: string, document: DesignDocument): DesignDocument => ({
  ...document,
  elements: document.elements.map((element) => toStoredElement(designId, element)),
});

const savePhotos = async (designId: string, document: DesignDocument) => {
  const usedKeys = new Set<string>();
  for (const element of document.elements) {
    if (element.type !== 'image' || !element.src) continue;
    if (isPhotoRef(element.src)) {
      usedKeys.add(getRefKey(element.src));
      continue;
    }
    const key = getPhotoKey(designId, element.id);
    usedKeys.add(key);
    if (savedImageSources.get(key) === element.src) continue;
    const blob = await fetch(element.src).then((response) => response.blob());
    await withStore('readwrite', (store) => store.put(blob, key));
    savedImageSources.set(key, element.src);
  }
  const staleKeys = (await getKeysWithPrefix([`${designId}:`])).filter((key) => !usedKeys.has(key));
  await deleteKeys(staleKeys);
};

const restoreElement = async (element: DesignElement): Promise<DesignElement> => {
  if (element.type !== 'image' || !isPhotoRef(element.src)) return element;
  const key = getRefKey(element.src);
  const blob = await readBlob(key);
  if (!blob) return element;
  const url = URL.createObjectURL(blob);
  savedImageSources.set(key, url);
  return { ...element, src: url };
};

const restorePhotos = async (document: DesignDocument): Promise<DesignDocument> => ({
  ...document,
  elements: await Promise.all(document.elements.map(restoreElement)),
});

const copyPhotos = async (fromId: string, toId: string, document: DesignDocument): Promise<DesignDocument> => {
  const elements: DesignElement[] = [];
  for (const element of document.elements) {
    if (element.type !== 'image' || !isPhotoRef(element.src) || !getRefKey(element.src).startsWith(`${fromId}:`)) {
      elements.push(element);
      continue;
    }
    const blob = await readBlob(getRefKey(element.src));
    if (!blob) {
      elements.push(element);
      continue;
    }
    const key = getPhotoKey(toId, element.id);
    await withStore('readwrite', (store) => store.put(blob, key));
    elements.push({ ...element, src: `${PHOTO_PREFIX}${key}` });
  }
  return { ...document, elements };
};

const deletePhotos = async (designId: string) => {
  try {
    await deleteKeys(await getKeysWithPrefix([`${designId}:`]));
  } catch {
    return;
  }
};

const isCachedDesign = (value: unknown): value is CachedDesign => {
  if (!value || typeof value !== 'object') return false;
  const cached = value as Partial<CachedDesign>;
  return (
    cached.version === CACHE_VERSION &&
    typeof cached.savedAt === 'number' &&
    Boolean(cached.document) &&
    Array.isArray(cached.document?.elements)
  );
};

const readCache = (uid: string, id: string) => {
  try {
    const raw = localStorage.getItem(getCacheKey(uid, id));
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isCachedDesign(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

const writeCache = (uid: string, id: string, { title, isDirty, remoteRevision, document }: CacheInput) => {
  const cached: CachedDesign = {
    version: CACHE_VERSION,
    savedAt: Date.now(),
    isDirty,
    remoteRevision,
    title,
    document: toStoredDocument(id, document),
  };
  localStorage.setItem(getCacheKey(uid, id), JSON.stringify(cached));
  return cached;
};

const markCacheSynced = (uid: string, id: string, remoteRevision: string) => {
  const cached = readCache(uid, id);
  if (!cached) return;
  localStorage.setItem(getCacheKey(uid, id), JSON.stringify({ ...cached, isDirty: false, remoteRevision }));
};

const removeCache = (uid: string, id: string) => {
  try {
    localStorage.removeItem(getCacheKey(uid, id));
  } catch {
    return;
  }
};

const listCached = (uid: string) => {
  const prefix = `${KEY_PREFIX}${uid}:design:`;
  const result: { id: string; cached: CachedDesign }[] = [];
  try {
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (!key?.startsWith(prefix)) continue;
      const id = key.slice(prefix.length);
      const cached = readCache(uid, id);
      if (cached) result.push({ id, cached });
    }
  } catch {
    return result;
  }
  return result;
};

const getLegacyKey = (template: TemplateId, format: Format) => `${LEGACY_STORAGE_PREFIX}${template}:${format}`;

const getLegacyImagePrefixes = (template: TemplateId, format: Format) => {
  return template === 'cover' ? [`${template}:${format}:`, `${format}:`] : [`${template}:${format}:`];
};

const isLegacyDesign = (value: unknown, template: TemplateId, format: Format): value is LegacyDesign => {
  if (!value || typeof value !== 'object') return false;
  const stored = value as Partial<LegacyDesign>;
  return (
    stored.version === LEGACY_VERSION &&
    (stored.document?.template ?? 'cover') === template &&
    stored.document?.format === format &&
    Array.isArray(stored.document?.elements)
  );
};

const restoreLegacyElement = async (element: DesignElement): Promise<DesignElement> => {
  if (element.type !== 'image' || !element.src.startsWith(LEGACY_IMAGE_PREFIX)) return element;
  const blob = await readBlob(element.src.slice(LEGACY_IMAGE_PREFIX.length));
  return { ...element, src: blob ? URL.createObjectURL(blob) : '' };
};

const loadLegacy = async (template: TemplateId, format: Format): Promise<DesignDocument | null> => {
  try {
    const raw = localStorage.getItem(getLegacyKey(template, format));
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isLegacyDesign(parsed, template, format)) return null;
    const elements = await Promise.all(parsed.document.elements.map(restoreLegacyElement));
    return { ...parsed.document, template, elements };
  } catch {
    return null;
  }
};

const clearLegacy = async (template: TemplateId, format: Format) => {
  try {
    localStorage.removeItem(getLegacyKey(template, format));
    await deleteKeys(await getKeysWithPrefix(getLegacyImagePrefixes(template, format)));
  } catch {
    return;
  }
};

const designStorageUtils = {
  isPhotoRef,
  toStoredDocument,
  savePhotos,
  restorePhotos,
  copyPhotos,
  deletePhotos,
  readCache,
  writeCache,
  markCacheSynced,
  removeCache,
  listCached,
  loadLegacy,
  clearLegacy,
};

export { designStorageUtils, type CachedDesign };
