# Losers Bar & Grill store preview

Pitch preview for Losers (1911 Division St, Midtown Nashville; same owner group as Riley Green's Duck Blind).
Live: https://previews.centerstagehq.app/losers/

Dec 15 rebuild on the current store system (same as Duck Blind), with every update made since the first build:
- Their real logo (from losersmidtown.com) leads: hero, every chest, every hat, beanie and bucket. New graphics are labeled "New designs by Center Stage HQ". No invented Losers logos.
- Three page looks at the top (A black + neon yellow default, B light, C wood).
- Hats: wide print box in the middle of the front panel so the wide Losers logo sits straight and centered; beanie gets a wide woven-label patch; bucket logo embroidered.
- Custom Shop boots mockup (CJ's custom Losers boot idea): 3 leathers, stars or logo inlay, name on the pull tab. Concept only, no boot maker named.
- In stock: Losers Grey University ($40, S-2XL) and Grey Losers Horse ($30, S and 2XL), real photos and prices from their store, "In stock · ships from Losers".
- Menu: the real Game Day Menu with prices from losersmidtown.com/foodmenu, printed-look sheet in their wood + green style, tap to order (phone or bar staff), print button. No upsell wording.
- No partner deal on the page. Email gate off in review mode. App Store badge in the footer.
- Art audit: shared/merch-audit/audit_art.py prints FAILS: 0 (centered, no tilts, nothing clipped, no words on lines). All 22 cards checked front and back on a contact sheet, desktop and phone, zero console errors.

Rebuild: `python3 src/build.py src/template.html src/art_block.js src/garments.json src/brand.json index.html`
- Dec 15: Losers boot beer mug mockup under the custom boots (CJ's ask): glass cowboy-boot mug, clear / frosted / smoke glass, etched stars or their real logo as a color decal, name on the glass.
- Dec 15: mug redrawn to match the real Final Touch Wild West Boot Glass (GG5026, 22 oz, with handle); Losers logo printed in black (img/losers-logo-black.png, one-color version of their real logo) is the default, black stars as the other option.
- Dec 17: partnership.mp4, 63s door-scan partnership video (free to get in, scan to get in, guest list in their CRM, example yearly math). Sources in duck-blind/src-video.
