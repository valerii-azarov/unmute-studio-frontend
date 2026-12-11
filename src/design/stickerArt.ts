import { STICKER_IDS } from './stickerIds';
import type { StickerId } from './types';

type StickerGroup = 'marks' | 'badges' | 'icons';

type StickerBox = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type StickerArt = {
  group: StickerGroup;
  width: number;
  height: number;
  paths: string[];
  mode: 'stroke' | 'fill';
  strokeWidth: number;
  size: number;
  isFree: boolean;
  textBox?: StickerBox;
  text?: string;
};

const MARK_STROKE = 6;
const ICON_STROKE = 1.8;
const MARK_SIZE = 260;
const BADGE_SIZE = 360;
const ICON_SIZE = 160;
const FULL_TURN = Math.PI * 2;

const toPoint = (cx: number, cy: number, radius: number, angle: number) => {
  return `${(cx + Math.cos(angle) * radius).toFixed(1)} ${(cy + Math.sin(angle) * radius).toFixed(1)}`;
};

const createStar = (cx: number, cy: number, outer: number, inner: number, points: number) => {
  const corners = Array.from({ length: points * 2 }, (_, index) => {
    const radius = index % 2 === 0 ? outer : inner;
    return toPoint(cx, cy, radius, (index / (points * 2)) * FULL_TURN - Math.PI / 2);
  });
  return `M${corners.join(' L')} Z`;
};

const createSparkle = (cx: number, cy: number, radius: number) => {
  const pinch = radius * 0.12;
  return [
    `M${cx} ${cy - radius}`,
    `C${cx + pinch} ${cy - pinch} ${cx + pinch} ${cy - pinch} ${cx + radius} ${cy}`,
    `C${cx + pinch} ${cy + pinch} ${cx + pinch} ${cy + pinch} ${cx} ${cy + radius}`,
    `C${cx - pinch} ${cy + pinch} ${cx - pinch} ${cy + pinch} ${cx - radius} ${cy}`,
    `C${cx - pinch} ${cy - pinch} ${cx - pinch} ${cy - pinch} ${cx} ${cy - radius} Z`,
  ].join(' ');
};

const createBurst = (cx: number, cy: number, inner: number, outer: number, rays: number) => {
  return Array.from({ length: rays }, (_, index) => {
    const angle = (index / rays) * FULL_TURN;
    return `M${toPoint(cx, cy, inner, angle)} L${toPoint(cx, cy, outer, angle)}`;
  }).join(' ');
};

const mark = (paths: string[], isFree: boolean, mode: StickerArt['mode'] = 'stroke'): StickerArt => ({
  group: 'marks',
  width: 100,
  height: 100,
  paths,
  mode,
  strokeWidth: MARK_STROKE,
  size: MARK_SIZE,
  isFree,
});

const icon = (paths: string[], isFree: boolean): StickerArt => ({
  group: 'icons',
  width: 24,
  height: 24,
  paths,
  mode: 'stroke',
  strokeWidth: ICON_STROKE,
  size: ICON_SIZE,
  isFree,
});

const badge = (art: Pick<StickerArt, 'width' | 'height' | 'paths' | 'textBox' | 'text' | 'isFree'>): StickerArt => ({
  ...art,
  group: 'badges',
  mode: 'fill',
  strokeWidth: 0,
  size: BADGE_SIZE,
});

const STICKER_ART: Record<StickerId, StickerArt> = {
  sparkle: mark([createSparkle(50, 50, 44)], true, 'fill'),
  sparkles: mark([createSparkle(40, 58, 34), createSparkle(78, 22, 15), createSparkle(82, 80, 9)], true, 'fill'),
  burst: mark([createBurst(50, 50, 26, 46, 12)], true),
  squiggle: mark(['M6 50 C16 26 28 26 34 50 S52 74 62 50 S80 26 94 50'], true),
  check: mark(['M14 54 L40 78 L88 22'], true),
  cross: mark(['M22 22 L78 78 M78 22 L22 78'], true),
  exclaim: mark(['M36 12 L34 60 M64 12 L62 60 M35 84 L35 84.1 M63 84 L63 84.1'], false),
  heartDoodle: mark(
    [
      'M50 86 C22 66 8 50 10 32 C12 16 32 10 44 22 C47 25 49 28 50 32 C52 26 58 16 70 14 C86 12 94 28 88 44 C82 60 66 72 50 86 Z',
    ],
    false,
  ),
  starDoodle: mark([createStar(50, 54, 44, 19, 5)], false),
  crown: mark(['M12 74 L18 30 L36 52 L50 22 L64 52 L82 30 L88 74 Z M14 88 L86 88'], false),
  swoosh: mark(['M8 72 C28 40 58 30 86 34 M70 20 L88 34 L72 48'], false),
  loops: mark(['M6 62 C14 30 32 30 28 52 C24 72 46 72 48 50 C50 28 72 28 68 52 C64 74 86 72 94 40'], false),
  pill: badge({
    width: 100,
    height: 40,
    paths: ['M20 2 H80 A18 18 0 0 1 80 38 H20 A18 18 0 0 1 20 2 Z'],
    textBox: { x: 12, y: 9, width: 76, height: 22 },
    text: 'НОВЕ',
    isFree: true,
  }),
  seal: badge({
    width: 100,
    height: 100,
    paths: [createStar(50, 50, 49, 41, 20)],
    textBox: { x: 20, y: 36, width: 60, height: 28 },
    text: 'ХІТ',
    isFree: true,
  }),
  ribbon: badge({
    width: 100,
    height: 36,
    paths: ['M0 4 H100 L91 18 L100 32 H0 L9 18 Z'],
    textBox: { x: 16, y: 9, width: 68, height: 18 },
    text: 'АКЦІЯ',
    isFree: true,
  }),
  tag: badge({
    width: 100,
    height: 50,
    paths: ['M20 2 H97 V48 H20 L2 25 Z M25 25 A4 4 0 1 0 17 25 A4 4 0 1 0 25 25 Z'],
    textBox: { x: 30, y: 11, width: 60, height: 28 },
    text: '−20%',
    isFree: false,
  }),
  note: badge({
    width: 100,
    height: 100,
    paths: ['M4 4 H96 V72 L72 96 H4 Z'],
    textBox: { x: 12, y: 30, width: 72, height: 34 },
    text: 'ВАЖЛИВО',
    isFree: false,
  }),
  circle: badge({
    width: 100,
    height: 100,
    paths: ['M98 50 A48 48 0 1 1 2 50 A48 48 0 1 1 98 50 Z'],
    textBox: { x: 16, y: 36, width: 68, height: 28 },
    text: 'LIVE',
    isFree: false,
  }),
  pin: icon(
    ['M12 21s-6-5.6-6-11a6 6 0 0 1 12 0c0 5.4-6 11-6 11z', 'M14.5 10a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0'],
    true,
  ),
  calendar: icon(['M4 6h16v14H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4'], true),
  clock: icon(['M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0', 'M12 7v5l3 2'], true),
  mail: icon(['M3 6h18v12H3z', 'm3 7 9 6 9-6'], true),
  phone: icon(['M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z'], true),
  link: icon(
    ['M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1', 'M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'],
    true,
  ),
  user: icon(['M16 8a4 4 0 1 1-8 0a4 4 0 1 1 8 0', 'M4 21a8 8 0 0 1 16 0'], true),
  chat: icon(['M4 5h16v11H9l-5 4z'], true),
  mic: icon(['M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z', 'M5 11a7 7 0 0 0 14 0', 'M12 18v3'], false),
  camera: icon(['M3 8h4l2-3h6l2 3h4v12H3z', 'M15.5 13.5a3.5 3.5 0 1 1-7 0a3.5 3.5 0 1 1 7 0'], false),
  music: icon(['M9 18V5l11-2v13', 'M9 18a3 3 0 1 1-6 0a3 3 0 1 1 6 0', 'M20 16a3 3 0 1 1-6 0a3 3 0 1 1 6 0'], false),
  play: icon(['M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0', 'M10 8.5l5.5 3.5-5.5 3.5z'], false),
  globe: icon(['M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0', 'M3 12h18', 'M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18'], false),
  bolt: icon(['M13 2 4 14h7l-1 8 9-12h-7z'], false),
  gift: icon(
    ['M4 10h16v10H4z', 'M3 7h18v3H3z', 'M12 7v13', 'M12 7C10 3 6 3 6 6s6 1 6 1zm0 0c2-4 6-4 6-1s-6 1-6 1z'],
    false,
  ),
  ticket: icon(['M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z', 'M14 7v10'], false),
};

const STICKER_GROUPS: StickerGroup[] = ['marks', 'badges', 'icons'];

const getGroupStickers = (group: StickerGroup) => STICKER_IDS.filter((id) => STICKER_ART[id].group === group);

const stickerArt = {
  STICKER_ART,
  STICKER_GROUPS,
  getGroupStickers,
};

export { stickerArt, type StickerArt, type StickerGroup };
