import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  type DocumentData,
} from 'firebase/firestore/lite';
import { isFormat, isTheme } from '../content/ids';
import { photoDropUtils } from '../design/photoDropUtils';
import type { DesignDocument, DesignElement, UserTemplate } from '../design/types';
import { firestore } from '../firebase/firestore';
import { asyncUtils } from '../utils/asyncUtils';
import { REMOTE_TIMEOUT_MS } from './designCloudUtils';

const SCHEMA_VERSION = 1;

type SaveInput = {
  title: string;
  document: DesignDocument;
  preview: string | null;
};

const getDatabase = () => {
  if (!firestore.database) throw new Error('Firestore is not configured');
  return firestore.database;
};

const getTemplatesCollection = (uid: string) => collection(getDatabase(), 'users', uid, 'templates');

const toEmptyFrame = (element: DesignElement): DesignElement => {
  if (element.type === 'text' && element.photoFill) return { ...element, photoFill: undefined };
  if (element.type !== 'image' || !element.src) return element;
  return { ...element, ...photoDropUtils.EMPTY_PHOTO, isFrame: true };
};

const createTemplateDocument = (document: DesignDocument): DesignDocument => {
  return { ...document, elements: document.elements.map(toEmptyFrame) };
};

const isStoredDocument = (value: unknown): value is DesignDocument => {
  return typeof value === 'object' && value !== null && 'elements' in value && Array.isArray(value.elements);
};

const parseDocument = (content: unknown): DesignDocument | null => {
  if (typeof content !== 'string') return null;

  try {
    const parsed: unknown = JSON.parse(content);
    return isStoredDocument(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

const toTemplate = (id: string, data: DocumentData): UserTemplate | null => {
  const document = parseDocument(data.content);
  if (!document || data.schemaVersion !== SCHEMA_VERSION || !isFormat(data.format)) return null;

  return {
    id,
    title: typeof data.title === 'string' ? data.title : '',
    format: data.format,
    theme: isTheme(data.theme) ? data.theme : 'dark',
    preview: typeof data.preview === 'string' ? data.preview : null,
    createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : null,
    document,
  };
};

const list = async (uid: string) => {
  const snapshot = await getDocs(query(getTemplatesCollection(uid), orderBy('createdAt', 'desc')));
  return snapshot.docs.flatMap((item) => toTemplate(item.id, item.data()) ?? []);
};

const save = async (uid: string, { title, document, preview }: SaveInput): Promise<UserTemplate> => {
  const ref = doc(getTemplatesCollection(uid));
  const stored = createTemplateDocument(document);
  const write = setDoc(ref, {
    title,
    format: stored.format,
    theme: stored.theme,
    schemaVersion: SCHEMA_VERSION,
    content: JSON.stringify(stored),
    preview,
    createdAt: serverTimestamp(),
  });
  await asyncUtils.withTimeout(write, REMOTE_TIMEOUT_MS);
  return {
    id: ref.id,
    title,
    format: stored.format,
    theme: stored.theme,
    preview,
    createdAt: Date.now(),
    document: stored,
  };
};

const remove = async (uid: string, id: string) => {
  await deleteDoc(doc(getTemplatesCollection(uid), id));
};

const userTemplateUtils = {
  list,
  save,
  remove,
};

export { userTemplateUtils };
