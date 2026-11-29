import type { Format, FormatData } from './types';

const FORMATS: Record<Format, FormatData> = {
  post: { id: 'post', label: 'Пост', width: 1080, height: 1350 },
  story: { id: 'story', label: 'Сторіс', width: 1080, height: 1920 },
};

export { FORMATS };
