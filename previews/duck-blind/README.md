# Riley Green's Duck Blind store preview

Pitch preview for Riley Green's Duck Blind (1913 Division St, Midtown Nashville; owners Riley Green and Steve Ford, same group as Losers Midtown).
Live: https://previews.centerstagehq.app/duck-blind/

Built Dec 13, 2026 with the client-merch-store system, replacing the Dec 12 Lovable draft (plain text art, bad placement).

- Review mode: no email gate in the preview (gate code kept, turn it on at go-live).
- Brand: the bar's real logo file (green beveled block letters #569c44 / #1e2a16, cream script #f3e7a6). Headings in Graduate, script in Sacramento.
- Three looks (A black + green default, B marsh paper, C mallard green + brown) switchable at the top.
- In stock: the bar's three existing items (Mallard hat, Marsh Tee, University crewneck, $40 each) with their real product photos, tagged "In stock · ships from Duck Blind". Confirm price, sizes and who ships before any sale.
- Eat & drink: printed-look Riley's BBQ Shack menu (only items the bar has published: ribs, pulled pork, burgers, sides, weekend brunch until 3 PM). No prices yet; get the real menu from the venue. Tap opens ordering with two ways (phone = upsell, or ticket for bar staff). Print button prints the sheet.
- Made-to-order line (Dec 13 rework): 16 loud college-crowd pieces starring Drake, the new mascot: Get Ducked Up, Tailgate King, Camo block, West End Edition (black + gold), House Divided (crimson vs orange, no school names), and Red Clay Edition = Riley's version (JSU QB1 07, Jacksonville Ala.) held for his team's OK. No school names or logos anywhere (licensing). Art in src/art_bold.js.
- Placement uses the calibrated `B` table untouched. Every card was screenshot-checked front and back, desktop and phone, zero console errors.

Rebuild: `python3 src/build.py src/template.html src/art_block.js src/garments.json src/brand.json index.html`

- Dec 13 audit: every design passes shared/merch-audit/audit_art.py (FAILS: 0). No tilts, all centered, no cut-off text. Old first-pass designs deleted.
- Dec 14: their real logo (the only official Duck Blind logo on their site) is on every chest, hat and beanie and leads the studio and logo suite. Drake and the graphics are labeled New designs by Center Stage HQ.
- Dec 14: real Game Day Menu with prices loaded from losersmidtown.com/foodmenu (shared Losers + Duck Blind menu). Page shows a teaser; print and the order screen show the full menu.
- Dec 14: Custom Shop duck call mockup at the top (3 finishes, stamp or sign-logo engraving, live name field, waitlist). New Heritage collection (decoy label, engraved stamp, hunt club crest; 7 pieces) right after Classics. Audit now also fails any lettering touching a line: all 12 designs pass.
- Dec 14: added "Call 'em in with us" Duck Call Night concept under the custom call (crowd call-in before the band, best caller wins a custom call, post and tag). Labeled as a concept; venue-owned, no Riley endorsement implied.
- Dec 14: removed the "Upsell" label from the phone-ordering option. Never show upsell wording on client pages.
- Dec 17: partnership.mp4, 63s door-scan partnership video (free to get in, scan to get in, guest list in their CRM, example yearly math). Sources in duck-blind/src-video.
