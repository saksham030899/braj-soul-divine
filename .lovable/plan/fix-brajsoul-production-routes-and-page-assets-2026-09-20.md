# Fix BrajSoul production routes and page assets

## Scope
- Keep the current BrajSoul design and all unrelated behavior unchanged.
- Repair only the requested routes, town imagery, homepage copy/link, and 404 experience.

## Changes
1. **Direct-opening route support**
   - Replace the incomplete production rewrite list with a single SPA fallback so `/trust`, all three `/stories/...` URLs, and future valid client routes load after refresh.
   - Keep the existing React routes intact.

2. **Trust and story pages**
   - Verify `/trust` renders its existing branded content.
   - Keep the existing story template and its three existing titles, images, summaries, and article content; add explicit fallback handling only if needed so each requested URL resolves reliably.

3. **Town hero images**
   - Verify the Vrindavan, Barsana, Gokul, and Nandgaon pages use valid local imported image assets.
   - Replace any broken reference with the matching stable local asset without changing page layout.

4. **Homepage corrections**
   - Ensure the sacred-town statistic displays `5`.
   - Point “और देखें” to `https://www.youtube.com/@BrajSoul108`.

5. **Branded 404**
   - Restyle the existing not-found page within the current dark devotional theme.
   - Add clear **Home** and **Get Yatra Plan** buttons using existing controls and navigation.

## Verification
- Open and refresh `/trust`, each requested story URL, all four affected town pages, and an unknown URL.
- Confirm town images load, the homepage count and YouTube destination are correct, both 404 buttons navigate correctly, and no console/runtime errors appear.
