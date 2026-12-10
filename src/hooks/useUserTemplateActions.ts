import { useState } from 'react';
import { ui } from '../content/ui';
import type { DesignDocument, DesignSummary, UserTemplate } from '../design/types';
import { designCloudUtils } from '../designs/designCloudUtils';
import { useUserTemplates } from './useUserTemplates';

type UserTemplateActionsOptions = {
  createFromDocument: (document: DesignDocument, title: string) => Promise<DesignSummary>;
  openDesign: (design: DesignSummary) => void;
};

const getErrorText = (error: unknown) => {
  return designCloudUtils.isNetworkError(error) ? ui.home.errors.network : ui.home.errors.generic;
};

const useUserTemplateActions = ({ createFromDocument, openDesign }: UserTemplateActionsOptions) => {
  const { templates, remove } = useUserTemplates();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [removing, setRemoving] = useState<UserTemplate | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async (template: UserTemplate, action: () => Promise<void>) => {
    setBusyId(template.id);
    setError(null);
    try {
      await action();
    } catch (actionError) {
      console.error(actionError);
      setError(getErrorText(actionError));
    } finally {
      setBusyId(null);
    }
  };

  const createFromTemplate = (template: UserTemplate) => {
    if (busyId) return;

    run(template, async () => openDesign(await createFromDocument(template.document, template.title)));
  };

  const confirmRemove = () => {
    if (!removing) return;

    const template = removing;
    setRemoving(null);
    run(template, () => remove(template.id));
  };

  return {
    templates,
    busyId,
    error,
    removing,
    createFromTemplate,
    startRemove: setRemoving,
    cancelRemove: () => setRemoving(null),
    confirmRemove,
  };
};

export { useUserTemplateActions };
