import type { TextElement } from '../design/types';
import type { TextPreset } from '../design/textStyles';
import type { PlanFeature } from '../subscription/planTypes';

type TextLine = {
  preset: TextPreset;
  text: string;
  patch?: Partial<
    Pick<
      TextElement,
      | 'outline'
      | 'effect'
      | 'effectColor'
      | 'color'
      | 'align'
      | 'font'
      | 'fontWeight'
      | 'uppercase'
      | 'letterSpacing'
      | 'lineHeight'
    >
  >;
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

type FontPair = {
  id: string;
  label: string;
  heading: Pick<TextElement, 'font' | 'fontWeight'> & { uppercase?: boolean; letterSpacing?: number };
  body: Pick<TextElement, 'font' | 'fontWeight'>;
};

const EFFECT_SAMPLE = 'Говори';
const PAIR_HEADING = 'Заголовок, що чіпляє';
const PAIR_BODY = 'Кілька слів про подію: коли, де і для кого.';
const PAIR_LETTER_SPACING = -0.02;
const PAIR_LINE_HEIGHT = 1.05;

const FONT_PAIRS: FontPair[] = [
  {
    id: 'modern',
    label: 'Сучасна',
    heading: { font: 'montserrat', fontWeight: 800 },
    body: { font: 'inter', fontWeight: 400 },
  },
  {
    id: 'elegant',
    label: 'Елегантна',
    heading: { font: 'playfair', fontWeight: 800 },
    body: { font: 'inter', fontWeight: 400 },
  },
  {
    id: 'handwritten',
    label: 'Від руки',
    heading: { font: 'caveat', fontWeight: 700 },
    body: { font: 'montserrat', fontWeight: 400 },
  },
  {
    id: 'magazine',
    label: 'Журнал',
    heading: { font: 'oswald', fontWeight: 700, uppercase: true, letterSpacing: 0.01 },
    body: { font: 'lora', fontWeight: 400 },
  },
  {
    id: 'friendly',
    label: 'Дружня',
    heading: { font: 'rubik', fontWeight: 800 },
    body: { font: 'rubik', fontWeight: 400 },
  },
  {
    id: 'soft',
    label: 'Мʼяка',
    heading: { font: 'comfortaa', fontWeight: 700 },
    body: { font: 'inter', fontWeight: 400 },
  },
  {
    id: 'news',
    label: 'Новини',
    heading: { font: 'robotoSlab', fontWeight: 800 },
    body: { font: 'inter', fontWeight: 400 },
  },
  {
    id: 'festive',
    label: 'Святкова',
    heading: { font: 'pacifico', fontWeight: 400 },
    body: { font: 'montserrat', fontWeight: 600 },
  },
];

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

export type { FontPair, TextCombo, TextEffectPreset, TextLine };
export { FONT_PAIRS, PAIR_BODY, PAIR_HEADING, PAIR_LETTER_SPACING, PAIR_LINE_HEIGHT, TEXT_COMBOS, TEXT_EFFECTS };
