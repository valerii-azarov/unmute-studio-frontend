import type { DragEvent } from 'react';

const PHOTO_TYPE = 'application/x-studio-photo';

type PhotoTransfer = { kind: 'library'; id: string } | { kind: 'url'; url: string };

const isPhotoTransfer = (value: unknown): value is PhotoTransfer => {
  if (!value || typeof value !== 'object' || !('kind' in value)) return false;
  if (value.kind === 'library') return 'id' in value && typeof value.id === 'string';
  return value.kind === 'url' && 'url' in value && typeof value.url === 'string';
};

const startDrag = (event: DragEvent, photo: PhotoTransfer) => {
  event.dataTransfer.effectAllowed = 'copy';
  event.dataTransfer.setData(PHOTO_TYPE, JSON.stringify(photo));
};

const hasPhoto = (event: DragEvent) => event.dataTransfer.types.includes(PHOTO_TYPE);

const readPhoto = (event: DragEvent) => {
  try {
    const parsed: unknown = JSON.parse(event.dataTransfer.getData(PHOTO_TYPE));
    return isPhotoTransfer(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

const photoTransferUtils = {
  startDrag,
  hasPhoto,
  readPhoto,
};

export { photoTransferUtils, type PhotoTransfer };
