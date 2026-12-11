import { useState } from 'react';
import { backdropUtils } from '../ai/backdropUtils';
import { designTokens } from '../design/designTokens';
import type { ImageElement } from '../design/types';
import { photoExportUtils, type PhotoFileType } from '../photo/photoExportUtils';
import { useDesign } from './useDesign';

const usePhotoSave = (element: ImageElement) => {
  const { document } = useDesign();
  const [savingType, setSavingType] = useState<PhotoFileType | null>(null);
  const [hasError, setHasError] = useState(false);

  const save = async (type: PhotoFileType) => {
    if (savingType) return;

    setSavingType(type);
    setHasError(false);
    try {
      const src = await backdropUtils.resolveSrc(element, designTokens.PALETTES[document.theme]);
      await photoExportUtils.save(element, type, src);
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
