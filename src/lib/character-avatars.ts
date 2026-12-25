export type CharacterId = 'fox' | 'owl' | 'cat' | 'bot' | 'frog' | 'panda' | 'dragon' | 'ghost';

export interface CharacterDefinition {
  id: CharacterId;
  label: string;
  palette: Record<string, string>;
  rows: string[];
}

export const CHARACTER_OPTIONS: CharacterDefinition[] = [
  {
    id: 'fox',
    label: 'Fox',
    palette: { o: '#f97316', k: '#0f172a', w: '#fff7ed', n: '#1f2937' },
    rows: [
      'o......o',
      'oo....oo',
      'oooooooo',
      'okwoowko',
      'oooooooo',
      '.oownoo.',
      '..oooo..',
      '........',
    ],
  },
  {
    id: 'owl',
    label: 'Owl',
    palette: { b: '#92400e', w: '#fff7ed', k: '#0f172a', y: '#fbbf24' },
    rows: [
      '.bbbbbb.',
      'bbbbbbbb',
      'bwwbbwwb',
      'bwkbbkwb',
      'bbbyybbb',
      '.bbbbbb.',
      '..bbbb..',
      '........',
    ],
  },
  {
    id: 'cat',
    label: 'Cat',
    palette: { g: '#94a3b8', w: '#f8fafc', k: '#0f172a', p: '#fb7185' },
    rows: [
      'g.g..g.g',
      'gggggggg',
      'gkggggkg',
      'gggppggg',
      'gwwwwwwg',
      '.gwwwwg.',
      '..gggg..',
      '........',
    ],
  },
  {
    id: 'bot',
    label: 'Bot',
    palette: { s: '#cbd5e1', k: '#334155', c: '#22d3ee', r: '#ef4444' },
    rows: [
      '..r..r..',
      'ssssssss',
      'sccccccs',
      'sckkckks',
      'ssssssss',
      '.sskkss.',
      '..ssss..',
      '........',
    ],
  },
  {
    id: 'frog',
    label: 'Frog',
    palette: { g: '#4ade80', p: '#fda4af', w: '#f0fdf4', k: '#0f172a' },
    rows: [
      '..gggg..',
      '.gggggg.',
      'gggggggg',
      'gwkggkwg',
      'gpggggpg',
      '.gkkkkg.',
      '..gggg..',
      '........',
    ],
  },
  {
    id: 'panda',
    label: 'Panda',
    palette: { w: '#f8fafc', k: '#0f172a' },
    rows: [
      'kk....kk',
      'kwwwwwwk',
      'wkkwwkkw',
      'wkkwwkkw',
      'wwwkkwww',
      '.wwwwww.',
      '..wwww..',
      '........',
    ],
  },
  {
    id: 'dragon',
    label: 'Dragon',
    palette: { r: '#ef4444', y: '#fde047', k: '#0f172a', w: '#fef2f2' },
    rows: [
      'r......r',
      'rr....rr',
      'rrrrrrrr',
      'rykrrkyr',
      'rrrrrrrr',
      '.rrwwrr.',
      '..rrrr..',
      '........',
    ],
  },
  {
    id: 'ghost',
    label: 'Ghost',
    palette: { l: '#c4b5fd', k: '#0f172a' },
    rows: [
      '..llll..',
      '.llllll.',
      'llkllkll',
      'llllllll',
      'llkkkkll',
      'llllllll',
      'll.ll.ll',
      '........',
    ],
  },
];

export const CHARACTER_MAP: Record<CharacterId, CharacterDefinition> = CHARACTER_OPTIONS.reduce(
  (map, character) => {
    map[character.id] = character;
    return map;
  },
  {} as Record<CharacterId, CharacterDefinition>,
);

export function isCharacterId(value: unknown): value is CharacterId {
  return typeof value === 'string' && value in CHARACTER_MAP;
}
