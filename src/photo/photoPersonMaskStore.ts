import { backgroundRemovalUtils } from '../ai/backgroundRemovalUtils';

type PersonMaskStatus = 'idle' | 'loading' | 'ready' | 'none' | 'error';

type PersonMaskEntry = {
  status: PersonMaskStatus;
  mask: HTMLCanvasElement | null;
};

const entries = new Map<string, PersonMaskEntry>();
const listeners = new Set<() => void>();
let version = 0;

const setEntry = (key: string, entry: PersonMaskEntry) => {
  entries.set(key, entry);
  version += 1;
  listeners.forEach((listener) => listener());
};

const request = (image: HTMLImageElement) => {
  const key = image.src;
  const current = entries.get(key);
  if (current && current.status !== 'error') return;

  setEntry(key, { status: 'loading', mask: null });
  backgroundRemovalUtils
    .segmentPerson(image)
    .then((mask) => setEntry(key, { status: mask ? 'ready' : 'none', mask }))
    .catch(() => setEntry(key, { status: 'error', mask: null }));
};

const getStatus = (image: HTMLImageElement | null): PersonMaskStatus =>
  (image && entries.get(image.src)?.status) || 'idle';

const getMask = (image: HTMLImageElement) => entries.get(image.src)?.mask ?? null;

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const photoPersonMaskStore = {
  request,
  getStatus,
  getMask,
  subscribe,
  getVersion: () => version,
};

export type { PersonMaskStatus };
export { photoPersonMaskStore };
