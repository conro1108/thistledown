// The same regional palette drives the woodland light, board and menus.
export interface RegionTheme {
  tint: string;
  boardA: string;
  boardB: string;
  css: {
    panel: string;
    panel2: string;
    edge: string;
    ink: string;
    inkSoft: string;
  };
}

const THEMES: RegionTheme[] = [
  { // Meadow
    tint: '#06272a36', boardA: '#bad875', boardB: '#89b961',
    css: {
      panel: '#0b2b32',
      panel2: '#163f40',
      edge: '#5c9276',
      ink: '#f0e8d0',
      inkSoft: '#c0d9bc',
    },
  },
  { // Thicket
    tint: '#07364c55', boardA: '#90c779', boardB: '#659e64',
    css: {
      panel: '#232a24',
      panel2: '#2a322a',
      edge: '#42513f',
      ink: '#e2ecdc',
      inkSoft: '#8ea08a',
    },
  },
  { // Tanglewood
    tint: '#60265766', boardA: '#b2c288', boardB: '#879e72',
    css: {
      panel: '#282438',
      panel2: '#302a44',
      edge: '#463f5a',
      ink: '#e8e0f2',
      inkSoft: '#9d92b2',
    },
  },
  { // Deep Bramble
    tint: '#17153985', boardA: '#aab979', boardB: '#82965f',
    css: {
      panel: '#262233',
      panel2: '#2e2940',
      edge: '#443e58',
      ink: '#e8e2cf',
      inkSoft: '#a297b0',
    },
  },
  { // Rotwood
    tint: '#702b3690', boardA: '#c7ac68', boardB: '#a28652',
    css: {
      panel: '#2c2318',
      panel2: '#352a1b',
      edge: '#564326',
      ink: '#ece0c6',
      inkSoft: '#a89578',
    },
  },
  { // Worldroot
    tint: '#0e1848ab', boardA: '#91bac2', boardB: '#638e9a',
    css: {
      panel: '#1a1c2c',
      panel2: '#212436',
      edge: '#3a3f58',
      ink: '#dde3f2',
      inkSoft: '#8b94ad',
    },
  },
];

export function themeFor(region: number): RegionTheme {
  return THEMES[Math.max(0, Math.min(THEMES.length - 1, region))];
}
