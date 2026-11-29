import type { TemplateContent } from './types';
import { ui } from './ui';

const TEMPLATES: TemplateContent[] = [
  {
    id: 'cover',
    name: 'Обкладинка',
    description: 'Великий заголовок, фото, перекреслення',
    hasPhoto: true,
    fields: [
      { key: 'eyebrow', label: 'Надзаголовок', kind: 'text', maxLength: 32, placeholder: '01 — ВІДКРИТИЙ НАБІР' },
      { key: 'title', label: 'Заголовок', kind: 'textarea', rows: 2, maxLength: 60, hint: ui.markupHint },
      { key: 'subtitle', label: 'Підзаголовок', kind: 'textarea', rows: 3, maxLength: 140 },
      {
        key: 'number',
        label: 'Велика цифра на фоні',
        kind: 'text',
        maxLength: 2,
        placeholder: '01',
        hint: 'Контурна цифра. Залиште порожнім, щоб прибрати. З фото не показується.',
      },
      { key: 'footer', label: 'Підпис унизу', kind: 'text', maxLength: 32 },
    ],
    defaults: {
      eyebrow: '01 — Відкритий набір',
      title: 'Не ~мовчи~.\nГовори.',
      subtitle: 'Простір, де підлітки вчаться говорити впевнено, діяти сміливо й бути собою.',
      number: '01',
      footer: 'Speak. Act. Be yourself.',
    },
  },
  {
    id: 'quote',
    name: 'Картка з текстом',
    description: 'Заголовок і абзац з лаймовим акцентом',
    hasPhoto: false,
    fields: [
      {
        key: 'number',
        label: 'Номер',
        kind: 'text',
        maxLength: 2,
        placeholder: '02',
        hint: 'Також велика контурна цифра на фоні.',
      },
      { key: 'label', label: 'Рубрика', kind: 'text', maxLength: 24, placeholder: 'Маніфест' },
      { key: 'title', label: 'Заголовок', kind: 'textarea', rows: 2, maxLength: 48, hint: ui.markupHint },
      { key: 'text', label: 'Текст', kind: 'textarea', rows: 5, maxLength: 320 },
      { key: 'author', label: 'Підпис рукописом', kind: 'text', maxLength: 28, placeholder: 'команда UNMUTE' },
      { key: 'footer', label: 'Підпис унизу', kind: 'text', maxLength: 32 },
    ],
    defaults: {
      number: '02',
      label: 'Маніфест',
      title: 'Твій голос *має значення*',
      text: 'Ми віримо, що кожна думка варта того, щоб її почули. В UNMUTE ти вчишся *говорити впевнено*, слухати інших і не боятися бути собою — навіть коли страшно.',
      author: 'команда UNMUTE',
      footer: 'Dream it. Say it. Show it.',
    },
  },
  {
    id: 'event',
    name: 'Анонс зустрічі',
    description: 'Назва, дата, час, місце і заклик',
    hasPhoto: false,
    fields: [
      { key: 'eyebrow', label: 'Надзаголовок', kind: 'text', maxLength: 32, placeholder: 'Анонс зустрічі' },
      { key: 'title', label: 'Назва', kind: 'textarea', rows: 2, maxLength: 48, hint: ui.markupHint },
      {
        key: 'date',
        label: 'Дата',
        kind: 'text',
        maxLength: 24,
        placeholder: '14 грудня',
        hint: 'Число з дати стане великою контурною цифрою на фоні.',
      },
      { key: 'time', label: 'Час', kind: 'text', maxLength: 16, placeholder: '16:00–18:00' },
      { key: 'place', label: 'Місце', kind: 'text', maxLength: 44, placeholder: 'Київ, …' },
      { key: 'description', label: 'Опис', kind: 'textarea', rows: 4, maxLength: 200 },
      { key: 'cta', label: 'Заклик', kind: 'text', maxLength: 28, placeholder: 'Реєстрація в директ' },
    ],
    defaults: {
      eyebrow: 'Анонс зустрічі',
      title: 'Говоримо *без страху*',
      date: '14 грудня, субота',
      time: '16:00–18:00',
      place: 'Київ, адресу надішлемо в директ',
      description:
        'Практична зустріч про публічні виступи: як підготуватися, впоратися з хвилюванням і говорити так, щоб тебе почули.',
      cta: 'Реєстрація в директ',
    },
  },
];

export { TEMPLATES };
