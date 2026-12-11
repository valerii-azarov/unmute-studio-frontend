import { useCallback, useEffect, useState } from 'react';
import type { Format, TemplateId, Theme } from '../content/types';
import { buildTemplateDocument, getDefaultValues } from '../design/templates/templateBuilders';
import type { DesignDocument, DesignSummary } from '../design/types';
import { designLibraryUtils, type DesignList } from '../designs/designLibraryUtils';
import { openDesignUtils } from '../designs/openDesignUtils';
import { fontUtils } from '../utils/fontUtils';
import { useAuth } from './useAuth';
import { usePlanAccess } from './usePlanAccess';

type DesignsStatus = 'loading' | 'ready' | 'offline';

type CreateOptions = {
  template: TemplateId;
  format: Format;
  theme?: Theme;
  title?: string;
};

const migrations = new Map<string, Promise<void>>();
const listCache = new Map<string, DesignSummary[]>();

const loadDesigns = async (uid: string) => {
  if (!migrations.has(uid)) {
    const migration = fontUtils
      .loadFonts()
      .then(() => designLibraryUtils.migrateLegacy(uid))
      .catch((error: unknown) => console.error(error));
    migrations.set(uid, migration);
  }
  await migrations.get(uid);
  return designLibraryUtils.list(uid);
};

const useDesigns = () => {
  const { user } = useAuth();
  const uid = user?.uid ?? null;
  const isCloudAllowed = usePlanAccess().cloudAccess === 'allowed';
  const [designs, setDesigns] = useState<DesignSummary[]>(() => (uid ? (listCache.get(uid) ?? []) : []));
  const [status, setStatus] = useState<DesignsStatus>(() => (uid && listCache.has(uid) ? 'ready' : 'loading'));

  useEffect(() => {
    if (uid && status !== 'loading') listCache.set(uid, designs);
  }, [uid, designs, status]);

  const requireUid = useCallback(() => {
    if (!uid) throw new Error('User is not signed in');
    return uid;
  }, [uid]);

  const applyList = useCallback((list: DesignList) => {
    setDesigns(list.designs);
    setStatus(list.isOffline ? 'offline' : 'ready');
  }, []);

  const addDesign = useCallback((design: DesignSummary) => {
    setDesigns((current) => designLibraryUtils.sortByUpdated([design, ...current]));
  }, []);

  const refresh = useCallback(async () => {
    if (!uid) return;

    setStatus('loading');
    applyList(await loadDesigns(uid));
  }, [uid, applyList]);

  useEffect(() => {
    if (!uid) return;

    let isActive = true;
    loadDesigns(uid).then((list) => {
      if (isActive) applyList(list);
    });
    return () => {
      isActive = false;
    };
  }, [uid, applyList]);

  const create = useCallback(
    async ({ template, format, theme = 'dark', title }: CreateOptions) => {
      const owner = requireUid();
      await fontUtils.loadFonts();
      const values = getDefaultValues(template);
      const document = buildTemplateDocument(template, { values, format, theme, photo: null });
      const created = await designLibraryUtils.create({ uid: owner, document, title, isCloudAllowed });
      addDesign(created);
      return created;
    },
    [requireUid, addDesign, isCloudAllowed],
  );

  const createFromDocument = useCallback(
    async (document: DesignDocument, title: string) => {
      const created = await designLibraryUtils.create({ uid: requireUid(), document, title, isCloudAllowed });
      addDesign(created);
      return created;
    },
    [requireUid, addDesign, isCloudAllowed],
  );

  const open = useCallback((id: string) => openDesignUtils.open(requireUid(), id), [requireUid]);

  const rename = useCallback(
    async (id: string, title: string) => {
      const name = await designLibraryUtils.rename(requireUid(), id, title);
      const withNewTitle = (design: DesignSummary) => ({ ...design, title: name, updatedAt: Date.now() });
      setDesigns((current) =>
        designLibraryUtils.sortByUpdated(current.map((design) => (design.id === id ? withNewTitle(design) : design))),
      );
    },
    [requireUid],
  );

  const duplicate = useCallback(
    async (id: string) => {
      const copy = await designLibraryUtils.duplicate(requireUid(), id, isCloudAllowed);
      addDesign(copy);
      return copy;
    },
    [requireUid, addDesign, isCloudAllowed],
  );

  const remove = useCallback(
    async (id: string) => {
      await designLibraryUtils.remove(requireUid(), id);
      setDesigns((current) => current.filter((design) => design.id !== id));
    },
    [requireUid],
  );

  const prefetch = useCallback(
    (id: string) => {
      if (uid) openDesignUtils.prefetch(uid, id);
    },
    [uid],
  );

  return { status, designs, refresh, open, prefetch, create, createFromDocument, rename, duplicate, remove };
};

export { useDesigns, type CreateOptions, type DesignsStatus };
