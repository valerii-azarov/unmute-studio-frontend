import { FORMAT_IDS, TEMPLATE_IDS } from '../content/ids';
import { TITLE_MAX_LENGTH } from '../content/limits';
import { LOCALE } from '../content/locale';
import type { TemplateId } from '../content/types';
import { ui } from '../content/ui';
import type { DesignDocument, DesignSummary } from '../design/types';
import { asyncUtils } from '../utils/asyncUtils';
import { designCacheUtils, type CachedDesign, type CachedEntry } from './designCacheUtils';
import { designCloudUtils, REMOTE_TIMEOUT_MS } from './designCloudUtils';
import { designPhotoUtils } from './designPhotoUtils';
import { legacyDesignUtils } from './legacyDesignUtils';
import { photoRefUtils } from './photoRefUtils';

type DesignList = {
  designs: DesignSummary[];
  isOffline: boolean;
};

type CreateInput = {
  uid: string;
  document: DesignDocument;
  title?: string;
  isCloudAllowed: boolean;
};

const normalizeTitle = (title: string) => title.trim().slice(0, TITLE_MAX_LENGTH);

const createTitle = (template: TemplateId) => {
  const date = new Date().toLocaleDateString(LOCALE, { day: 'numeric', month: 'short' });
  return [ui.freeMode.templates[template], date].join(ui.designs.titleSeparator);
};

const createCopyTitle = (title: string) => {
  const { copySuffix } = ui.designs;
  return normalizeTitle(`${title.slice(0, TITLE_MAX_LENGTH - copySuffix.length)}${copySuffix}`);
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

const cachedToSummary = ({ id, cached }: CachedEntry): DesignSummary => ({
  ...toSummary(id, cached.title, cached.document, null),
  createdAt: null,
  updatedAt: cached.savedAt,
  isLocalOnly: cached.remoteRevision === null,
});

const isLocalOnly = (entry: CachedEntry) => entry.cached.remoteRevision === null;

const applyCachedEdits = (design: DesignSummary, cached: CachedDesign | undefined): DesignSummary => {
  if (!cached || !designCacheUtils.hasNewerEdits(cached, design.updatedAt)) return design;
  const { theme, format } = cached.document;
  return { ...design, theme, format, updatedAt: cached.savedAt };
};

const sortByUpdated = (designs: DesignSummary[]) => {
  return [...designs].sort((first, second) => (second.updatedAt ?? 0) - (first.updatedAt ?? 0));
};

const mergeWithCache = (uid: string, remote: DesignSummary[], cachedList: CachedEntry[]) => {
  const remoteIds = new Set(remote.map((design) => design.id));
  const cachedById = new Map(cachedList.map((entry) => [entry.id, entry.cached]));
  const missing = cachedList.filter((entry) => !remoteIds.has(entry.id));
  missing.filter((entry) => !isLocalOnly(entry)).forEach((entry) => designCacheUtils.remove(uid, entry.id));
  const synced = remote.map((design) => applyCachedEdits(design, cachedById.get(design.id)));
  const localOnly = missing.filter(isLocalOnly).map(cachedToSummary);
  return sortByUpdated([...synced, ...localOnly]);
};

const list = async (uid: string): Promise<DesignList> => {
  const cachedList = designCacheUtils.list(uid);
  try {
    const remote = await asyncUtils.withTimeout(designCloudUtils.listDesigns(uid), REMOTE_TIMEOUT_MS);
    return { designs: mergeWithCache(uid, remote, cachedList), isOffline: false };
  } catch (error) {
    console.error(error);
    return { designs: sortByUpdated(cachedList.map(cachedToSummary)), isOffline: true };
  }
};

const isOfflineError = (error: unknown) => designCloudUtils.isNetworkError(error) || asyncUtils.isTimeout(error);

const saveLocally = async (uid: string, id: string, title: string, document: DesignDocument) => {
  await designPhotoUtils.savePhotos(id, document);
  const stored = photoRefUtils.toStoredDocument(id, document);
  designCacheUtils.write(uid, id, { title, isDirty: true, remoteRevision: null, document: stored });
  return stored;
};

const discardLocal = async (uid: string, id: string) => {
  designCacheUtils.remove(uid, id);
  await designPhotoUtils.deletePhotos(id);
};

const create = async ({ uid, document, title, isCloudAllowed }: CreateInput) => {
  const id = designCloudUtils.createDesignId(uid);
  const name = normalizeTitle(title ?? '') || createTitle(document.template);
  const revision = designCloudUtils.createRevision();
  const stored = await saveLocally(uid, id, name, document);
  const summary = toSummary(id, name, document, null);
  if (!isCloudAllowed) return { ...summary, isLocalOnly: true };

  try {
    const remote = designCloudUtils.createDesign(uid, id, { title: name, document: stored, preview: null, revision });
    await asyncUtils.withTimeout(remote, REMOTE_TIMEOUT_MS);
    designCacheUtils.markSynced(uid, id, revision);
    return summary;
  } catch (error) {
    if (isOfflineError(error)) return { ...summary, isLocalOnly: true };

    await discardLocal(uid, id);
    throw error;
  }
};

const migrateLegacy = async (uid: string) => {
  for (const template of TEMPLATE_IDS) {
    for (const format of FORMAT_IDS) {
      const legacy = await legacyDesignUtils.load(template, format);
      if (!legacy) continue;

      try {
        await create({ uid, document: legacy, isCloudAllowed: false });
        await legacyDesignUtils.clear(template, format);
      } catch (error) {
        console.error(error);
      }
    }
  }
};

const rename = async (uid: string, id: string, title: string) => {
  const name = normalizeTitle(title);
  if (!name) throw new Error('Title is empty');
  await designCloudUtils.renameDesign(uid, id, name);
  const cached = designCacheUtils.read(uid, id);
  if (cached) designCacheUtils.write(uid, id, { ...cached, title: name });
  return name;
};

const readNewestSource = async (uid: string, id: string) => {
  const cached = designCacheUtils.read(uid, id);
  const record = cached?.remoteRevision === null ? null : await designCloudUtils.getDesign(uid, id);
  const isCacheNewer = Boolean(cached && designCacheUtils.hasNewerEdits(cached, record?.updatedAt));
  const document = isCacheNewer ? cached?.document : record?.document;
  if (!document) throw new Error('Design not found');

  return { document, title: record?.title ?? cached?.title ?? '', preview: record?.preview ?? null };
};

const duplicate = async (uid: string, id: string, isCloudAllowed: boolean) => {
  const source = await readNewestSource(uid, id);
  const title = createCopyTitle(source.title);
  const preview = source.preview;
  const newId = designCloudUtils.createDesignId(uid);
  const document = await designPhotoUtils.copyPhotos(id, newId, source.document);
  const summary = toSummary(newId, title, document, preview);
  if (!isCloudAllowed) {
    designCacheUtils.write(uid, newId, { title, isDirty: true, remoteRevision: null, document });
    return { ...summary, isLocalOnly: true };
  }

  const revision = designCloudUtils.createRevision();
  await designCloudUtils.createDesign(uid, newId, { title, document, preview, revision });
  designCacheUtils.write(uid, newId, { title, isDirty: false, remoteRevision: revision, document });
  return summary;
};

const remove = async (uid: string, id: string) => {
  const cached = designCacheUtils.read(uid, id);
  if (!cached || cached.remoteRevision !== null) await designCloudUtils.deleteDesign(uid, id);
  designCacheUtils.remove(uid, id);
  await designPhotoUtils.deletePhotos(id);
};

const designLibraryUtils = {
  sortByUpdated,
  list,
  create,
  migrateLegacy,
  rename,
  duplicate,
  remove,
};

export { designLibraryUtils, type DesignList };
