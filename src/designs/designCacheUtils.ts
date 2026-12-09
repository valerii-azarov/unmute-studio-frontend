import type { DesignDocument } from '../design/types';
import { photoRefUtils } from './photoRefUtils';

const KEY_PREFIX = 'unmute-studio:';
const CACHE_VERSION = 2;

type CachedDesign = {
  version: number;
  savedAt: number;
  isDirty: boolean;
  remoteRevision: string | null;
  title: string;
  document: DesignDocument;
};

type CacheInput = Pick<CachedDesign, 'title' | 'isDirty' | 'remoteRevision' | 'document'>;

type CachedEntry = {
  id: string;
  cached: CachedDesign;
};

const getPrefix = (uid: string) => `${KEY_PREFIX}${uid}:design:`;

const getKey = (uid: string, id: string) => `${getPrefix(uid)}${id}`;

const isCachedDesign = (value: unknown): value is CachedDesign => {
  if (!value || typeof value !== 'object') return false;

  const cached = value as Partial<CachedDesign>;
  return (
    cached.version === CACHE_VERSION && typeof cached.savedAt === 'number' && Array.isArray(cached.document?.elements)
  );
};

const read = (uid: string, id: string) => {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(getKey(uid, id)) ?? 'null');
    return isCachedDesign(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

const write = (uid: string, id: string, { title, isDirty, remoteRevision, document }: CacheInput) => {
  const cached: CachedDesign = {
    version: CACHE_VERSION,
    savedAt: Date.now(),
    isDirty,
    remoteRevision,
    title,
    document: photoRefUtils.toStoredDocument(id, document),
  };
  localStorage.setItem(getKey(uid, id), JSON.stringify(cached));
  return cached;
};

const hasNewerEdits = (cached: CachedDesign, remoteUpdatedAt: number | null | undefined) => {
  return cached.isDirty && cached.savedAt > (remoteUpdatedAt ?? 0);
};

const markSynced = (uid: string, id: string, remoteRevision: string) => {
  const cached = read(uid, id);
  if (cached) localStorage.setItem(getKey(uid, id), JSON.stringify({ ...cached, isDirty: false, remoteRevision }));
};

const remove = (uid: string, id: string) => {
  try {
    localStorage.removeItem(getKey(uid, id));
  } catch {
    return;
  }
};

const list = (uid: string) => {
  const prefix = getPrefix(uid);
  const entries: CachedEntry[] = [];
  try {
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      const cached = key?.startsWith(prefix) ? read(uid, key.slice(prefix.length)) : null;
      if (key && cached) entries.push({ id: key.slice(prefix.length), cached });
    }
  } catch {
    return entries;
  }
  return entries;
};

const designCacheUtils = {
  read,
  write,
  markSynced,
  remove,
  list,
  hasNewerEdits,
};

export { designCacheUtils, type CachedDesign, type CachedEntry };
