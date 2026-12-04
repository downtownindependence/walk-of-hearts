/*
 * The heart message rules: cleaning up what people type, counting characters,
 * and checking a line or a whole heart.
 *
 * The planner on the page uses this while people type. The order checker
 * (phase 2) will use the same code on the Zeffy export, so both always agree.
 * All limits and allowed characters come from src/config/hearts.ts.
 */
import {
  ACCENTED_LETTERS_ALLOWED,
  ALLOWED_DESCRIPTION,
  EMBLEMS,
  HEART_TOKEN,
  LINE_LIMITS,
  LINE_REQUIRED,
  NO_EMBLEM,
} from '../config/hearts';

/* ---------------------------------------------------------------------------
 * Auto-fixes
 * ------------------------------------------------------------------------- */

/**
 * Emoji and symbol hearts that become <3: ❤ ♥ ♡ ❣ and every colored or
 * decorated heart emoji (💓 💔 💕 💖 💗 💘 💙 💚 💛 💜 💝 💞 💟 🖤 🤍 🤎 🧡
 * 🩵 🩶 🩷). Phone keyboards often add an invisible "show as emoji" mark
 * after a heart (❤️ is ❤ plus that mark), so it is taken along. So are the
 * fire and bandage hearts, which are a heart joined to a second emoji.
 */
const HEART_SYMBOLS =
  /(?:[❤♥♡❣]|[\u{1F493}-\u{1F49F}]|\u{1F5A4}|\u{1F90D}|\u{1F90E}|\u{1F9E1}|[\u{1FA75}-\u{1FA77}])[\uFE0E\uFE0F]?(?:\u200D(?:\u{1F525}|\u{1FA79}))?/gu;

/**
 * Invisible "show as emoji" or "show as text" marks left over on their own.
 * Some phone keyboards send the mark as a separate key press after the
 * heart has already turned into <3, and it would otherwise stick to the 3.
 */
const VARIATION_MARKS = /[\uFE00-\uFE0F]/g;

/** Curly and look-alike apostrophes that become a straight one. */
const APOSTROPHES = /[‘’‚‛′ʼ`´＇]/g;

/** Tabs, non-breaking spaces and other odd spaces that become a plain space. */
const ODD_SPACES = /[\t  -   　]/g;

export type AutoFix = 'capitals' | 'apostrophe' | 'heart' | 'spaces';

export interface Normalized {
  text: string;
  fixes: AutoFix[];
}

/**
 * Apply the automatic fixes: capitals, straight apostrophes, emoji hearts to
 * <3, and single spaces. Never removes a character people meant to type.
 * With trim, also removes spaces at the start and end.
 */
export function normalize(raw: string, options: { trim?: boolean } = {}): Normalized {
  const fixes = new Set<AutoFix>();
  // Join accents to their letters, so "e" plus an accent mark counts as one.
  let text = raw.normalize('NFC');

  const step = (pattern: RegExp, replacement: string, fix: AutoFix) => {
    const next = text.replace(pattern, replacement);
    if (next !== text) fixes.add(fix);
    text = next;
  };

  step(HEART_SYMBOLS, HEART_TOKEN, 'heart');
  text = text.replace(VARIATION_MARKS, '');
  step(APOSTROPHES, "'", 'apostrophe');
  text = text.replace(ODD_SPACES, ' ');

  const upper = text.toUpperCase();
  if (upper !== text) fixes.add('capitals');
  text = upper;

  step(/ {2,}/g, ' ', 'spaces');
  if (options.trim) {
    const trimmed = text.trim();
    if (trimmed !== text) fixes.add('spaces');
    text = trimmed;
  }
  return { text, fixes: [...fixes] };
}

/* ---------------------------------------------------------------------------
 * Counting
 * ------------------------------------------------------------------------- */

const segmenter =
  typeof Intl !== 'undefined' && 'Segmenter' in Intl
    ? new Intl.Segmenter('en', { granularity: 'grapheme' })
    : undefined;

/**
 * Split text into the characters the printer sees. "<3" is one character,
 * and an emoji made of several parts (like a thumbs up with skin tone) is one.
 */
export function splitCharacters(text: string): string[] {
  const pieces = segmenter
    ? Array.from(segmenter.segment(text), (part) => part.segment)
    : Array.from(text);
  const result: string[] = [];
  for (let i = 0; i < pieces.length; i++) {
    if (pieces[i] === '<' && pieces[i + 1] === '3') {
      result.push(HEART_TOKEN);
      i++;
    } else {
      result.push(pieces[i]);
    }
  }
  return result;
}

/** How many characters a line uses on the heart. Spaces count; <3 counts as one. */
export function countCharacters(text: string): number {
  return splitCharacters(text).length;
}

/* ---------------------------------------------------------------------------
 * Allowed characters
 * ------------------------------------------------------------------------- */

/** Why a character can't be printed. */
export type BlockedKind = 'letter' | 'emoji' | 'other';

export interface BlockedCharacter {
  char: string;
  kind: BlockedKind;
}

/** A capital A to Z with one or more accent marks, like É or Ñ. */
function isAccentedCapital(char: string): boolean {
  return /^[A-Z]\p{M}+$/u.test(char.normalize('NFD'));
}

export function isAllowed(char: string): boolean {
  if (char === HEART_TOKEN || /^[A-Z0-9 &!?']$/.test(char)) return true;
  return ACCENTED_LETTERS_ALLOWED && isAccentedCapital(char);
}

/** Explain why a character isn't allowed, or return undefined if it is. */
export function classifyCharacter(char: string): BlockedCharacter | undefined {
  if (isAllowed(char)) return undefined;
  if (/\p{L}/u.test(char)) return { char, kind: 'letter' };
  if (/\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(char)) {
    return { char, kind: 'emoji' };
  }
  return { char, kind: 'other' };
}

/** A plain-language sentence explaining why a character was blocked. */
export function explainBlocked(blocked: BlockedCharacter): string {
  switch (blocked.kind) {
    case 'letter':
      return `Hearts can only print the letters A to Z (accented letters like É are fine), so "${blocked.char}" can't be used.`;
    case 'emoji':
      return 'Hearts can\'t print emoji. A heart emoji is fine: it turns into <3.';
    default:
      if (blocked.char === '<') {
        return 'The < sign only works as part of the heart <3.';
      }
      return `Hearts can't print "${blocked.char}". You can use ${ALLOWED_DESCRIPTION}.`;
  }
}

/* ---------------------------------------------------------------------------
 * Cleaning a line while someone types (the planner)
 * ------------------------------------------------------------------------- */

export interface TypingResult {
  /** The cleaned text to put back in the box. */
  text: string;
  /** Characters that were taken out, in the order they appeared. */
  blocked: BlockedCharacter[];
  /** True when the end of the line was cut off to stay within the limit. */
  cutOff: boolean;
}

/**
 * Clean a line the way the planner does: apply the auto-fixes, take out
 * characters the printer can't do, and never go over the limit.
 *
 * While typing (final false), a "<" at the very end is kept, so people can
 * type the heart <3 one key at a time. When they leave the box (final true),
 * a leftover "<" and any spaces at the start or end are removed.
 */
export function cleanWhileTyping(
  raw: string,
  limit: number,
  options: { final?: boolean } = {},
): TypingResult {
  const { text: fixed } = normalize(raw);
  // A space at the start of a line just wastes a character.
  const characters = splitCharacters(fixed.replace(/^ +/, ''));
  const blocked: BlockedCharacter[] = [];
  const kept: string[] = [];

  characters.forEach((char, index) => {
    const isLast = index === characters.length - 1;
    if (char === '<' && isLast && !options.final) {
      kept.push(char);
      return;
    }
    const problem = classifyCharacter(char);
    if (problem) blocked.push(problem);
    else kept.push(char);
  });

  let result = kept.join('').replace(/ {2,}/g, ' ');
  let resultCharacters = splitCharacters(result);
  let cutOff = false;
  if (resultCharacters.length > limit) {
    resultCharacters = resultCharacters.slice(0, limit);
    result = resultCharacters.join('');
    cutOff = true;
  }
  if (options.final) result = result.trim();
  return { text: result, blocked, cutOff };
}

/* ---------------------------------------------------------------------------
 * Checking a finished line or heart (the order checker, and tests)
 * ------------------------------------------------------------------------- */

export type LineIssue =
  | { type: 'empty'; line: number }
  | { type: 'too-long'; line: number; length: number; limit: number }
  | { type: 'not-allowed'; line: number; characters: BlockedCharacter[] };

export interface LineCheck {
  /** The line after auto-fixes. */
  text: string;
  length: number;
  limit: number;
  fixes: AutoFix[];
  issues: LineIssue[];
}

/**
 * Check one line of a heart. lineIndex is 0, 1 or 2. Applies the auto-fixes
 * first, then flags anything still wrong. Nothing is removed or cut off here,
 * so a person can decide what the buyer meant.
 */
export function checkLine(raw: string, lineIndex: number): LineCheck {
  const limit = LINE_LIMITS[lineIndex];
  const { text, fixes } = normalize(raw ?? '', { trim: true });
  const characters = splitCharacters(text);
  const issues: LineIssue[] = [];
  const line = lineIndex + 1;

  if (characters.length === 0 && LINE_REQUIRED[lineIndex]) {
    issues.push({ type: 'empty', line });
  }
  if (characters.length > limit) {
    issues.push({ type: 'too-long', line, length: characters.length, limit });
  }
  const blocked = characters
    .map(classifyCharacter)
    .filter((problem): problem is BlockedCharacter => problem !== undefined);
  if (blocked.length > 0) {
    issues.push({ type: 'not-allowed', line, characters: blocked });
  }
  return { text, length: characters.length, limit, fixes, issues };
}

export interface SideInput {
  lines: string[];
  emblem?: string;
}

export interface HeartInput {
  sides: 1 | 2;
  /** True for Dedication hearts, which come with an emblem. */
  dedication: boolean;
  side1: SideInput;
  side2?: SideInput;
}

export type HeartIssue =
  | (LineIssue & { side: 1 | 2 })
  | { type: 'missing-side-2' }
  | { type: 'missing-emblem'; side: 1 | 2 }
  | { type: 'unknown-emblem'; side: 1 | 2; emblem: string }
  | { type: 'emblem-not-paid'; side: 1 | 2; emblem: string };

export interface HeartCheck {
  side1: LineCheck[];
  side2?: LineCheck[];
  issues: HeartIssue[];
}

const isBlank = (value: string | undefined) => !value || value.trim() === '';

function checkEmblem(
  side: 1 | 2,
  emblem: string | undefined,
  dedication: boolean,
  issues: HeartIssue[],
) {
  const value = emblem?.trim() ?? '';
  const allowed: readonly string[] = side === 2 ? [...EMBLEMS, NO_EMBLEM] : EMBLEMS;

  if (!dedication) {
    if (value && value !== NO_EMBLEM) {
      issues.push({ type: 'emblem-not-paid', side, emblem: value });
    }
    return;
  }
  if (!value) issues.push({ type: 'missing-emblem', side });
  else if (!allowed.includes(value)) issues.push({ type: 'unknown-emblem', side, emblem: value });
}

/** Check a whole heart: every line, side 2 if double-sided, and emblems. */
export function checkHeart(heart: HeartInput): HeartCheck {
  const issues: HeartIssue[] = [];
  const checkSide = (side: 1 | 2, input: SideInput | undefined) => {
    const lines = [0, 1, 2].map((index) => checkLine(input?.lines[index] ?? '', index));
    lines.forEach((result) => {
      result.issues.forEach((issue) => issues.push({ ...issue, side }));
    });
    return lines;
  };

  const side1 = checkSide(1, heart.side1);
  checkEmblem(1, heart.side1.emblem, heart.dedication, issues);

  let side2: LineCheck[] | undefined;
  if (heart.sides === 2) {
    const side2Empty = !heart.side2 || heart.side2.lines.every(isBlank);
    if (side2Empty) {
      issues.push({ type: 'missing-side-2' });
    } else {
      side2 = checkSide(2, heart.side2);
      checkEmblem(2, heart.side2?.emblem, heart.dedication, issues);
    }
  }
  return { side1, side2, issues };
}
