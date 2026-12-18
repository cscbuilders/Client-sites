# Morgan Wallen's This Bar store preview

Pitch preview for Morgan Wallen's This Bar & Tennessee Kitchen (107 4th Ave N, Nashville; run by TC Restaurant Group).
Live: https://previews.centerstagehq.app/this-bar/

Built Dec 17, 2026 with the shared store kit (`shared/store-kit`, code `tb`). Rebuild: `python3 shared/store-kit/build.py previews tb`

- They already sell online (shop.mwthisbar.com, Shopify, 83 products on Dec 17, 2026). CJ chose to pitch anyway: keep their store, add what it can't do. Their own items show as "In stock · ships from This Bar" with their real product photos.
- New "The plan" section (store-kit `CFG.pitch`, hidden for every other store): now vs could-run table from their products.json, order flow, example-numbers calculator, free 30-day test. The print/fulfillment partner is never named on the page.
- Signature piece: custom folding tailgate chair (`MOCK.chair` in shared/store-kit/mock.js), 4 fabrics, 4 back prints, name across the top. "Mugshot Edition" is a locked concept tile only: no photo or likeness of Morgan Wallen, and it can't go on sale without written OK from his team.
- Menu: their real published menu; prices only where they publish them (Southern Comfort).
- Brand: their real logo (cream + dark recolor), cover photo from their own site (foggy trees), colors from their site CSS (#E3DFC8 cream, #FF8200 orange, #34657F blue). Bebas Neue stands in for their Veneer font.
- No mascot yet (section hides itself when there's no figure).
- Art audit: FAILS 0.
- Dec 17: "Now vs could be" section (store-kit `CFG.compare`): their real store photos and facts next to 8 mockups of their real logo on American Stock's own product photos (`as/`), plus an American Stock strip (American-made blank tee and True Stock line, 5% of every order donated with veterans first, already makes merch for Nashville artists). CJ asked to name and feature American Stock here, so the supplier is named on this page. "Made in USA" badges only on the American Stock Blank tee, the only piece their listing calls made in USA. Don't call them veteran-owned unless CJ confirms it.
- Dec 17 (later): hats fixed. Truckers now use their own stacked wordmark (as on their real hats, cut from their logo with the Tennessee outline removed: brand/L/tb_sl, tb_sd), placed with the hat's perspective; the camo patch is warped to the panel too. Collection limited to what American Stock makes (CFG.pr/pri): their made-in-USA heavyweight blank tee, premium hoodie and twill cap. Beanies, bucket hats and bombers removed because American Stock doesn't list them. The tailgate chair is a CSHQ custom-shop piece, not American Stock.
- Dec 17: 80s vertical cartoon pitch video at /this-bar/pitch.mp4 (source in src-video/: scene.tpl.html drawn in SVG, render.py films it, music.py makes the backing track). No likeness of Morgan Wallen; generic couple and band.
- Dec 17 (v2): pitch.mp4 replaced: 70s, real-looking photos (Canva AI, generic people, no Morgan likeness), phone scroll of the live page (skips the money/calculator section), narration (Speko, ElevenLabs 'Roger'), original low background track. Source in src-video2/.
- Dec 17 (v3): pitch.mp4 now 100s: happier photos, 'how it runs today' filmed on mwthisbar.com + shop.mwthisbar.com, 'how it could run' on our page, example-math numbers (20,000 guests/wk x 5% scan x 4% buy x $45 = ~$7,800/mo, labeled example), music lowered.
- Dec 17 (v4): added the front-door check-in scene (free entry, scan in with the door guy, every scan saves name + email to the bar's own guest list in its CRM). 1:58.
- Dec 17 (v5): numbers screen now yearly: door scan of every guest, $2.1M / $4.2M / $20.8M a year at 1 in 20 / 1 in 10 / half buying one $40 shirt. 2:01.
