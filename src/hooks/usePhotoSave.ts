import { useState } from 'react';
import type { ImageElement } from '../design/types';
import { photoExportUtils, type PhotoFileType } from '../photo/photoExportUtils';

const usePhotoSave = (element: ImageElement) => {
  const [savingType, setSavingType] = useState<PhotoFileType | null>(null);
  const [hasError, setHasError] = useState(false);

  const save = async (type: PhotoFileType) => {
    if (savingType) return;

    setSavingType(type);
    setHasError(false);
    try {
      await photoExportUtils.save(element, type);
    } catch (error) {
      console.error(error);
      setHasError(true);
    } finally {
      setSavingType(null);
    }
  };

  return { savingType, hasError, save };
};

export { usePhotoSave };
