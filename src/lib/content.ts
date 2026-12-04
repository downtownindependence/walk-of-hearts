/*
 * Reads the content files that board members edit in Pages CMS
 * (src/data/*.json) and checks them. If something is missing or the wrong
 * kind of value, the build stops with a plain message instead of publishing
 * a broken page.
 */
import { z } from 'astro/zod';
import type { ImageMetadata } from 'astro';
import rawSale from '../data/sale.json';
import rawPage from '../data/page.json';
import rawFaq from '../data/faq.json';
import rawPhotos from '../data/photos.json';
import { KEEP_PRICE, findZeffyItem } from '../config/hearts';

export const SALE_STATUSES = [
  'coming-soon',
  'on-sale',
  'almost-gone',
  'sold-out',
  'closed',
] as const;

export type SaleStatus = (typeof SALE_STATUSES)[number];

/** Blank text becomes undefined, so the page can show "Coming soon". */
const optionalText = z
  .string()
  .nullish()
  .transform((value) => (value && value.trim() ? value.trim() : undefined));

const requiredText = z.string().trim().min(1);

const optionalDate = optionalText.refine(
  (value) => value === undefined || /^\d{4}-\d{2}-\d{2}$/.test(value),
  'Dates must look like 2027-01-08',
);

const optionalNumber = z
  .union([z.number(), z.string(), z.null()])
  .optional()
  .transform((value) => {
    if (value === null || value === undefined || value === '') return undefined;
    const number = Number(value);
    return Number.isFinite(number) ? number : undefined;
  });

const price = z.coerce.number().min(0);

const saleSchema = z.object({
  saleStatus: z.enum(SALE_STATUSES),
  heartsLeft: optionalNumber,
  orderCloseDate: optionalDate,
  displayWording: optionalText,
  displayStart: optionalDate,
  displayEnd: optionalDate,
  pickupDays: optionalText,
  pickupLocation: optionalText,
  zeffyUrl: z.string().trim().url(),
  prices: z.object({
    classicSingle: price,
    classicDouble: price,
    dedicationSingle: price,
    dedicationDouble: price,
    keep: price,
  }),
});

const titledText = z.object({ title: requiredText, text: requiredText });

const pageSchema = z.object({
  hero: z.object({
    title: requiredText,
    subtitle: requiredText,
    supportingLine: requiredText,
    buttonLabel: requiredText,
    zeffyLinkText: requiredText,
  }),
  deadlineBar: z.object({ hangLine: optionalText }),
  howItWorks: z.array(titledText).min(1),
  classicCard: titledText.extend({ doubleCaption: requiredText }),
  dedicationCard: titledText.extend({
    familyCaption: requiredText,
    loveCaption: requiredText,
    memoryCaption: requiredText,
  }),
  keepCard: titledText,
  orderSection: z.object({
    intro: requiredText,
    steps: z.array(requiredText),
    declineNote: optionalText,
  }),
  whyItMatters: z.object({
    text: requiredText,
    year: optionalNumber,
    heartsSold: optionalNumber,
    amountRaised: optionalNumber,
  }),
  keepAndPickup: z.object({ text: requiredText }),
  emailSignup: z.object({
    heading: requiredText,
    text: requiredText,
    thanks: requiredText,
  }),
  notFound: z.object({ heading: requiredText, text: requiredText, buttonLabel: requiredText }),
  share: z.object({ title: requiredText, description: requiredText }),
  contactEmail: z.string().trim().email(),
  links: z.object({
    mainSite: z.string().trim().url(),
    holidaySite: z.string().trim().url(),
  }),
});

const faqSchema = z.object({
  questions: z
    .array(z.object({ question: requiredText, answer: requiredText }))
    .default([]),
});

const photoSchema = z.object({ image: optionalText, alt: optionalText }).optional();

const photosSchema = z.object({
  why: photoSchema,
  share: photoSchema,
});

function parse<T>(schema: z.ZodType<T>, data: unknown, file: string): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    const problems = result.error.issues
      .map((issue) => `  - ${issue.path.join(' > ') || 'file'}: ${issue.message}`)
      .join('\n');
    throw new Error(`Something in ${file} needs fixing in Pages CMS:\n${problems}`);
  }
  return result.data;
}

export const sale = parse(saleSchema, rawSale, 'src/data/sale.json');
export const page = parse(pageSchema, rawPage, 'src/data/page.json');
export const faq = parse(faqSchema, rawFaq, 'src/data/faq.json').questions;
const photos = parse(photosSchema, rawPhotos, 'src/data/photos.json');

/* ---------------------------------------------------------------------------
 * Sale status
 * ------------------------------------------------------------------------- */

/** On sale and Almost gone show the order buttons and the planner. */
export const isSelling = sale.saleStatus === 'on-sale' || sale.saleStatus === 'almost-gone';

/* ---------------------------------------------------------------------------
 * Prices: warn during the build if the page and Zeffy disagree
 * ------------------------------------------------------------------------- */

const priceChecks: [string, number, number][] = [
  ['Classic single-sided', sale.prices.classicSingle, findZeffyItem({ sides: 1, emblem: false, keep: false }).price],
  ['Classic double-sided', sale.prices.classicDouble, findZeffyItem({ sides: 2, emblem: false, keep: false }).price],
  ['Dedication single-sided', sale.prices.dedicationSingle, findZeffyItem({ sides: 1, emblem: true, keep: false }).price],
  ['Dedication double-sided', sale.prices.dedicationDouble, findZeffyItem({ sides: 2, emblem: true, keep: false }).price],
  ['Keep Your Heart', sale.prices.keep, KEEP_PRICE],
];
for (const [label, shown, locked] of priceChecks) {
  if (shown !== locked) {
    console.warn(
      `[walk-of-hearts] ${label} shows $${shown} on the page, but the planner uses $${locked} ` +
        `from src/config/hearts.ts. Update one so they match the Zeffy price.`,
    );
  }
}

/* ---------------------------------------------------------------------------
 * Dates
 * ------------------------------------------------------------------------- */

/**
 * "2027-01-08" as "Friday, January 8". Read as a calendar date, not a moment
 * in time, so it never shifts a day when Cloudflare builds in UTC.
 */
export function formatDate(
  value: string | undefined,
  style: 'long' | 'short' = 'long',
): string | undefined {
  if (!value) return undefined;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.toLocaleDateString('en-US', {
    timeZone: 'UTC',
    weekday: style === 'long' ? 'long' : undefined,
    month: 'long',
    day: 'numeric',
  });
}

/** The display dates as one phrase, or undefined if not set yet. */
export function displayDates(): string | undefined {
  // Wording like "Beginning of February" wins over the exact dates.
  if (sale.displayWording) return sale.displayWording;
  const start = formatDate(sale.displayStart, 'short');
  const end = formatDate(sale.displayEnd, 'short');
  if (start && end) return `${start} to ${end}`;
  return start ? `Starting ${start}` : undefined;
}

export const COMING_SOON = 'Coming soon';

/**
 * An FAQ answer with "{display dates}" filled in from the display dates in
 * "Sale, dates and prices" (the same dates the pickup section shows). If
 * those dates are blank, the whole answer is "Coming soon".
 */
export function faqAnswer(answer: string): string {
  const token = /\{\s*display dates\s*\}/gi;
  if (!token.test(answer)) return answer;
  const dates = displayDates();
  return dates ? answer.replace(token, dates) : `${COMING_SOON}.`;
}

/**
 * Keeps "501(c)(3)" on one line by putting invisible word joiners between
 * its parts, so a narrow screen never splits it after "(c)".
 */
export function keepTogether(text: string): string {
  return text.replace(/501\s*\(c\)\s*\(3\)/gi, '501\u2060(c)\u2060(3)');
}

/* ---------------------------------------------------------------------------
 * Photos
 * ------------------------------------------------------------------------- */

/*
 * Photos uploaded in Pages CMS land in src/assets/uploads, and Pages CMS saves
 * them as "/uploads/name.jpg". Astro shrinks and converts them at build time.
 */
const uploads = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/uploads/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP}',
  { eager: true },
);

function findUpload(path: string | undefined): ImageMetadata | undefined {
  if (!path) return undefined;
  const name = path.split('/').pop();
  const match = Object.entries(uploads).find(([key]) => key.endsWith(`/${name}`));
  if (!match) {
    throw new Error(
      `The photo "${path}" was picked in Pages CMS, but no file with that name is in src/assets/uploads.`,
    );
  }
  return match[1].default;
}

export interface Photo {
  src: ImageMetadata;
  alt: string;
}

function resolvePhoto(
  entry: { image?: string; alt?: string } | undefined,
  label: string,
): Photo | undefined {
  const src = findUpload(entry?.image);
  if (!src) return undefined;
  if (!entry?.alt) {
    throw new Error(`The ${label} photo needs a description (alt text) in Pages CMS.`);
  }
  return { src, alt: entry.alt };
}

/** Optional photo in the "Why it matters" section. */
export const whyPhoto = resolvePhoto(photos.why, 'Why it matters');
/** Optional link preview photo. Without one, the designer's share image is used. */
export const sharePhoto = resolvePhoto(photos.share, 'link preview');

/* ---------------------------------------------------------------------------
 * Deadline bar
 * ------------------------------------------------------------------------- */

/** The green bar's text, for example "Orders close January 8 · Hearts go up at the beginning of February". */
export function deadlineBarText(): string {
  const closes = formatDate(sale.orderCloseDate, 'short');
  const first = {
    'coming-soon': 'Hearts go on sale soon',
    'on-sale': closes ? `Orders close ${closes}` : 'Order now',
    'almost-gone': closes ? `Almost gone · Orders close ${closes}` : 'Almost gone',
    'sold-out': 'Sold out · Thank you!',
    closed: 'Orders are closed · Thank you!',
  }[sale.saleStatus];
  return [first, page.deadlineBar.hangLine].filter(Boolean).join(' · ');
}
