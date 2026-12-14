# Riley Green's Duck Blind store preview

Pitch preview for Riley Green's Duck Blind (1913 Division St, Midtown Nashville; owners Riley Green and Steve Ford, same group as Losers Midtown).
Live: https://previews.centerstagehq.app/duck-blind/

Built Dec 13, 2026 with the client-merch-store system, replacing the Dec 12 Lovable draft (plain text art, bad placement).

- Review mode: no email gate in the preview (gate code kept, turn it on at go-live).
- Brand: the bar's real logo file (green beveled block letters #569c44 / #1e2a16, cream script #f3e7a6). Headings in Graduate, script in Sacramento.
- Three looks (A black + green default, B marsh paper, C mallard green + brown) switchable at the top.
- In stock: the bar's three existing items (Mallard hat, Marsh Tee, University crewneck, $40 each) with their real product photos, tagged "In stock · ships from Duck Blind". Confirm price, sizes and who ships before any sale.
- Eat & drink: printed-look Riley's BBQ Shack menu (only items the bar has published: ribs, pulled pork, burgers, sides, weekend brunch until 3 PM). No prices yet; get the real menu from the venue. Tap opens ordering with two ways (phone = upsell, or ticket for bar staff). Print button prints the sheet.
- Made-to-order line: 19 pieces on blanks that have real garment photos only (tee, hoodie, bomber, dad hat, beanie, bucket hat). Carl the Cowboy Corgi tee is held for the owners' OK.
- Placement uses the calibrated `B` table untouched. Every card was screenshot-checked front and back, desktop and phone, zero console errors.

Rebuild: `python3 src/build.py src/template.html src/art_block.js src/garments.json src/brand.json index.html`
