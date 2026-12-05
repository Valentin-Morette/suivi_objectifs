export type GamePlatform =
  | 'pc'
  | 'ps5'
  | 'xbox_series'
  | 'switch'
  | 'ps4'
  | 'xbox_one'
  | 'wii_u'
  | '3ds'
  | 'ps3'
  | 'xbox_360'
  | 'wii'
  | 'ds'
  | 'psp'
  | 'gamecube'
  | 'xbox'
  | 'ps2'
  | 'gba'
  | 'n64'
  | 'ps1'
  | 'snes'
  | 'gb'
  | 'nes'
  | 'autre'

export type GameCompletion = 'any' | 'full'

export const COMPLETION_CONFIG: Record<
  GameCompletion,
  { label: string; text: string; border: string; bg: string }
> = {
  any: {
    label: 'Any%',
    text: 'text-emerald-300',
    border: 'border-emerald-500/40',
    bg: 'bg-emerald-500/15',
  },
  full: {
    label: '100%',
    text: 'text-amber-300',
    border: 'border-amber-500/40',
    bg: 'bg-amber-500/15',
  },
}

const PLATFORM_STYLE = {
  text: 'text-zinc-200',
  border: 'border-white/15',
  bg: 'bg-white/[0.06]',
}

/** Du plus récent au plus ancien, jusqu’à la NES */
export const PLATFORM_ORDER: GamePlatform[] = [
  'pc',
  'ps5',
  'xbox_series',
  'switch',
  'ps4',
  'xbox_one',
  'wii_u',
  '3ds',
  'ps3',
  'xbox_360',
  'wii',
  'ds',
  'psp',
  'gamecube',
  'xbox',
  'ps2',
  'gba',
  'n64',
  'ps1',
  'snes',
  'gb',
  'nes',
  'autre',
]

const PLATFORM_LABELS: Record<GamePlatform, string> = {
  pc: 'PC',
  ps5: 'PS5',
  xbox_series: 'Xbox Series',
  switch: 'Switch',
  ps4: 'PS4',
  xbox_one: 'Xbox One',
  wii_u: 'Wii U',
  '3ds': '3DS',
  ps3: 'PS3',
  xbox_360: 'Xbox 360',
  wii: 'Wii',
  ds: 'Nintendo DS',
  psp: 'PSP',
  gamecube: 'GameCube',
  xbox: 'Xbox',
  ps2: 'PS2',
  gba: 'GBA',
  n64: 'Nintendo 64',
  ps1: 'PS1',
  snes: 'SNES',
  gb: 'Game Boy',
  nes: 'NES',
  autre: 'Autre',
}

export const PLATFORM_CONFIG: Record<
  GamePlatform,
  { label: string; text: string; border: string; bg: string }
> = Object.fromEntries(
  PLATFORM_ORDER.map((key) => [
    key,
    { label: PLATFORM_LABELS[key], ...PLATFORM_STYLE },
  ]),
) as Record<GamePlatform, { label: string; text: string; border: string; bg: string }>
