/*
 * Design settings: which artwork files the page uses. Not about the heart
 * rules (those live in hearts.ts). Safe for the designer to change.
 */
import type { Emblem } from './hearts';

/**
 * Which emblem style to show for rings and dove: 'A' (Bold, the chosen set),
 * 'B' or 'C'. Change this one letter to swap those emblems on the page.
 */
export const EMBLEM_STYLE: 'A' | 'B' | 'C' = 'A';

/**
 * Which family emblem to use: 'pine-D' (the firs, Sydney's pick on Dec 4,
 * 2026) or 'house-A' (the designer's other finalist). Changing this one
 * value swaps the family emblem and the family example heart together.
 */
export const FAMILY_EMBLEM: 'pine-D' | 'house-A' = 'pine-D';

const FAMILY_HEART_IMAGE = {
  'pine-D': '/images/hearts/woh-heart-family-firs',
  'house-A': '/images/hearts/woh-heart-family',
} as const;

/** Artwork file for each emblem. */
const EMBLEM_FILES: Record<Emblem, string> = {
  'Firs (for family)': FAMILY_EMBLEM,
  'Rings (for love)': `ring-${EMBLEM_STYLE}`,
  'Dove (in memory)': `dove-${EMBLEM_STYLE}`,
};

/**
 * Where each emblem sits on the preview heart, copied from the designer's
 * own example hearts: its center (percent of the way down the heart) and
 * its width (percent of the heart's width). Every emblem is centered
 * left to right at 49%, like the examples.
 */
const EMBLEM_PLACEMENT: Record<string, { top: number; width: number }> = {
  'pine-D': { top: 75.5, width: 15 },
  'house-A': { top: 75.4, width: 11.4 },
  'ring-A': { top: 76.1, width: 12.4 },
  'dove-A': { top: 74.2, width: 14.1 },
};
const DEFAULT_PLACEMENT = { top: 75, width: 14 };

export interface EmblemPreview {
  src: string;
  top: number;
  width: number;
}

/** The white emblem for the preview heart, with where it sits. */
export function emblemPreview(emblem: string): EmblemPreview | undefined {
  const file = EMBLEM_FILES[emblem as Emblem];
  if (!file) return undefined;
  return { src: `/images/hearts/emblems/woh-emblem-${file}.svg`, ...(EMBLEM_PLACEMENT[file] ?? DEFAULT_PLACEMENT) };
}

/** The white emblem for the heart preview, or the black one for light backgrounds. */
export function emblemImage(emblem: string, color: 'white' | 'black' = 'white'): string | undefined {
  const file = EMBLEM_FILES[emblem as Emblem];
  if (!file) return undefined;
  const folder = color === 'black' ? '/images/hearts/emblems/black' : '/images/hearts/emblems';
  return `${folder}/woh-emblem-${file}.svg`;
}

export const IMAGES = {
  lamppost: '/images/hearts/woh-lamppost',
  heartClassic: '/images/hearts/woh-heart-classic',
  heartDoubleSided: '/images/hearts/woh-heart-double-sided',
  heartFamily: FAMILY_HEART_IMAGE[FAMILY_EMBLEM],
  heartLove: '/images/hearts/woh-heart-love',
  heartMemory: '/images/hearts/woh-heart-memory',
  heartBlank: '/images/hearts/woh-heart-blank',
  shareImage: '/images/hearts/woh-share-image.png',
};
