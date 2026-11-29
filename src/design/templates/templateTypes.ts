import type { Format, Photo, Theme, Values } from '../../content/types';
import type { DesignDocument } from '../types';

type TemplateInput = {
  values: Values;
  format: Format;
  theme: Theme;
  photo: Photo | null;
};

type TemplateBuilder = {
  build: (input: TemplateInput) => DesignDocument;
  textKeys: Record<string, string>;
};

export type { TemplateBuilder, TemplateInput };
