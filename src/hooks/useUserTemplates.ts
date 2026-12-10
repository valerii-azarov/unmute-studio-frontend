import { useCallback, useEffect, useState } from 'react';
import type { UserTemplate } from '../design/types';
import { userTemplateUtils } from '../designs/userTemplateUtils';
import { useAuth } from './useAuth';

const listCache = new Map<string, UserTemplate[]>();

const useUserTemplates = () => {
  const { user } = useAuth();
  const uid = user?.uid ?? null;
  const [templates, setTemplates] = useState<UserTemplate[]>(() => (uid ? (listCache.get(uid) ?? []) : []));

  useEffect(() => {
    if (!uid) return;

    let isActive = true;
    userTemplateUtils
      .list(uid)
      .then((list) => {
        listCache.set(uid, list);
        if (isActive) setTemplates(list);
      })
      .catch((error: unknown) => console.error(error));
    return () => {
      isActive = false;
    };
  }, [uid]);

  const remove = useCallback(
    async (id: string) => {
      if (!uid) return;

      await userTemplateUtils.remove(uid, id);
      setTemplates((current) => {
        const next = current.filter((template) => template.id !== id);
        listCache.set(uid, next);
        return next;
      });
    },
    [uid],
  );

  return { templates, remove };
};

export { useUserTemplates };
