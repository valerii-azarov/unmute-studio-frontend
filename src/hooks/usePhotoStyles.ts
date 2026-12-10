import { useState } from 'react';
import { elementFactory } from '../design/elementFactory';
import { photoStyleUtils } from '../photo/photoStyleUtils';
import type { PhotoStyle, SavedStyle } from '../photo/photoTypes';

const usePhotoStyles = (uid: string | null) => {
  const [styles, setStyles] = useState<SavedStyle[]>(() => (uid ? photoStyleUtils.readStyles(uid) : []));

  const update = (next: SavedStyle[]) => {
    setStyles(next);
    if (uid) photoStyleUtils.writeStyles(uid, next);
  };

  const save = (name: string, style: PhotoStyle) => {
    update([{ id: elementFactory.createId(), name: photoStyleUtils.sanitizeName(name), style }, ...styles]);
  };

  const remove = (id: string) => update(styles.filter((saved) => saved.id !== id));

  const importCode = (code: string) => {
    const shared = photoStyleUtils.decode(code);
    if (!shared) return false;

    update([{ id: elementFactory.createId(), ...shared }, ...styles]);
    return true;
  };

  return { styles, save, remove, importCode };
};

export { usePhotoStyles };
