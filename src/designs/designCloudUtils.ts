import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  type DocumentData,
} from 'firebase/firestore/lite';
import { isFormat, isTemplateId, isTheme } from '../content/ids';
import type { Format, TemplateId } from '../content/types';
import type { DesignDocument, DesignRecord, DesignSummary } from '../design/types';
import { firestore } from '../firebase/firestore';

const SCHEMA_VERSION = 1;
const REMOTE_TIMEOUT_MS = 5000;
const NETWORK_CODES = ['unavailable', 'deadline-exceeded'];
const FETCH_FAILURE_PATTERN = /failed to fetch|load failed|networkerror|network request failed/i;

type CreateInput = {
  title: string;
  document: DesignDocument;
  preview: string | null;
  revision: string;
};

type UpdateInput = {
  document: DesignDocument;
  preview?: string | null;
  revision: string;
};

const getDatabase = () => {
  if (!firestore.database) throw new Error('Firestore is not configured');
  return firestore.database;
};

const getDesignsCollection = (uid: string) => collection(getDatabase(), 'users', uid, 'designs');

const getDesignRef = (uid: string, id: string) => doc(getDatabase(), 'users', uid, 'designs', id);

const createDesignId = (uid: string) => doc(getDesignsCollection(uid)).id;

const createRevision = () => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
};

const toMillis = (value: unknown) => (value instanceof Timestamp ? value.toMillis() : null);

const isStoredDocument = (value: unknown, template: TemplateId, format: Format): value is DesignDocument => {
  if (!value || typeof value !== 'object') return false;

  const stored = value as Partial<DesignDocument>;
  return (
    Array.isArray(stored.elements) &&
    typeof stored.background === 'string' &&
    stored.template === template &&
    stored.format === format
  );
};

const parseDocument = (content: unknown, template: TemplateId, format: Format): DesignDocument | null => {
  if (typeof content !== 'string') return null;

  try {
    const parsed: unknown = JSON.parse(content);
    return isStoredDocument(parsed, template, format) ? parsed : null;
  } catch {
    return null;
  }
};

const toSummary = (id: string, data: DocumentData): DesignSummary | null => {
  if (!isTemplateId(data.template) || !isFormat(data.format)) return null;

  return {
    id,
    title: typeof data.title === 'string' ? data.title : '',
    template: data.template,
    format: data.format,
    theme: isTheme(data.theme) ? data.theme : 'dark',
    preview: typeof data.preview === 'string' ? data.preview : null,
    createdAt: toMillis(data.createdAt),
    updatedAt: toMillis(data.updatedAt),
  };
};

const toRecord = (id: string, data: DocumentData): DesignRecord | null => {
  const summary = toSummary(id, data);
  if (!summary || data.schemaVersion !== SCHEMA_VERSION) return null;

  const document = parseDocument(data.content, summary.template, summary.format);
  if (!document) return null;

  return { ...summary, revision: typeof data.revision === 'string' ? data.revision : '', document };
};

const toContentFields = (document: DesignDocument) => ({
  template: document.template,
  format: document.format,
  theme: document.theme,
  schemaVersion: SCHEMA_VERSION,
  content: JSON.stringify(document),
});

const listDesigns = async (uid: string) => {
  const snapshot = await getDocs(query(getDesignsCollection(uid), orderBy('updatedAt', 'desc')));
  return snapshot.docs.flatMap((item) => toSummary(item.id, item.data()) ?? []);
};

const getDesign = async (uid: string, id: string) => {
  const snapshot = await getDoc(getDesignRef(uid, id));
  if (!snapshot.exists()) return null;
  return toRecord(snapshot.id, snapshot.data());
};

const createDesign = async (uid: string, id: string, { title, document, preview, revision }: CreateInput) => {
  await setDoc(getDesignRef(uid, id), {
    ...toContentFields(document),
    title,
    preview,
    revision,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
};

const updateDesign = async (uid: string, id: string, { document, preview, revision }: UpdateInput) => {
  await updateDoc(getDesignRef(uid, id), {
    ...toContentFields(document),
    ...(preview === undefined ? {} : { preview }),
    revision,
    updatedAt: serverTimestamp(),
  });
};

const renameDesign = async (uid: string, id: string, title: string) => {
  await updateDoc(getDesignRef(uid, id), { title, updatedAt: serverTimestamp() });
};

const deleteDesign = async (uid: string, id: string) => {
  await deleteDoc(getDesignRef(uid, id));
};

const getErrorCode = (error: unknown) => {
  return error && typeof error === 'object' && 'code' in error ? String(error.code) : '';
};

const isFetchFailure = (error: unknown) => {
  const message = error instanceof Error ? error.message : '';
  return getErrorCode(error) === 'unknown' && FETCH_FAILURE_PATTERN.test(message);
};

const isNetworkError = (error: unknown) => {
  return (
    NETWORK_CODES.includes(getErrorCode(error)) ||
    isFetchFailure(error) ||
    (typeof navigator !== 'undefined' && !navigator.onLine)
  );
};

const isNotFound = (error: unknown) => getErrorCode(error) === 'not-found';

const designCloudUtils = {
  isAvailable: () => firestore.database !== null,
  createDesignId,
  createRevision,
  listDesigns,
  getDesign,
  createDesign,
  updateDesign,
  renameDesign,
  deleteDesign,
  isNetworkError,
  isNotFound,
};

export { designCloudUtils, REMOTE_TIMEOUT_MS };
