const readItem = (storage: Storage, key: string) => {
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
};

const readJson = (storage: Storage, key: string): unknown => {
  try {
    return JSON.parse(storage.getItem(key) ?? 'null');
  } catch {
    return null;
  }
};

const writeItem = (storage: Storage, key: string, value: string) => {
  try {
    storage.setItem(key, value);
  } catch (error) {
    console.error(error);
  }
};

const removeItem = (storage: Storage, key: string) => {
  try {
    storage.removeItem(key);
  } catch (error) {
    console.error(error);
  }
};

const storageUtils = {
  readItem,
  readJson,
  writeItem,
  removeItem,
};

export { storageUtils };
