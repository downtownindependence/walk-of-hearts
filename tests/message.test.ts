import { describe, expect, it } from 'vitest';
import { findZeffyItem, PRICE_RANGE, ZEFFY_ITEMS } from '../src/config/hearts';
import {
  checkHeart,
  checkLine,
  cleanWhileTyping,
  countCharacters,
  normalize,
} from '../src/lib/message';

describe('counting characters', () => {
  it('counts "I <3 U" as 5 characters, which fits line 1', () => {
    expect(countCharacters('I <3 U')).toBe(5);
    expect(checkLine('I <3 U', 0).issues).toEqual([]);
  });

  it('counts spaces', () => {
    expect(countCharacters('A B')).toBe(3);
  });

  it('counts <3 as one character', () => {
    expect(countCharacters('<3<3<3')).toBe(3);
  });
});

describe('line limits', () => {
  it('flags "GRANDMA" as too long for line 1', () => {
    const result = checkLine('GRANDMA', 0);
    expect(result.issues).toEqual([{ type: 'too-long', line: 1, length: 7, limit: 5 }]);
  });

  it('lets "GRANDMA" fit on line 2 (9) and line 3 (8)', () => {
    expect(checkLine('GRANDMA', 1).issues).toEqual([]);
    expect(checkLine('GRANDMA', 2).issues).toEqual([]);
  });

  it('flags an empty line 1 but not empty lines 2 and 3', () => {
    expect(checkLine('', 0).issues).toEqual([{ type: 'empty', line: 1 }]);
    expect(checkLine('', 1).issues).toEqual([]);
    expect(checkLine('  ', 2).issues).toEqual([]);
  });
});

describe('allowed characters', () => {
  it('passes "JOSE"', () => {
    expect(checkLine('JOSE', 0).issues).toEqual([]);
  });

  it('keeps "Jose" exactly as typed, with no forced capitals', () => {
    const result = checkLine('Jose', 0);
    expect(result.text).toBe('Jose');
    expect(result.issues).toEqual([]);
  });

  it('keeps "José" as "José" and counts it as 4 characters', () => {
    const result = checkLine('José', 0);
    expect(result.text).toBe('José');
    expect(result.length).toBe(4);
    expect(result.issues).toEqual([]);
    expect(cleanWhileTyping('José', 5)).toEqual({ text: 'José', blocked: [], cutOff: false });
  });

  it('keeps an accent typed as a separate mark (e plus combining accent) as one character', () => {
    const result = checkLine('Jose\u0301', 0);
    expect(result.text).toBe('José');
    expect(result.length).toBe(4);
    expect(result.issues).toEqual([]);
  });

  it('allows other accented letters like É, Ñ, Ü, Ç and Ö, capital or small', () => {
    expect(checkLine('éñüçö', 0)).toMatchObject({ text: 'éñüçö', length: 5, issues: [] });
    expect(checkLine('ÉÑÜÇÖ', 0)).toMatchObject({ text: 'ÉÑÜÇÖ', length: 5, issues: [] });
  });

  it('still flags letters that are not A to Z with accents, like Ø and ß', () => {
    const result = checkLine('ØSß', 0);
    expect(result.issues[0]).toMatchObject({ type: 'not-allowed' });
  });

  it('flags an emoji that is not a heart', () => {
    const result = checkLine('HI 😀', 0);
    expect(result.issues).toEqual([
      { type: 'not-allowed', line: 1, characters: [{ char: '😀', kind: 'emoji' }] },
    ]);
  });

  it('flags other symbols like @ and #', () => {
    const result = checkLine('A@B#', 0);
    const issue = result.issues[0];
    expect(issue.type).toBe('not-allowed');
    if (issue.type === 'not-allowed') {
      expect(issue.characters.map((c) => c.char)).toEqual(['@', '#']);
    }
  });

  it("allows & ! ? ' and numbers", () => {
    expect(checkLine("A&B!?'1", 1).issues).toEqual([]);
  });

  it('flags a lone < that is not part of <3', () => {
    expect(checkLine('A < B', 0).issues[0]).toMatchObject({ type: 'not-allowed' });
  });
});

describe('auto-fixes', () => {
  it('turns a curly apostrophe into a straight one', () => {
    const result = normalize('MOM’S');
    expect(result.text).toBe("MOM'S");
    expect(result.fixes).toContain('apostrophe');
  });

  it('turns emoji hearts into <3', () => {
    expect(normalize('I ❤️ U').text).toBe('I <3 U');
    expect(normalize('\u{1F495}').text).toBe('<3');
    expect(countCharacters(normalize('I ❤️ U').text)).toBe(5);
  });

  it('turns "I ❤️ U" (a red heart plus the invisible emoji mark) into "I <3 U"', () => {
    expect('I ❤️ U').toBe('I \u2764\uFE0F U');
    expect(normalize('I ❤️ U').text).toBe('I <3 U');
    expect(cleanWhileTyping('I ❤️ U', 5)).toEqual({ text: 'I <3 U', blocked: [], cutOff: false });
  });

  it('turns "I ♥️ U" into "I <3 U"', () => {
    expect(normalize('I ♥️ U').text).toBe('I <3 U');
    expect(cleanWhileTyping('I ♥️ U', 5).text).toBe('I <3 U');
  });

  it('turns every heart emoji into <3', () => {
    const hearts = ['❤️', '♥️', '♥', '💕', '💖', '💗', '💓', '💞', '💘', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎'];
    for (const heart of hearts) {
      expect(cleanWhileTyping(heart, 5).text, heart).toBe('<3');
    }
  });

  it('strips a leftover emoji mark that arrives after the heart became <3', () => {
    // Some phone keyboards send the mark as its own key press.
    expect(cleanWhileTyping('I <3\uFE0F', 5)).toEqual({ text: 'I <3', blocked: [], cutOff: false });
    expect(normalize('A\uFE0FB\uFE0E').text).toBe('AB');
  });

  it('collapses double spaces', () => {
    expect(normalize('A   B').text).toBe('A B');
  });

  it('keeps capital and small letters exactly as typed', () => {
    expect(normalize('love you').text).toBe('love you');
    expect(normalize('Love You MOM').text).toBe('Love You MOM');
    expect(normalize('love you').fixes).toEqual([]);
    expect(cleanWhileTyping('Mom <3', 9).text).toBe('Mom <3');
  });
});

describe('cleaning while typing (the planner)', () => {
  it('never lets a line go over its limit', () => {
    const result = cleanWhileTyping('GRANDMA', 5);
    expect(result.text).toBe('GRAND');
    expect(result.cutOff).toBe(true);
  });

  it('takes out characters that are not allowed and says which', () => {
    const result = cleanWhileTyping('hi@', 5);
    expect(result.text).toBe('hi');
    expect(result.blocked).toEqual([{ char: '@', kind: 'other' }]);
  });

  it('keeps a < at the end so people can finish typing <3', () => {
    expect(cleanWhileTyping('I <', 5).text).toBe('I <');
    expect(cleanWhileTyping('I <3', 5).text).toBe('I <3');
  });

  it('removes a leftover < and outer spaces when the person leaves the box', () => {
    expect(cleanWhileTyping('HI <', 5, { final: true }).text).toBe('HI');
  });

  it('lets <3 fit as the last character on a full line', () => {
    expect(cleanWhileTyping('ABCD<3', 5).text).toBe('ABCD<3');
  });
});

describe('whole hearts', () => {
  it('flags a Dedication heart with no emblem', () => {
    const result = checkHeart({ sides: 1, dedication: true, side1: { lines: ['MAX', '', ''] } });
    expect(result.issues).toEqual([{ type: 'missing-emblem', side: 1 }]);
  });

  it('flags a double-sided heart with no side 2', () => {
    const result = checkHeart({
      sides: 2,
      dedication: false,
      side1: { lines: ['MAX', '', ''] },
      side2: { lines: ['', '', ''] },
    });
    expect(result.issues).toEqual([{ type: 'missing-side-2' }]);
  });

  it('accepts "No emblem on this side" only on side 2', () => {
    const ok = checkHeart({
      sides: 2,
      dedication: true,
      side1: { lines: ['MAX'], emblem: 'Paper dolls (for family)' },
      side2: { lines: ['GOOD', 'BOY'], emblem: 'No emblem on this side' },
    });
    expect(ok.issues).toEqual([]);

    const bad = checkHeart({
      sides: 1,
      dedication: true,
      side1: { lines: ['MAX'], emblem: 'No emblem on this side' },
    });
    expect(bad.issues[0]).toMatchObject({ type: 'unknown-emblem', side: 1 });
  });
});

describe('Zeffy items', () => {
  it('has six 2027 items from $40 to $105', () => {
    expect(ZEFFY_ITEMS).toHaveLength(6);
    expect(PRICE_RANGE).toEqual({ low: 40, high: 105 });
  });

  it('picks the right item for each choice', () => {
    expect(findZeffyItem({ sides: 1, emblem: false, keep: false }).name).toBe('Single-sided Classic Heart');
    expect(findZeffyItem({ sides: 2, emblem: true, keep: false })).toMatchObject({
      name: 'Double-sided Dedication Heart',
      price: 90,
    });
    expect(findZeffyItem({ sides: 2, emblem: true, keep: true }).price).toBe(105);
  });

  it('uses the exact Zeffy names for the two Keep Your Heart items', () => {
    expect(findZeffyItem({ sides: 2, emblem: false, keep: true })).toMatchObject({
      name: 'Double-sided Classic Heart - KEEP YOUR HEART',
      price: 90,
    });
    expect(findZeffyItem({ sides: 2, emblem: true, keep: true })).toMatchObject({
      name: 'Double-sided Dedication Heart - KEEP YOUR HEART',
      price: 105,
    });
  });

  it('ignores Keep for single-sided hearts (Keep is double-sided only)', () => {
    expect(findZeffyItem({ sides: 1, emblem: true, keep: true }).name).toBe('Single-sided Dedication Heart');
  });
});
