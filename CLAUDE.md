# Walk of Hearts 2027 (hearts.downtownindependence.com)

Read this file first in every session. See README.md for where things live.

## Who you're working with
- Sydney, IDA board member (marketing and communications). NOT a developer. Plain language, small steps.
- Before anything Sydney has to click outside the terminal (GitHub, Cloudflare, Pages CMS, Zeffy, EmailOctopus), give exact click-by-click steps and wait. If unsure what a screen looks like, ask for a screenshot.
- NEVER use em dashes anywhere: page copy, comments, commit messages, replies.

## Setup (same as ida-holidays, decided)
- Astro static site, Cloudflare Pages, Pages CMS. Repo name: walk-of-hearts, under the IDA GitHub account (downtownindependence). Sydney's Mac's main GitHub login is performxpt, which can't push to IDA repos; push as downtownindependence (see ../ida-holidays/CLAUDE.md for how that repo does it).
- Every push to main rebuilds the live site.
- Live since Dec 3, 2026: Cloudflare Pages project walk-of-hearts (the "legacy Pages" flow, not Workers, because the signup is a Pages Function), NODE_VERSION 24.15.0 (Astro needs 22.23.4 or newer). Custom domain via a CNAME in Wix DNS: hearts to walk-of-hearts.pages.dev. Pages CMS reaches the repo because the Pages CMS GitHub app's repository access now lists walk-of-hearts next to ida-holidays.

## Rules that must not drift
- `src/config/hearts.ts` is the single source for line limits (5, 9, 8), allowed characters, emblems, Zeffy item names and prices, and Zeffy question labels. It is deliberately NOT in `.pages.yml`.
- The planner and the phase 2 checker both use `src/lib/message.ts`. Change rules there, never in a component. Run `npm test` after any change.
- The Zeffy button links to the Zeffy page in the same tab. Never embed Zeffy.
- The planner stores nothing and sends nothing.

## Decisions so far (Dec 3, 2026)
- Planner adds a "Keep my heart (+$15)" checkbox for double-sided hearts, so it can name the right Keep It item. Sydney approved the plan.
- Preview shows <3 as a heart symbol. Copy buttons copy "<3" as typed, since that's what goes into Zeffy.
- Blank CMS fields (display dates, pickup, refund) show "Coming soon".

## Changes after the live-site review (Dec 4, 2026)
- Accented letters (É, Ñ, Ü, Ç, Ö and any A to Z with accent marks) are ALLOWED and kept as typed. Each counts as one character. This replaces the original brief's "José is flagged". Set by ACCENTED_LETTERS_ALLOWED in src/config/hearts.ts. Letters like Ø, ß or other alphabets are still blocked.
- Every heart emoji becomes <3, including ❤️ (heart plus an invisible variation mark) and fire/bandage hearts. Leftover variation marks are stripped, because some phone keyboards send them as a separate key press.
- The planner shows every note on a line at once.
- Phones: the preview sits above the message boxes and stays pinned while typing; editing a side 2 box switches the preview to side 2.
- FAQ answers can use {display dates}, filled from the display dates in "Sale, dates and prices" ("Coming soon." if blank).
- 404 page at src/pages/404.astro, wording in Pages CMS ("Page not found wording"). Pages with noindex get no canonical link.
- Hearts print EXACTLY AS TYPED (Dec 4, 2026): no forced capitals anywhere (rules, planner boxes, preview, copy buttons, checker). This replaces the original brief's "printed ALL CAPS".
- Display wording is "Beginning of February" (sale.json displayWording, shown wherever display dates appear). displayStart 2027-02-01 stays for Google; displayEnd is blank. No "all February" or "February 1 to 28" anywhere in code or CMS copy. The designer's share image still has "all February" drawn in; it needs a new export from the designer.
- Zeffy Keep items are "Double-sided Classic Heart - KEEP YOUR HEART" ($90) and "Double-sided Dedication Heart - KEEP YOUR HEART" ($105).
- Decline line under both order buttons, CMS field orderSection.declineNote.
- Event JSON-LD includes the share image. "501(c)(3)" is kept on one line with word joiners (keepTogether in src/lib/content.ts).

## Visual design (Dec 3, 2026)
- Design source: `graphics/` in this repo. The designer's note says to leave it there; it's what we update from. Their note is graphics/"Claude Code prompt - hearts page design.md", next to the IDA House Style Guide. To update artwork: copy graphics/website/* into public/images/hearts/ (and graphics/emblems-for-printer/svg-black/* into public/images/hearts/emblems/black/).
- An older copy unzipped from Downloads sits in Desktop/IDA/Walk of Hearts design. Its pictures are pixel-identical to graphics/ (graphics/ files only add embedded content credentials). Safe for Sydney to delete.
- Emblem style letter (A, the Bold set) is one value in src/config/design.ts. Black emblem copies in emblems/black are for the light-background choice buttons.
- Fonts via Fontsource: Kaushan Script, League Gothic, Libre Franklin. Exactly three.
- Sydney's calls on conflicts between the note and her brief:
  - H1 combines both: script "Walk of Hearts" plus "Independence, Oregon · February 2027" inside one H1.
  - Main hero button "GET YOUR HEART" scrolls to the planner; a small link goes straight to Zeffy. The phone sticky bar also goes to the planner and hides while the planner is on screen.
  - Google title and description stay as in her brief (fixed in src/pages/index.astro). Facebook/text previews use the designer's wording (CMS "Link preview wording") and woh-share-image.png.
  - Email signup is based on Hop & Heritage's function (functions/api/subscribe.js), but it's ONE general signup with no choices: everyone gets all IDA emails. Tag "Walk of Hearts" only, Connection "Community Member" when empty, EventOnly never touched (Sydney, Dec 3, 2026: Walk of Hearts buyers are locals, unlike the festival crowd). The EmailOctopus list also has older tags "Walk of Hearts (All Time)", "Walk of Hearts 2026" and "Walk of Hearts 2027"; Sydney chose plain "Walk of Hearts". The holiday site never had EmailOctopus code.
- Preview: blank heart image, Kaushan white caps rotated -9deg, all lines shrink together, emblem placed per EMBLEM_PLACEMENT, Side 1 / Side 2 switch.
- Display wording "Beginning of February" (Sydney, Dec 4, 2026; replaces "all February").

## Waiting on Sydney
- EmailOctopus: put EMAILOCTOPUS_API_KEY and EMAILOCTOPUS_LIST_ID in the walk-of-hearts Cloudflare Pages project's variables (same values as Hop & Heritage; Cloudflare doesn't share them between projects). Sydney does this herself; never handle the key. Then test one real signup.
- Confirm contact email (info@downtownindependence.com for now) and footer links.
- Pickup details, refund policy, hearts left.
- Optional real photo for "Why it matters".
- Family emblem replaced Pet. Final pick (Sydney, Dec 4, 2026): the paper dolls, dolls-A, two grown-ups and a kid holding hands (earlier picks, firs and house, are retired). Emblem name "Paper dolls (for family)" in hearts.ts, white and black dolls-A SVGs in public/images/hearts/emblems, example heart woh-heart-family, caption "For family" (CMS field familyCaption). FAMILY_EMBLEM in src/config/design.ts names the file. Printer files and placement guide: graphics/printer-emblems. Still to do outside code: the emblem answer in Zeffy must read exactly "Paper dolls (for family)".
- Emblem placement on the preview copies the designer's own example hearts (EMBLEM_PLACEMENT in design.ts: center percent down, width percent), not the note's "17% wide at 78%", which pushed a wide emblem off the heart (Dec 4, 2026).
- Designer's update 2 (Dec 4) asked for a stop before renaming "pet" in the order flow and caps kept in validation. Sydney's own decisions (print as typed) take priority.
- Share image needs a new export without "all February".

## Phase 2: order checker at /checker (before Jan 4, 2027)
Not linked, noindex, blocked in robots.txt (already), no analytics, all in the browser. Needs a sample Zeffy CSV export from Sydney first. See the original brief in this session's history for the full list of checks and the three CSV downloads, with changes: accented letters are allowed and must NOT be flagged, capitals are kept exactly as typed (never forced), and a short list of words gets flagged for a volunteer to review (Dec 4, 2026; list still to come from Sydney). The checker uses checkLine and checkHeart from src/lib/message.ts, which already allow them.

## Development
Start the dev server in the background: `astro dev --background`. Manage it with `astro dev stop`, `astro dev status`, `astro dev logs`.
