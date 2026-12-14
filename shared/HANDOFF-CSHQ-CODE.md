# Handoff to CSHQ CODE: the new store standard (Dec 13, 2026)

All client stores now run the Center Stage HQ standard. Reference: https://previews.centerstagehq.app/cshq/

Source (cscbuilders/client-sites):
- `previews/cshq/src/build_site.py` builds the whole CSHQ site: the client-merch-store template (studio, every product, logo suite, email gate) themed black and gold, real logo image files, the seven-look cinematic collection, and the services / Wolfpack Music Group / Overall Attractions / Center Stage Foundation / work / contact sections.
- `shared/cinematic/` holds the motion layer every store uses (glow, spring lift, 3D flip, 360 spin, logo sheen and glint, hero beams, dust, grain). Read its README.

To rebuild the other stores (nashville-palace, dc-sports-bar, veteranventuresoutdoors.com and every new client):
1. Keep each client's own brand: logo, colors, fonts. Re-theme the gold (`--y`, `--y2`, `--y3`) to their accent.
2. Trim the template's product list to styles with their own real garment photo (see build_site.py `PR`).
3. Build their collection as `.logo > .grid > .item` cards like build_site.py, add cinematic.css/js and the Motion script tag.
4. Nav lists that client's services; pitch Overall Attractions for venues and events.
5. Check live in a browser (hover, flip, spin, phone), push to main, send the preview link.

Do not change copy a client approved, never name the print supplier, and never show a finish that can't be printed (the logo lighting is lighting, not foil).
