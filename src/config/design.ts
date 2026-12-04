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
 * Artwork file for each emblem. The family firs only come in one style
 * (pine-D, picked Dec 4, 2026 from graphics/family-finalists).
 */
const EMBLEM_FILES: Record<Emblem, string> = {
  'Firs (for family)': 'pine-D',
  'Rings (for love)': `ring-${EMBLEM_STYLE}`,
  'Dove (in memory)': `dove-${EMBLEM_STYLE}`,
};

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
  heartFamily: '/images/hearts/woh-heart-family-firs',
  heartLove: '/images/hearts/woh-heart-love',
  heartMemory: '/images/hearts/woh-heart-memory',
  heartBlank: '/images/hearts/woh-heart-blank',
  shareImage: '/images/hearts/woh-share-image.png',
};
