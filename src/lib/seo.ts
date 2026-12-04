/*
 * Structured data (JSON-LD) that helps search engines understand the page:
 * one block for IDA as a nonprofit, and one for the Walk of Hearts event.
 * Built from the Pages CMS content, so it stays current on its own.
 */
import { PRICE_RANGE, ZEFFY_ITEMS } from '../config/hearts';
import { IMAGES } from '../config/design';
import { page, sale, type SaleStatus } from './content';

/** What search engines are told about whether hearts can be bought. */
const AVAILABILITY: Record<SaleStatus, string> = {
  'coming-soon': 'https://schema.org/PreOrder',
  'on-sale': 'https://schema.org/InStock',
  'almost-gone': 'https://schema.org/LimitedAvailability',
  'sold-out': 'https://schema.org/SoldOut',
  closed: 'https://schema.org/SoldOut',
};

const ADDRESS = {
  '@type': 'PostalAddress',
  addressLocality: 'Independence',
  addressRegion: 'OR',
  addressCountry: 'US',
};

export function buildStructuredData({ description, site }: { description: string; site: URL }) {
  const pageUrl = site.toString();
  const orgId = `${page.links.mainSite.replace(/\/$/, '')}/#organization`;

  const organization = {
    '@type': 'NGO',
    '@id': orgId,
    name: 'Independence Downtown Association',
    alternateName: 'IDA',
    url: page.links.mainSite,
    email: page.contactEmail,
    nonprofitStatus: 'https://schema.org/Nonprofit501c3',
    address: ADDRESS,
  };

  const event: Record<string, unknown> = {
    '@type': 'Event',
    name: 'Walk of Hearts 2027',
    description,
    url: pageUrl,
    // The designer's link preview picture, as a full address.
    image: new URL(IMAGES.shareImage, site).toString(),
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: {
      '@type': 'Place',
      name: 'Downtown Independence',
      address: ADDRESS,
    },
    organizer: { '@id': orgId },
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: 'USD',
      lowPrice: PRICE_RANGE.low,
      highPrice: PRICE_RANGE.high,
      offerCount: ZEFFY_ITEMS.length,
      availability: AVAILABILITY[sale.saleStatus],
      url: sale.zeffyUrl,
      // Orders close at the end of the close date, Oregon time.
      ...(sale.orderCloseDate && { validThrough: `${sale.orderCloseDate}T23:59:59-08:00` }),
    },
  };
  // Display dates are added once they're filled in, in Pages CMS.
  if (sale.displayStart) event.startDate = sale.displayStart;
  if (sale.displayEnd) event.endDate = sale.displayEnd;

  return { '@context': 'https://schema.org', '@graph': [organization, event] };
}
