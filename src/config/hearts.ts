/*
 * ===========================================================================
 * LOCKED HEART SETTINGS
 *
 * The rules for what fits on a heart, the emblems, and the exact Zeffy item
 * names and prices. The message planner on the page and the order checker
 * (phase 2) both read from this one file, so they always agree.
 *
 * This file is NOT editable in Pages CMS on purpose. A typo here would make
 * the planner tell people to pick a Zeffy item that doesn't exist, or let a
 * message through that the printer can't fit.
 *
 * If the board changes a price or item in Zeffy, change it here too (and in
 * Pages CMS under "Prices shown on the page").
 * ===========================================================================
 */

/** How many characters fit on each line of one side. Spaces count. */
export const LINE_LIMITS = [5, 9, 8] as const;

/** Line 1 must have text. Lines 2 and 3 are optional. */
export const LINE_REQUIRED = [true, false, false] as const;

/** The heart symbol. Typed as < and 3, it prints as one character. */
export const HEART_TOKEN = '<3';

/**
 * Hearts print exactly as typed: capital and small letters are both kept,
 * so "Mom" prints as "Mom" and "MOM" as "MOM". Nothing is forced into capitals.
 */

/** Punctuation the printer can do, besides letters, 0 to 9, space and <3. */
export const ALLOWED_PUNCTUATION = ['&', '!', '?', "'"] as const;

/**
 * Accented letters (like é, Ñ, ü, Ç, ö) are allowed, capital or small,
 * and print as typed. Each one counts as one character. This means a letter
 * A to Z with accent marks on it; other letters (like Ø, ß or letters from other alphabets) are
 * still not allowed.
 */
export const ACCENTED_LETTERS_ALLOWED = true;

/** Said in plain words wherever we explain the rules. */
export const ALLOWED_DESCRIPTION =
  "letters A to Z, capital or small (accented letters like é and Ñ too), numbers 0 to 9, spaces, & ! ? ' and the heart <3";

/** Emblems for Dedication hearts. Exact text, matching the Zeffy answers. */
export const EMBLEMS = [
  'Paper dolls (for family)',
  'Rings (for love)',
  'Dove (in memory)',
] as const;

export type Emblem = (typeof EMBLEMS)[number];

/** Only allowed on side 2 of a double-sided Dedication heart. */
export const NO_EMBLEM = 'No emblem on this side';

/** Extra cost of an emblem (single to Dedication) and of keeping a heart. */
export const EMBLEM_PRICE = 15;
export const KEEP_PRICE = 15;

export interface ZeffyItem {
  name: string;
  price: number;
  sides: 1 | 2;
  emblem: boolean;
  keep: boolean;
}

/** 2027 Zeffy items, exact names and prices, in the order Zeffy lists them. */
export const ZEFFY_ITEMS: readonly ZeffyItem[] = [
  { name: 'Single-sided Classic Heart', price: 40, sides: 1, emblem: false, keep: false },
  { name: 'Single-sided Dedication Heart', price: 55, sides: 1, emblem: true, keep: false },
  { name: 'Double-sided Classic Heart', price: 75, sides: 2, emblem: false, keep: false },
  { name: 'Double-sided Dedication Heart', price: 90, sides: 2, emblem: true, keep: false },
  { name: 'Double-sided Classic Heart - KEEP YOUR HEART', price: 90, sides: 2, emblem: false, keep: true },
  { name: 'Double-sided Dedication Heart - KEEP YOUR HEART', price: 105, sides: 2, emblem: true, keep: true },
];

/** Exact question labels in the 2027 Zeffy form. */
export const ZEFFY_QUESTIONS = {
  side1: {
    lines: [
      'Side 1, line 1 (up to 5 characters)',
      'Side 1, line 2 (up to 9 characters, optional)',
      'Side 1, line 3 (up to 8 characters, optional)',
    ],
    emblem: 'Side 1 emblem',
  },
  side2: {
    lines: [
      'Side 2, line 1 (up to 5 characters)',
      'Side 2, line 2 (up to 9 characters, optional)',
      'Side 2, line 3 (up to 8 characters, optional)',
    ],
    emblem: 'Side 2 emblem',
  },
  buyer: ['name', 'email', 'Country & State', 'Phone Number'],
} as const;

/**
 * Pre-sale Zeffy items (the order checker only). Pre-sale hearts have one
 * message. Double-sided pre-sale hearts get their side 2 message later.
 */
export const PRESALE_ITEMS = [
  { name: 'Classic Heart | Single Side', price: 35, sides: 1 },
  { name: 'Classic Heart | Double Sided', price: 65, sides: 2 },
  { name: 'Keep Your Heart - Add-On', price: 15, sides: 0 },
] as const;

/** Find the 2027 Zeffy item for a heart. Every combination has one. */
export function findZeffyItem(options: {
  sides: 1 | 2;
  emblem: boolean;
  keep: boolean;
}): ZeffyItem {
  // Keep Your Heart only exists for double-sided hearts.
  const keep = options.sides === 2 && options.keep;
  const item = ZEFFY_ITEMS.find(
    (candidate) =>
      candidate.sides === options.sides &&
      candidate.emblem === options.emblem &&
      candidate.keep === keep,
  );
  if (!item) {
    throw new Error(`No Zeffy item for ${JSON.stringify(options)}`);
  }
  return item;
}

/** Lowest and highest 2027 price, for search engines. */
export const PRICE_RANGE = {
  low: Math.min(...ZEFFY_ITEMS.map((item) => item.price)),
  high: Math.max(...ZEFFY_ITEMS.map((item) => item.price)),
};
