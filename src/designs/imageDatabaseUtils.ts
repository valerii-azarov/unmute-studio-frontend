const DB_NAME = 'unmute-studio';
const DB_VERSION = 1;
const IMAGE_STORE = 'images';

let databasePromise: Promise<IDBDatabase> | null = null;

const requestToPromise = <T>(request: IDBRequest<T>) => {
  return new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

const openDatabase = () => {
  databasePromise ??= new Promise<IDBDatabase>((resolve, reject) => {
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

const readBlob = async (key: string) => {
  try {
    const blob = await withStore<Blob | undefined>('readonly', (store) => store.get(key));
    return blob instanceof Blob ? blob : null;
  } catch {
    return null;
  }
};

const writeBlob = (key: string, blob: Blob) => withStore('readwrite', (store) => store.put(blob, key));

const listKeys = async (prefixes: string[]) => {
  const keys = await withStore('readonly', (store) => store.getAllKeys());
  return keys.map(String).filter((key) => prefixes.some((prefix) => key.startsWith(prefix)));
};

const deleteKeys = async (keys: string[]) => {
  for (const key of keys) await withStore('readwrite', (store) => store.delete(key));
};

const imageDatabaseUtils = {
  readBlob,
  writeBlob,
  listKeys,
  deleteKeys,
};

export { imageDatabaseUtils };
