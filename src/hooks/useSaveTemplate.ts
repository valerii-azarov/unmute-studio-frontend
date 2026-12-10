import { useState } from 'react';
import { ui } from '../content/ui';
import { designCloudUtils } from '../designs/designCloudUtils';
import { userTemplateUtils } from '../designs/userTemplateUtils';
import { useAuth } from './useAuth';
import { useDesign } from './useDesign';

type SaveTemplateOptions = {
  getPreview: () => string | null;
  getTitle: () => string;
};

const useSaveTemplate = ({ getPreview, getTitle }: SaveTemplateOptions) => {
  const { user } = useAuth();
  const { document } = useDesign();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [initialTitle, setInitialTitle] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const texts = ui.freeMode.userTemplate;

  const openDialog = () => {
    setError(null);
    setIsSaved(false);
    setInitialTitle(getTitle());
    setIsDialogOpen(true);
  };

  const closeDialog = () => setIsDialogOpen(false);

  const save = async (title: string) => {
    if (!user) return;

    setIsSaving(true);
    setError(null);
    try {
      await userTemplateUtils.save(user.uid, { title: title.trim(), document, preview: getPreview() });
      setIsDialogOpen(false);
      setIsSaved(true);
    } catch (saveError) {
      console.error(saveError);
      setError(designCloudUtils.isNetworkError(saveError) ? texts.errors.network : texts.errors.generic);
    } finally {
      setIsSaving(false);
    }
  };

  return { isDialogOpen, initialTitle, isSaving, error, isSaved, openDialog, closeDialog, save };
};

export { useSaveTemplate };
