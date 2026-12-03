import type { Format, TemplateId } from '../content/types';
import { ui } from '../content/ui';
import type { DesignDocument, DesignRecord, DesignSession, DesignSummary } from '../design/types';
import { designCloudUtils } from './designCloudUtils';
import { designStorageUtils, type CachedDesign } from './designStorageUtils';
import { prefetchUtils } from './prefetchUtils';

const REMOTE_TIMEOUT = 5000;
const TITLE_MAX_LENGTH = 80;
const TEMPLATE_IDS: TemplateId[] = ['cover', 'quote', 'event'];
const FORMAT_IDS: Format[] = ['post', 'story'];

type OpenedDesign = {
  session: DesignSession;
  document: DesignDocument;
};

type RemoteResult = { isReachable: true; record: DesignRecord | null } | { isReachable: false; record: null };

type DesignList = {
  designs: DesignSummary[];
  isOffline: boolean;
};

const withTimeout = <T>(promise: Promise<T>, timeout: number) => {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error('Timeout')), timeout);
    promise.then(
      (value) => {
        window.clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        window.clearTimeout(timer);
        reject(error);
      },
    );
  });
};

const normalizeTitle = (title: string) => title.trim().slice(0, TITLE_MAX_LENGTH);

const createTitle = (template: TemplateId) => {
  const date = new Date().toLocaleDateString('uk-UA', { day: 'numeric', month: 'short' });
  return [ui.freeMode.templates[template], date].join(ui.designs.titleSeparator);
};

const fetchRemote = async (uid: string, id: string): Promise<RemoteResult> => {
  try {
    return { isReachable: true, record: await withTimeout(designCloudUtils.getDesign(uid, id), REMOTE_TIMEOUT) };
  } catch (error) {
    console.error(error);
    return { isReachable: false, record: null };
  }
};

const fromCache = (uid: string, id: string, cached: CachedDesign, title: string): OpenedDesign => ({
  session: {
    uid,
    designId: id,
    title,
    isPersisted: cached.remoteRevision !== null,
    remoteRevision: cached.remoteRevision,
    pendingSync: cached.isDirty,
  },
  document: cached.document,
});

const fromRemote = (uid: string, record: DesignRecord): OpenedDesign => {
  try {
    designStorageUtils.writeCache(uid, record.id, {
      title: record.title,
      isDirty: false,
      remoteRevision: record.revision,
      document: record.document,
    });
  } catch (error) {
    console.error(error);
  }
  return {
    session: {
      uid,
      designId: record.id,
      title: record.title,
      isPersisted: true,
      remoteRevision: record.revision,
      pendingSync: false,
    },
    document: record.document,
  };
};

const chooseVersion = (uid: string, id: string, cached: CachedDesign | null, remote: RemoteResult) => {
  const record = remote.record;
  if (!record) {
    if (!cached) return null;
    if (remote.isReachable && cached.remoteRevision !== null) {
      designStorageUtils.removeCache(uid, id);
      return null;
    }
    return fromCache(uid, id, cached, cached.title);
  }
  if (!cached || !cached.isDirty) return fromRemote(uid, record);
  const isRemoteUnchanged = record.revision === cached.remoteRevision;
  if (isRemoteUnchanged || cached.savedAt > (record.updatedAt ?? 0)) {
    const opened = fromCache(uid, id, cached, record.title);
    return { ...opened, session: { ...opened.session, isPersisted: true, remoteRevision: record.revision } };
  }
  return fromRemote(uid, record);
};

const openDesign = async (uid: string, id: string): Promise<OpenedDesign | null> => {
  const cached = designStorageUtils.readCache(uid, id);
  const remote = await fetchRemote(uid, id);
  const opened = chooseVersion(uid, id, cached, remote);
  if (!opened) return null;
  return { ...opened, document: await designStorageUtils.restorePhotos(opened.document) };
};

const toSummary = (id: string, title: string, document: DesignDocument, preview: string | null): DesignSummary => ({
  id,
  title,
  template: document.template,
  format: document.format,
  theme: document.theme,
  preview,
  createdAt: Date.now(),
  updatedAt: Date.now(),
});

const cachedToSummary = (id: string, cached: CachedDesign): DesignSummary => ({
  ...toSummary(id, cached.title, cached.document, null),
  createdAt: null,
  updatedAt: cached.savedAt,
  isLocalOnly: cached.remoteRevision === null,
});

const sortByUpdated = (designs: DesignSummary[]) => {
  return [...designs].sort((first, second) => (second.updatedAt ?? 0) - (first.updatedAt ?? 0));
};

const listDesigns = async (uid: string): Promise<DesignList> => {
  const cachedList = designStorageUtils.listCached(uid);
  try {
    const remote = await withTimeout(designCloudUtils.listDesigns(uid), REMOTE_TIMEOUT);
    const remoteIds = new Set(remote.map((design) => design.id));
    const cachedById = new Map(cachedList.map((item) => [item.id, item.cached]));
    const merged = remote.map((design) => {
      const cached = cachedById.get(design.id);
      if (!cached?.isDirty || cached.savedAt <= (design.updatedAt ?? 0)) return design;
      return { ...design, theme: cached.document.theme, format: cached.document.format, updatedAt: cached.savedAt };
    });
    const localOnly = cachedList
      .filter((item) => !remoteIds.has(item.id) && item.cached.remoteRevision === null)
      .map((item) => cachedToSummary(item.id, item.cached));
    cachedList
      .filter((item) => !remoteIds.has(item.id) && item.cached.remoteRevision !== null)
      .forEach((item) => designStorageUtils.removeCache(uid, item.id));
    return { designs: sortByUpdated([...merged, ...localOnly]), isOffline: false };
  } catch (error) {
    console.error(error);
    return { designs: sortByUpdated(cachedList.map((item) => cachedToSummary(item.id, item.cached))), isOffline: true };
  }
};

const createDesign = async (uid: string, document: DesignDocument, title?: string) => {
  const id = designCloudUtils.createDesignId(uid);
  const name = normalizeTitle(title ?? '') || createTitle(document.template);
  const revision = designCloudUtils.createRevision();
  await designStorageUtils.savePhotos(id, document);
  const stored = designStorageUtils.toStoredDocument(id, document);
  designStorageUtils.writeCache(uid, id, { title: name, isDirty: true, remoteRevision: null, document: stored });
  const summary = toSummary(id, name, document, null);
  try {
    await withTimeout(
      designCloudUtils.createDesign(uid, id, { title: name, document: stored, preview: null, revision }),
      REMOTE_TIMEOUT,
    );
    designStorageUtils.markCacheSynced(uid, id, revision);
    return summary;
  } catch (error) {
    if (!designCloudUtils.isNetworkError(error) && !(error instanceof Error && error.message === 'Timeout')) {
      designStorageUtils.removeCache(uid, id);
      await designStorageUtils.deletePhotos(id);
      throw error;
    }
    return { ...summary, isLocalOnly: true };
  }
};

const migrateLegacyDesigns = async (uid: string) => {
  for (const template of TEMPLATE_IDS) {
    for (const format of FORMAT_IDS) {
      const legacy = await designStorageUtils.loadLegacy(template, format);
      if (!legacy) continue;
      try {
        await createDesign(uid, legacy);
        await designStorageUtils.clearLegacy(template, format);
      } catch (error) {
        console.error(error);
      }
    }
  }
};

const renameDesign = async (uid: string, id: string, title: string) => {
  const name = normalizeTitle(title);
  if (!name) throw new Error('Title is empty');
  await designCloudUtils.renameDesign(uid, id, name);
  const cached = designStorageUtils.readCache(uid, id);
  if (cached) designStorageUtils.writeCache(uid, id, { ...cached, title: name });
  return name;
};

const duplicateDesign = async (uid: string, id: string) => {
  const cached = designStorageUtils.readCache(uid, id);
  const record = cached?.remoteRevision === null ? null : await designCloudUtils.getDesign(uid, id);
  const isCacheNewer = Boolean(cached?.isDirty && cached.savedAt > (record?.updatedAt ?? 0));
  const source = isCacheNewer && cached ? cached.document : record?.document;
  if (!source) throw new Error('Design not found');
  const sourceTitle = record?.title ?? cached?.title ?? '';
  const preview = record?.preview ?? null;
  const newId = designCloudUtils.createDesignId(uid);
  const document = await designStorageUtils.copyPhotos(id, newId, source);
  const title = normalizeTitle(
    `${sourceTitle.slice(0, TITLE_MAX_LENGTH - ui.designs.copySuffix.length)}${ui.designs.copySuffix}`,
  );
  const revision = designCloudUtils.createRevision();
  await designCloudUtils.createDesign(uid, newId, { title, document, preview, revision });
  designStorageUtils.writeCache(uid, newId, { title, isDirty: false, remoteRevision: revision, document });
  return toSummary(newId, title, document, preview);
};

const deleteDesign = async (uid: string, id: string) => {
  const cached = designStorageUtils.readCache(uid, id);
  if (!cached || cached.remoteRevision !== null) await designCloudUtils.deleteDesign(uid, id);
  designStorageUtils.removeCache(uid, id);
  await designStorageUtils.deletePhotos(id);
};

const prefetchDesign = (uid: string, id: string) => {
  const promise = openDesign(uid, id).catch((error: unknown) => {
    console.error(error);
    return null;
  });
  return prefetchUtils.remember(prefetchUtils.designKey(id), promise);
};

const takePrefetched = (id: string) => prefetchUtils.take<OpenedDesign | null>(prefetchUtils.designKey(id));

const designLibraryUtils = {
  openDesign,
  prefetchDesign,
  takePrefetched,
  listDesigns,
  migrateLegacyDesigns,
  createDesign,
  renameDesign,
  duplicateDesign,
  deleteDesign,
};

export { designLibraryUtils, type OpenedDesign };
