/*
 * Design settings: which artwork files the page uses. Not about the heart
 * rules (those live in hearts.ts). Safe for the designer to change.
 */
import type { Emblem } from './hearts';

/**
 * Which emblem style to show: 'A' (Bold, the chosen set), 'B' or 'C'.
 * Change this one letter to swap every emblem on the page.
 */
export const EMBLEM_STYLE: 'A' | 'B' | 'C' = 'A';

const EMBLEM_FILES: Record<Emblem, string> = {
  'Paw print (for a pet)': 'paw',
  'Rings (for love)': 'ring',
  'Dove (in memory)': 'dove',
};

/** The white emblem for the heart preview, or the black one for light backgrounds. */
export function emblemImage(emblem: string, color: 'white' | 'black' = 'white'): string | undefined {
  const file = EMBLEM_FILES[emblem as Emblem];
  if (!file) return undefined;
  const folder = color === 'black' ? '/images/hearts/emblems/black' : '/images/hearts/emblems';
  return `${folder}/woh-emblem-${file}-${EMBLEM_STYLE}.svg`;
}

export const IMAGES = {
  lamppost: '/images/hearts/woh-lamppost',
  heartClassic: '/images/hearts/woh-heart-classic',
  heartDoubleSided: '/images/hearts/woh-heart-double-sided',
  heartPet: '/images/hearts/woh-heart-pet',
  heartLove: '/images/hearts/woh-heart-love',
  heartMemory: '/images/hearts/woh-heart-memory',
  heartBlank: '/images/hearts/woh-heart-blank',
  shareImage: '/images/hearts/woh-share-image.png',
};
