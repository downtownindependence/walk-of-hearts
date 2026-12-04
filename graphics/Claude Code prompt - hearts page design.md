I'm adding the visual design to the Walk of Hearts order page (hearts.downtownindependence.com). The working skeleton is already built in this project. The finished design assets are in `~/Desktop/IDA/walk-of-hearts/graphics/website/`. Please style the page using the design system below.

Ground rules:
- Do not change how the order form works, how messages are validated or counted, or how buyers are handed off to Zeffy. This is a visual pass only.
- Keep any copy that is already editable in Pages CMS editable. Don't hardcode text that lives in the CMS. If you add new text, add it to the CMS config the same way the existing fields are set up.
- Look through the project first and tell me your plan in plain language before you change anything. Then make the changes, run the build, and tell me what changed and anything I need to check.

## 1. Move the assets in

Copy everything in `~/Desktop/IDA/walk-of-hearts/graphics/website/` into `public/images/hearts/` (keep the `emblems` subfolder). Use the `.webp` files on the page, with the matching `.png` as fallback where that's simple. Leave the `graphics` folder where it is; it's the design source we update from.

Files:
- `woh-lamppost` : hero illustration (tall, transparent background)
- `woh-heart-classic` : Classic heart example
- `woh-heart-double-sided` : two hearts showing side 1 and side 2
- `woh-heart-family`, `woh-heart-love`, `woh-heart-memory` : the three Dedication hearts (house, rings, dove)
- `woh-heart-blank` : empty heart for the live message preview
- `emblems/` : white emblems for the live preview. Use `woh-emblem-ring-A.svg` (love), `woh-emblem-dove-A.svg` (in memory of) and `woh-emblem-house-A.svg` (family). Put the family emblem file name in one config value, because we may switch it to `woh-emblem-pine-D.svg`.
- `woh-wordmark` : "Walk of Hearts / Independence, Oregon" lockup as an image (for places where live fonts aren't practical)
- `woh-share-image.png` : 1200x630 link preview image

## 2. Fonts

Self-host with Fontsource (npm): `@fontsource/kaushan-script`, `@fontsource/league-gothic`, `@fontsource/libre-franklin` (weights 400, 600, 700, 800). Exactly three fonts, no others.
- **Kaushan Script** = the "heart voice." Use it for the "Walk of Hearts" title and for message text in the live preview. Show messages exactly as the buyer types them, upper and lower case. Never force them to all caps.
- **League Gothic** = headlines, section labels, prices, dates, buttons. Always uppercase, letter-spacing about 0.04em to 0.12em.
- **Libre Franklin** = everything else (body, form labels, help text). 17px to 18px body on desktop, line-height 1.55.

## 3. Colors (CSS variables)

```css
:root{
  --heart-red:#C1272D;   /* the real hearts; primary accent, buttons */
  --heart-deep:#9E1C23;  /* hover/pressed red */
  --ink:#1E1B18;         /* cast iron: text, rules, outlines */
  --brass:#C9962E;       /* finials; decorative only, never for text on cream */
  --paper:#F6EFE3;       /* page background */
  --paper-deep:#EADFCB;  /* cards, alternating sections */
  --river-green:#013230; /* IDA anchor color: deadline bar, footer */
  --white:#FFFFFF;
}
```
Page background is `--paper`. No pure white page backgrounds and no gradients.

## 4. Components

- **Buttons:** `--heart-red` background, white League Gothic uppercase, about 26px, letter-spacing 0.06em, 4px radius, 3px solid `--ink` border, `box-shadow: 4px 4px 0 var(--ink)`. On hover, background `--heart-deep` and move it 2px down and right with the shadow shrinking to 2px (a pressed letterpress feel). Visible focus outline for keyboard users.
- **Cards:** `--paper-deep` background, 2px solid `--ink` border, 6px radius, no blur shadows.
- **Section labels:** League Gothic uppercase with a 2px `--ink` rule under them.
- **Deadline bar:** a full-width strip in `--river-green` with white League Gothic text: "ORDERS CLOSE JANUARY 8 · HEARTS HANG ALL FEBRUARY". Put it at the very top of the page and repeat it right above the order form.
- **Footer:** `--river-green` background, white text, "Independence Downtown Association" plus the existing footer content.

## 5. Page layout, top to bottom (adapt to what the skeleton already has)

1. **Deadline bar.**
2. **Hero:** two columns on desktop. Left: "Walk of Hearts" in Kaushan Script, `--heart-red`, very large (clamp(64px, 9vw, 132px)), line-height 0.95. Under it, "INDEPENDENCE, OREGON · FEBRUARY 2027" in League Gothic, `--ink`. Then one or two sentences of body copy from the CMS, then the main button ("GET YOUR HEART") that scrolls to the order form. Right: `woh-lamppost`, max-height about 640px, sitting on the bottom of the hero. On mobile, stack it: title, text, button, then the lamppost at about 60% width, centered.
3. **Pick your heart:** two cards side by side (stacked on mobile).
   - Classic: `woh-heart-classic` image, "CLASSIC HEART" label, prices $40 one side / $75 double-sided, short description. Show `woh-heart-double-sided` small under it with the caption "Double-sided: a different message on each side."
   - Dedication: the three images `woh-heart-family`, `woh-heart-love`, `woh-heart-memory` in a row, "DEDICATION HEART" label, prices $55 one side / $90 double-sided, captions "For family", "For love", "In memory of", and a line saying the emblem sits at the bottom of the heart and buyers choose one emblem per side.
   - Under both cards, a slim note for the add-on: "KEEP YOUR HEART +$15 (double-sided only). Pick it up downtown after February. We'll email pickup days."
   If prices or copy already exist in the CMS, pull from there instead of hardcoding.
4. **Order form + live preview:** keep the form exactly as it works now. Restyle the inputs: 2px `--ink` border, 4px radius, `--white` background, Libre Franklin 18px, `--heart-red` focus ring. The live preview uses `woh-heart-blank` as the heart, with the buyer's message on top in Kaushan Script, white, exactly as typed (no forced caps), centered, rotated about -9deg. Every line on a heart is the same font size: if any line is too wide to fit, shrink the whole message together (all lines by the same amount), never one line on its own. The message looks exactly the same whether or not there is an emblem. When a Dedication emblem is chosen, show the matching white emblem SVG at the bottom point of the heart, centered horizontally, about 17% of the heart's width, with its center about 78% of the way down the heart. The emblem never moves or resizes the message. For double-sided hearts, show a "SIDE 1 / SIDE 2" toggle above the preview.
5. **Footer.**

## 6. Details

- Add Open Graph and Twitter meta tags using `/images/hearts/woh-share-image.png` (1200x630), title "Walk of Hearts · Independence, Oregon", description "Put your words on a downtown lamppost all February. Order by January 8."
- Alt text: lamppost = "Illustration of a downtown Independence lamppost with two red hearts hanging from it"; each heart image describes its example message and emblem.
- Max content width about 1120px; generous spacing (sections about 96px apart on desktop, 64px on mobile).
- Check it at 375px wide (phone) and 1280px wide (laptop) and fix anything that overflows.
