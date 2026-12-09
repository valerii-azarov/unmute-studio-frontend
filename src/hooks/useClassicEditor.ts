import { useState } from 'react';
import { TEMPLATES } from '../content/templates';
import type { Format, Photo, TemplateId, Theme, Values } from '../content/types';

const INITIAL_VALUES = Object.fromEntries(
  TEMPLATES.map((template) => [template.id, { ...template.defaults }]),
) as Record<TemplateId, Values>;

const useClassicEditor = () => {
  const [templateId, setTemplateId] = useState<TemplateId>(TEMPLATES[0].id);
  const [format, setFormat] = useState<Format>('post');
  const [theme, setTheme] = useState<Theme>('dark');
  const [valuesById, setValuesById] = useState(INITIAL_VALUES);
  const [photo, setPhoto] = useState<Photo | null>(null);

  const template = TEMPLATES.find((item) => item.id === templateId) ?? TEMPLATES[0];

  const setValue = (key: string, value: string) => {
    setValuesById((previous) => ({ ...previous, [template.id]: { ...previous[template.id], [key]: value } }));
  };

  const resetValues = () => {
    setValuesById((previous) => ({ ...previous, [template.id]: { ...template.defaults } }));
  };

  return {
    template,
    format,
    theme,
    values: valuesById[template.id],
    photo,
    setTemplateId,
    setFormat,
    setTheme,
    setValue,
    resetValues,
    setPhoto,
  };
};

export { useClassicEditor };
