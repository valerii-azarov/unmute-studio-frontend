import { elementFactory } from '../design/elementFactory';
import { storageUtils } from '../utils/storageUtils';
import { photoLutUtils, type LutTable } from './photoLutUtils';

type SavedLut = {
  id: string;
  name: string;
};

const INDEX_KEY = 'unmute-studio:photo-luts';
const MAX_LUTS = 8;
const MAX_NAME_LENGTH = 40;

const getDataKey = (id: string) => `unmute-studio:photo-lut:${id}`;

const tables = new Map<string, LutTable | null>();
const listeners = new Set<() => void>();
let savedLuts: SavedLut[] | null = null;

const isSavedLut = (value: unknown): value is SavedLut => {
  if (typeof value !== 'object' || value === null) return false;

  return 'id' in value && typeof value.id === 'string' && 'name' in value && typeof value.name === 'string';
};

const readIndex = () => {
  const stored = storageUtils.readJson(localStorage, INDEX_KEY);
  return Array.isArray(stored) ? stored.filter(isSavedLut) : [];
};

const list = () => {
  savedLuts ??= readIndex();
  return savedLuts;
};

const writeIndex = (next: SavedLut[]) => {
  storageUtils.writeItem(localStorage, INDEX_KEY, JSON.stringify(next));
  savedLuts = next;
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const get = (id: string) => {
  if (tables.has(id)) return tables.get(id) ?? null;

  const code = storageUtils.readItem(localStorage, getDataKey(id));
  const table = code ? photoLutUtils.decode(code) : null;
  tables.set(id, table);
  return table;
};

const save = (name: string, table: LutTable): SavedLut | null => {
  if (list().length >= MAX_LUTS) return null;

  const saved = { id: elementFactory.createId(), name: name.trim().slice(0, MAX_NAME_LENGTH) };
  try {
    localStorage.setItem(getDataKey(saved.id), photoLutUtils.encode(table));
  } catch {
    return null;
  }
  tables.set(saved.id, table);
  writeIndex([...list(), saved]);
  return saved;
};

const remove = (id: string) => {
  storageUtils.removeItem(localStorage, getDataKey(id));
  tables.delete(id);
  writeIndex(list().filter((lut) => lut.id !== id));
};

const photoLutStore = {
  MAX_LUTS,
  list,
  subscribe,
  get,
  save,
  remove,
};

export type { SavedLut };
export { photoLutStore };
