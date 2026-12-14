export interface LanguageTheme {
  slug: string;
  name: string;
  badge: string;
  primary: string;
  primaryHover: string;
  softBg: string;
  softBorder: string;
  accentText: string;
}

export const languageThemes: Record<string, LanguageTheme> = {
  'venda-encyclopedia': {
    slug: 'venda-encyclopedia',
    name: 'Venda Encyclopedia',
    badge: 'VE',
    primary: '#1F4E3D',
    primaryHover: '#163A2D',
    softBg: '#F3EFE6',
    softBorder: '#D5E2DC',
    accentText: '#1F4E3D',
  },
  'zulu-encyclopedia': {
    slug: 'zulu-encyclopedia',
    name: 'Zulu Encyclopedia',
    badge: 'ZU',
    primary: '#8C4A1C',
    primaryHover: '#6E3812',
    softBg: '#F9EFE6',
    softBorder: '#EAD3C0',
    accentText: '#8C4A1C',
  },
  'tsonga-encyclopedia': {
    slug: 'tsonga-encyclopedia',
    name: 'Tsonga Encyclopedia',
    badge: 'TS',
    primary: '#9E2A2B',
    primaryHover: '#7A1F20',
    softBg: '#FBEAEA',
    softBorder: '#ECCACA',
    accentText: '#9E2A2B',
  },
  'sepedi-encyclopedia': {
    slug: 'sepedi-encyclopedia',
    name: 'Sepedi Encyclopedia',
    badge: 'NS',
    primary: '#1E3A5F',
    primaryHover: '#152945',
    softBg: '#EBF0F7',
    softBorder: '#C7D5E8',
    accentText: '#1E3A5F',
  },
};

export function getLanguageTheme(slug: string): LanguageTheme {
  return languageThemes[slug] || languageThemes['venda-encyclopedia'];
}
