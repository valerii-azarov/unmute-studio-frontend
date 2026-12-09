import type { DesignDocument, DesignRecord, DesignSession } from '../design/types';
import { asyncUtils } from '../utils/asyncUtils';
import { prefetchUtils } from '../utils/prefetchUtils';
import { designCacheUtils, type CachedDesign } from './designCacheUtils';
import { designCloudUtils, REMOTE_TIMEOUT_MS } from './designCloudUtils';
import { designPhotoUtils } from './designPhotoUtils';

type OpenedDesign = {
  session: DesignSession;
  document: DesignDocument;
};

type RemoteResult = { isReachable: true; record: DesignRecord | null } | { isReachable: false; record: null };

const fetchRemote = async (uid: string, id: string): Promise<RemoteResult> => {
  try {
    return {
      isReachable: true,
      record: await asyncUtils.withTimeout(designCloudUtils.getDesign(uid, id), REMOTE_TIMEOUT_MS),
    };
  } catch (error) {
    console.error(error);
    return { isReachable: false, record: null };
  }
};

const fromCache = (uid: string, id: string, cached: CachedDesign, record: DesignRecord | null = null): OpenedDesign => {
  const session: DesignSession = {
    uid,
    designId: id,
    title: record?.title ?? cached.title,
    isPersisted: record !== null || cached.remoteRevision !== null,
    remoteRevision: record?.revision ?? cached.remoteRevision,
    pendingSync: cached.isDirty,
  };
  return { session, document: cached.document };
};

const cacheRemote = (uid: string, record: DesignRecord) => {
  try {
    designCacheUtils.write(uid, record.id, {
      title: record.title,
      isDirty: false,
      remoteRevision: record.revision,
      document: record.document,
    });
  } catch (error) {
    console.error(error);
  }
};

const fromRemote = (uid: string, record: DesignRecord): OpenedDesign => {
  cacheRemote(uid, record);

  const session: DesignSession = {
    uid,
    designId: record.id,
    title: record.title,
    isPersisted: true,
    remoteRevision: record.revision,
    pendingSync: record.preview === null,
  };
  return { session, document: record.document };
};

const isDeletedElsewhere = (remote: RemoteResult, cached: CachedDesign) => {
  return remote.isReachable && cached.remoteRevision !== null;
};

const prefersCache = (cached: CachedDesign, record: DesignRecord) => {
  const isRemoteUnchanged = record.revision === cached.remoteRevision;
  return cached.isDirty && (isRemoteUnchanged || designCacheUtils.hasNewerEdits(cached, record.updatedAt));
};

const chooseVersion = (uid: string, id: string, cached: CachedDesign | null, remote: RemoteResult) => {
  const { record } = remote;
  if (record && cached && prefersCache(cached, record)) return fromCache(uid, id, cached, record);
  if (record) return fromRemote(uid, record);
  if (!cached) return null;
  if (!isDeletedElsewhere(remote, cached)) return fromCache(uid, id, cached);

  designCacheUtils.remove(uid, id);
  return null;
};

const open = async (uid: string, id: string): Promise<OpenedDesign | null> => {
  const cached = designCacheUtils.read(uid, id);
  const opened = chooseVersion(uid, id, cached, await fetchRemote(uid, id));
  if (!opened) return null;

  return { ...opened, document: await designPhotoUtils.restorePhotos(opened.document) };
};

const prefetch = (uid: string, id: string) => {
  const promise = open(uid, id).catch((error: unknown) => {
    console.error(error);
    return null;
  });
  return prefetchUtils.remember(prefetchUtils.designKey(id), promise);
};

const takePrefetched = (id: string) => prefetchUtils.take<OpenedDesign | null>(prefetchUtils.designKey(id));

const openDesignUtils = {
  open,
  prefetch,
  takePrefetched,
};

export { openDesignUtils, type OpenedDesign };
