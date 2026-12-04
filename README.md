# Walk of Hearts 2027

Landing page for the Independence Downtown Association's Walk of Hearts.
Visitors plan their heart message and order through Zeffy.

- Live address: https://hearts.downtownindependence.com
- Hosting: Cloudflare Pages (static output)
- Editing: Pages CMS at https://app.pagescms.org, set up by `.pages.yml`
- Orders: Zeffy (the page links to it; nothing is embedded)

## Local development

```
npm install
npm run dev      # http://localhost:4321
npm test         # checks the message rules
npm run build
```

## Where things live

| What | File |
| --- | --- |
| Heart rules, emblems, Zeffy items and prices (LOCKED, not in Pages CMS) | `src/config/hearts.ts` |
| Message cleaning, counting and checking (planner and phase 2 checker) | `src/lib/message.ts` |
| Tests for the message rules | `tests/message.test.ts` |
| Sale status, dates, pickup, Zeffy link, prices on the page | `src/data/sale.json` |
| Page text, contact email, footer links | `src/data/page.json` |
| FAQ | `src/data/faq.json` |
| Photos and their alt text | `src/data/photos.json` |
| Uploaded photos | `src/assets/uploads/` |
| Checks for the content files | `src/lib/content.ts` |
| Search engine data (JSON-LD) | `src/lib/seo.ts` |
| All colors, fonts and spacing | `src/styles/tokens.css` |
| Page sections | `src/components/` |
| The planner | `src/components/Planner.astro` |
| Email signup form | `src/components/EmailSignup.astro` |
| Email signup, the part that talks to EmailOctopus | `functions/api/subscribe.js` |
| Design artwork (lamppost, hearts, emblems, share image) | `public/images/hearts/` |
| Which emblem style (A, B or C) and artwork file names | `src/config/design.ts` |

## For the designer

Every color, font, size and spacing value is a CSS variable in
`src/styles/tokens.css`, following the IDA House Style Guide. Change them
there and the whole page follows. Section layouts are in the `<style>` block
of each file in `src/components/`. Fonts (Kaushan Script, League Gothic,
Libre Franklin) come from Fontsource and are loaded in
`src/layouts/BaseLayout.astro`.

All real text is live text. Only the example hearts, the lamppost and the
link preview image have words drawn into them, and each has a description.
To swap emblem styles, change `EMBLEM_STYLE` in `src/config/design.ts`.

## Sale status

Set in Pages CMS under "Sale, dates and prices". Nothing changes on its own.

| Status | What visitors see |
| --- | --- |
| Coming soon | No order buttons or planner. The top button points to the email signup. |
| On sale | Everything: order buttons, planner, phone order bar. |
| Almost gone | Same as On sale, with "Almost gone!" and the hearts left. |
| Sold out | No order buttons or planner. A thank-you line and the email signup. |
| Closed | Same as Sold out, with an "orders are closed" line. |

## Prices live in two places

Zeffy is the real price. The page shows prices from Pages CMS, and the
planner uses the locked prices in `src/config/hearts.ts`. If they ever
disagree, the build prints a warning naming the price to fix. To change a
price: Zeffy first, then Pages CMS, then `src/config/hearts.ts`.

## Email signup

The footer signup posts to `/api/subscribe`, a Cloudflare Pages Function
based on the Hop & Heritage site's. It is one general signup: everyone gets
all of IDA's emails. It tags people "Walk of Hearts", sets Connection to
"Community Member" when that's empty, and never touches EventOnly.
It needs, once, in Cloudflare Pages (this project > Settings > Variables and
Secrets, Production and Preview): `EMAILOCTOPUS_API_KEY` and
`EMAILOCTOPUS_LIST_ID`, the same values Hop & Heritage uses. Cloudflare keeps
these per project, so they must be added here too.

It only works on the live site or a Cloudflare preview, not with
`npm run dev`.

## Cloudflare Pages build settings

- Framework preset: Astro
- Build command: `npm run build`
- Build output directory: `dist`
- Environment variable: `NODE_VERSION` = `24.15.0` (Astro needs 22.23.4 or newer; this matches the Mac it was built on)

## Phase 2: order checker

A private page at `/checker` for checking the Zeffy CSV export (due before
January 4, 2027). `robots.txt` already blocks `/checker`, and the sitemap
leaves it out. It will reuse `src/lib/message.ts`, so the planner and the
checker always apply the same rules.
