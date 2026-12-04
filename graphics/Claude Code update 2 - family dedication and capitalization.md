Design update for the Walk of Hearts page. Please tell me your plan in plain language before changing anything, then make the changes, run the build, and tell me what changed.

1. **Refresh the images.** Copy everything in `~/Desktop/IDA/walk-of-hearts/graphics/website/` into `public/images/hearts/` again, overwriting the old files (including the `emblems` subfolder). Several images changed: the messages are no longer all caps, the paw heart is gone from the lamppost and share image, and there is a new `woh-heart-family` image. Don't copy `woh-heart-pet` if you find it; it's retired. If `public/images/hearts/woh-heart-pet.*` exists and nothing uses it after step 2, tell me so I can delete it.

2. **The Pet dedication is now Family.** Everywhere the page shows the dedication options, change Pet to Family:
   - Caption "For a pet" becomes "For family".
   - The image `woh-heart-pet` becomes `woh-heart-family`.
   - The emblem for this option in the live preview is `emblems/woh-emblem-pine-D.svg` (three fir trees). Keep the family emblem file name in one config value, because we may switch it to `woh-emblem-house-A.svg`.
   - Update any CMS copy or alt text that mentions a pet or a paw.

   **Before you change anything the order form submits** (option values, field names, what gets sent to Zeffy, or what lands in the order spreadsheet), stop and list for me every place the word "pet" is used in the form and order flow. I need to check that against Zeffy and the printer spreadsheet first.

3. **No more forced all caps.** In the live preview, show the buyer's message exactly as typed, in upper and lower case. If the form or the preview converts messages to uppercase anywhere (CSS `text-transform`, JavaScript `.toUpperCase()`, or anything else), tell me where. Remove it from the preview only. Do not change what the form submits or how it validates or counts characters without asking me first.
