# Losers Bar & Grill store preview

Pitch preview for Losers (1911 Division St, Midtown Nashville), built from the Nashville Palace venue template
and re-themed to the Losers brand: neon boot + stars logo, black / neon yellow / red / blue, Bungee + Lobster type.

- All client content lives in `profile.json` (CSHQ client profile shape), including the real game-day food menu
  from losersmidtown.com/foodmenu. Drink list is placeholder rows with no prices until Losers sends theirs.
- In stock: the two items Losers already sells online (Losers Grey University $40, Grey Losers Horse tee $30),
  with their own product photos, tagged "In stock · ships from Losers".
- Made-to-order line: 19 pieces in 8 collections, all from the verified catalog (1717, SS4500, VC300A, EXP52BMR, 3610).
- Cover is the Losers street-sign ceiling photo from their site. Logo is their own file (img/losers-logo.png).
- Note: Losers already sells merch online, so the pitch is getting the room's foot traffic to it, not a new store.

Rebuild: `python3 src/build.py src/template.html src/art_block.js src/garments.json index.html`
