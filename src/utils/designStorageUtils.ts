import type { Format } from '../content/types';
import type { DesignDocument, DesignElement } from '../design/types';

const STORAGE_PREFIX = 'unmute-studio:free:cover:';
const STORAGE_VERSION = 1;
const IMAGE_PREFIX = 'idb:';
const DB_NAME = 'unmute-studio';
const DB_VERSION = 1;
const IMAGE_STORE = 'images';

type StoredDesign = {
  version: number;
  savedAt: number;
  document: DesignDocument;
};

let databasePromise: Promise<IDBDatabase> | null = null;
const savedImageSources = new Map<string, string>();

const getStorageKey = (format: Format) => `${STORAGE_PREFIX}${format}`;

const getImageKey = (format: Format, id: string) => `${format}:${id}`;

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

const getImageKeys = async (format: Format) => {
  const keys = await withStore('readonly', (store) => store.getAllKeys());
  return keys.map(String).filter((key) => key.startsWith(`${format}:`));
};

const saveImages = async (document: DesignDocument) => {
  const usedKeys = new Set<string>();
  for (const element of document.elements) {
    if (element.type !== 'image' || !element.src) continue;
    const key = getImageKey(document.format, element.id);
    usedKeys.add(key);
    if (savedImageSources.get(key) === element.src) continue;
    const blob = await fetch(element.src).then((response) => response.blob());
    await withStore('readwrite', (store) => store.put(blob, key));
    savedImageSources.set(key, element.src);
  }
  const staleKeys = (await getImageKeys(document.format)).filter((key) => !usedKeys.has(key));
  for (const key of staleKeys) {
    await withStore('readwrite', (store) => store.delete(key));
    savedImageSources.delete(key);
  }
};

const toStoredElement = (format: Format, element: DesignElement): DesignElement => {
  if (element.type !== 'image' || !element.src) return element;
  return { ...element, src: `${IMAGE_PREFIX}${getImageKey(format, element.id)}` };
};

const writeDocument = (document: DesignDocument) => {
  const stored: StoredDesign = {
    version: STORAGE_VERSION,
    savedAt: Date.now(),
    document: {
      ...document,
      elements: document.elements.map((element) => toStoredElement(document.format, element)),
    },
  };
  localStorage.setItem(getStorageKey(document.format), JSON.stringify(stored));
};

const saveDocument = async (document: DesignDocument) => {
  await saveImages(document);
  writeDocument(document);
};

const isStoredDesign = (value: unknown, format: Format): value is StoredDesign => {
  if (!value || typeof value !== 'object') return false;
  const stored = value as Partial<StoredDesign>;
  return (
    stored.version === STORAGE_VERSION &&
    Boolean(stored.document) &&
    stored.document?.format === format &&
    Array.isArray(stored.document?.elements)
  );
};

const restoreImage = async (element: DesignElement): Promise<DesignElement> => {
  if (element.type !== 'image' || !element.src.startsWith(IMAGE_PREFIX)) return element;
  const key = element.src.slice(IMAGE_PREFIX.length);
  try {
    const blob = await withStore<Blob | undefined>('readonly', (store) => store.get(key));
    if (!(blob instanceof Blob)) return { ...element, src: '' };
    const url = URL.createObjectURL(blob);
    savedImageSources.set(key, url);
    return { ...element, src: url };
  } catch {
    return { ...element, src: '' };
  }
};

const loadDocument = async (format: Format): Promise<DesignDocument | null> => {
  try {
    const raw = localStorage.getItem(getStorageKey(format));
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isStoredDesign(parsed, format)) return null;
    const elements = await Promise.all(parsed.document.elements.map(restoreImage));
    return { ...parsed.document, elements };
  } catch {
    return null;
  }
};

const clearDocument = async (format: Format) => {
  try {
    localStorage.removeItem(getStorageKey(format));
  } catch {
    return;
  }
  try {
    const keys = await getImageKeys(format);
    for (const key of keys) {
      await withStore('readwrite', (store) => store.delete(key));
      savedImageSources.delete(key);
    }
  } catch {
    return;
  }
};

const designStorageUtils = {
  saveDocument,
  writeDocument,
  loadDocument,
  clearDocument,
};

export { designStorageUtils };
