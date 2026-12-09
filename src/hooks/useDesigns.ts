import { useCallback, useEffect, useState } from 'react';
import type { Format, TemplateId, Theme } from '../content/types';
import { buildTemplateDocument, getDefaultValues } from '../design/templates/templateBuilders';
import type { DesignSummary } from '../design/types';
import { designLibraryUtils } from '../designs/designLibraryUtils';
import { openDesignUtils } from '../designs/openDesignUtils';
import { fontUtils } from '../utils/fontUtils';
import { useAuth } from './useAuth';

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
  const [designs, setDesigns] = useState<DesignSummary[]>(() => (uid ? (listCache.get(uid) ?? []) : []));
  const [status, setStatus] = useState<DesignsStatus>(() => (uid && listCache.has(uid) ? 'ready' : 'loading'));

  useEffect(() => {
    if (uid && status !== 'loading') listCache.set(uid, designs);
  }, [uid, designs, status]);

  const requireUid = useCallback(() => {
    if (!uid) throw new Error('User is not signed in');
    return uid;
  }, [uid]);

  const refresh = useCallback(async () => {
    if (!uid) return;

    setStatus('loading');
    const list = await loadDesigns(uid);
    setDesigns(list.designs);
    setStatus(list.isOffline ? 'offline' : 'ready');
  }, [uid]);

  useEffect(() => {
    if (!uid) return;

    let isActive = true;
    loadDesigns(uid).then((list) => {
      if (!isActive) return;
      setDesigns(list.designs);
      setStatus(list.isOffline ? 'offline' : 'ready');
    });
    return () => {
      isActive = false;
    };
  }, [uid]);

  const create = useCallback(
    async ({ template, format, theme = 'dark', title }: CreateOptions) => {
      const owner = requireUid();
      await fontUtils.loadFonts();
      const values = getDefaultValues(template);
      const document = buildTemplateDocument(template, { values, format, theme, photo: null });
      const created = await designLibraryUtils.create(owner, document, title);
      setDesigns((current) => designLibraryUtils.sortByUpdated([created, ...current]));
      return created;
    },
    [requireUid],
  );

  const open = useCallback((id: string) => openDesignUtils.open(requireUid(), id), [requireUid]);

  const rename = useCallback(
    async (id: string, title: string) => {
      const name = await designLibraryUtils.rename(requireUid(), id, title);
      setDesigns((current) =>
        designLibraryUtils.sortByUpdated(
          current.map((design) => (design.id === id ? { ...design, title: name, updatedAt: Date.now() } : design)),
        ),
      );
    },
    [requireUid],
  );

  const duplicate = useCallback(
    async (id: string) => {
      const copy = await designLibraryUtils.duplicate(requireUid(), id);
      setDesigns((current) => designLibraryUtils.sortByUpdated([copy, ...current]));
      return copy;
    },
    [requireUid],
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

  return { status, designs, refresh, open, prefetch, create, rename, duplicate, remove };
};

export { useDesigns, type CreateOptions };
