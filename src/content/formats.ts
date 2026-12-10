import type { Format, FormatData } from './types';

const FORMATS: Record<Format, FormatData> = {
  post: { id: 'post', label: 'Пост', width: 1080, height: 1350 },
  square: { id: 'square', label: 'Квадрат', width: 1080, height: 1080 },
  story: { id: 'story', label: 'Сторіс', width: 1080, height: 1920 },
};

const FORMAT_RATIOS: Record<Format, number> = {
  post: FORMATS.post.height / FORMATS.post.width,
  square: FORMATS.square.height / FORMATS.square.width,
  story: FORMATS.story.height / FORMATS.story.width,
};

export { FORMATS, FORMAT_RATIOS };
