import { useCallback, useState } from 'react';
import type { TemplateId } from '../content/types';
import { ui } from '../content/ui';
import type { DesignSummary } from '../design/types';
import { designCloudUtils } from '../designs/designCloudUtils';
import { routeUtils } from '../routes/utils/routeUtils';
import type { CreateOptions, useDesigns } from './useDesigns';

type DesignLibrary = ReturnType<typeof useDesigns>;

type HomeDialog =
  | { kind: 'create'; template?: TemplateId; origin?: HTMLElement | null }
  | { kind: 'rename'; design: DesignSummary }
  | { kind: 'remove'; design: DesignSummary };

const getErrorText = (error: unknown) => {
  return designCloudUtils.isNetworkError(error) ? ui.home.errors.network : ui.home.errors.generic;
};

const useHomeActions = ({ prefetch, create, rename, duplicate, remove }: DesignLibrary) => {
  const [dialog, setDialog] = useState<HomeDialog | null>(null);
  const [isWorking, setIsWorking] = useState(false);
  const [dialogError, setDialogError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const openDesign = (design: Pick<DesignSummary, 'id'>) => {
    prefetch(design.id);
    routeUtils.openFromHome({ name: 'design', params: { id: design.id } });
  };

  const closeDialog = useCallback(() => {
    setDialog(null);
    setDialogError(null);
  }, []);

  const runInDialog = async (action: () => Promise<void>) => {
    setIsWorking(true);
    setDialogError(null);
    try {
      await action();
    } catch (error) {
      console.error(error);
      setDialogError(getErrorText(error));
    } finally {
      setIsWorking(false);
    }
  };

  const runOnCard = async (design: DesignSummary, action: (id: string) => Promise<unknown>) => {
    setBusyId(design.id);
    setActionError(null);
    try {
      await action(design.id);
    } catch (error) {
      console.error(error);
      setActionError(getErrorText(error));
    } finally {
      setBusyId(null);
    }
  };

  const createDesign = (options: CreateOptions) => {
    return runInDialog(async () => {
      const created = await create(options);
      setDialog(null);
      openDesign(created);
    });
  };

  const saveTitle = (title: string) => {
    if (dialog?.kind !== 'rename') return;

    return runInDialog(async () => {
      await rename(dialog.design.id, title);
      setDialog(null);
    });
  };

  const openCreate = (template?: TemplateId, origin?: HTMLElement | null) => {
    setDialog({ kind: 'create', template, origin });
  };

  const startRename = (design: DesignSummary) => setDialog({ kind: 'rename', design });

  const startRemove = (design: DesignSummary) => setDialog({ kind: 'remove', design });

  const duplicateDesign = (design: DesignSummary) => runOnCard(design, duplicate);

  const confirmRemove = () => {
    if (dialog?.kind !== 'remove') return;
    setDialog(null);
    runOnCard(dialog.design, remove);
  };

  return {
    dialog,
    isWorking,
    dialogError,
    busyId,
    actionError,
    openDesign,
    openCreate,
    startRename,
    startRemove,
    duplicateDesign,
    createDesign,
    saveTitle,
    confirmRemove,
    closeDialog,
  };
};

export { useHomeActions, type HomeDialog };
