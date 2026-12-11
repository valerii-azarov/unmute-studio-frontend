import type { TextElement } from '../design/types';
import type { TextPreset } from '../design/textStyles';
import type { PlanFeature } from '../subscription/planTypes';

type TextLine = {
  preset: TextPreset;
  text: string;
  patch?: Partial<Pick<TextElement, 'outline' | 'effect' | 'effectColor' | 'color' | 'align'>>;
};

type TextCombo = {
  id: string;
  label: string;
  feature?: PlanFeature;
  lines: TextLine[];
};

type TextEffectPreset = {
  id: string;
  label: string;
  line: TextLine;
};

const EFFECT_SAMPLE = 'Говори';

const TEXT_COMBOS: TextCombo[] = [
  {
    id: 'announce',
    label: 'Анонс події',
    lines: [
      { preset: 'eyebrow', text: '01 — Анонс' },
      { preset: 'heading', text: 'Вільний *мікрофон*' },
      { preset: 'caption', text: 'Субота · 18:00 · Київ' },
    ],
  },
  {
    id: 'quote',
    label: 'Цитата',
    lines: [
      { preset: 'subheading', text: '«Твій голос має значення»' },
      { preset: 'script', text: 'Твоє імʼя' },
    ],
  },
  {
    id: 'manifest',
    label: 'Маніфест',
    feature: 'textCombos',
    lines: [
      { preset: 'eyebrow', text: '02 — Маніфест' },
      { preset: 'heading', text: 'Не ~мовчи~.\nГовори.' },
      { preset: 'body', text: 'Простір, де підлітки вчаться говорити впевнено.' },
    ],
  },
  {
    id: 'speaker',
    label: 'Картка спікера',
    feature: 'textCombos',
    lines: [
      { preset: 'script', text: 'Твоє імʼя' },
      { preset: 'eyebrow', text: 'Спікерка · Публічні виступи' },
      { preset: 'body', text: 'Розкаже, як перестати боятися сцени.' },
    ],
  },
];

const TEXT_EFFECTS: TextEffectPreset[] = [
  {
    id: 'glow',
    label: 'Неон',
    line: { preset: 'heading', text: EFFECT_SAMPLE, patch: { effect: 'glow', effectColor: 'lime' } },
  },
  {
    id: 'echo',
    label: 'Луна',
    line: { preset: 'heading', text: EFFECT_SAMPLE, patch: { effect: 'echo', effectColor: 'lime' } },
  },
  { id: 'outline', label: 'Контур', line: { preset: 'heading', text: EFFECT_SAMPLE, patch: { outline: true } } },
  {
    id: 'shadow',
    label: 'Тінь',
    line: { preset: 'heading', text: EFFECT_SAMPLE, patch: { effect: 'shadow', effectColor: 'fg-3' } },
  },
];

export type { TextCombo, TextEffectPreset, TextLine };
export { TEXT_COMBOS, TEXT_EFFECTS };
