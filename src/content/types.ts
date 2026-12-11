type TemplateId = 'cover' | 'quote' | 'event';

type Format = 'post' | 'square' | 'story';

type Theme = 'dark' | 'light';

type SoonTab =
  | 'ai'
  | 'templates'
  | 'uploads'
  | 'brand'
  | 'styles'
  | 'background'
  | 'stickers'
  | 'draw'
  | 'charts'
  | 'video'
  | 'audio'
  | 'motion'
  | 'resize'
  | 'check'
  | 'preview'
  | 'projects'
  | 'planner'
  | 'comments'
  | 'share'
  | 'bio'
  | 'print';

type EditorTab = 'design' | 'elements' | 'text' | 'photos' | 'layers' | SoonTab;

type AiGuideStep = 'remove' | 'backdrop' | 'front';

type Values = Record<string, string>;

type Photo = {
  url: string;
  positionY: number;
};

type FormatData = {
  id: Format;
  label: string;
  width: number;
  height: number;
};

type FieldData = {
  key: string;
  label: string;
  kind: 'text' | 'textarea';
  maxLength: number;
  placeholder?: string;
  hint?: string;
  rows?: number;
};

type TemplateContent = {
  id: TemplateId;
  name: string;
  description: string;
  hasPhoto: boolean;
  fields: FieldData[];
  defaults: Values;
};

type TemplateViewProps = {
  values: Values;
  format: Format;
  photo: Photo | null;
};

export type {
  AiGuideStep,
  EditorTab,
  FieldData,
  Format,
  FormatData,
  Photo,
  SoonTab,
  TemplateContent,
  TemplateId,
  TemplateViewProps,
  Theme,
  Values,
};
