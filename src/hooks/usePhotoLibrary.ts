import { useEffect, useState } from 'react';
import { photoLibraryUtils, type LibraryPhoto } from '../designs/photoLibraryUtils';

const revokeThumbs = (photos: LibraryPhoto[]) => photos.forEach((photo) => URL.revokeObjectURL(photo.thumbUrl));

const usePhotoLibrary = () => {
  const [photos, setPhotos] = useState<LibraryPhoto[]>([]);

  useEffect(() => {
    let isActive = true;
    let shown: LibraryPhoto[] = [];

    const load = async () => {
      const next = await photoLibraryUtils.listPhotos().catch(() => []);
      if (!isActive) return revokeThumbs(next);

      revokeThumbs(shown);
      shown = next;
      setPhotos(next);
    };

    load();
    const unsubscribe = photoLibraryUtils.subscribe(load);
    return () => {
      isActive = false;
      unsubscribe();
      revokeThumbs(shown);
    };
  }, []);

  return photos;
};

export { usePhotoLibrary };
