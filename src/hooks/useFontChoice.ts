import { useState } from 'react';
import { fontCatalog } from '../design/fontCatalog';
import type { FontToken } from '../design/types';
import { fontUtils } from '../utils/fontUtils';
import { usePlanAccess } from './usePlanAccess';

const useFontChoice = (onChange: (font: FontToken) => void) => {
  const access = usePlanAccess();
  const [loadingFont, setLoadingFont] = useState<FontToken | null>(null);
  const lockedPlan = access.can('fontLibrary') ? null : access.getRequiredPlan('fontLibrary');

  const getLockedPlan = (font: FontToken) => (fontCatalog.FONTS[font].isFree ? null : lockedPlan);

  const choose = async (font: FontToken) => {
    if (getLockedPlan(font)) return access.requestUpgrade('fontLibrary');

    setLoadingFont(font);
    await fontUtils.loadFonts([font]);
    setLoadingFont(null);
    onChange(font);
  };

  return { loadingFont, getLockedPlan, choose };
};

export { useFontChoice };
