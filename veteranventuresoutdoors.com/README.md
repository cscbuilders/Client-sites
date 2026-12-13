# veteranventuresoutdoors.com

22 A Day Event store for Veteran Ventures Outdoors (CSHQ client #1).

- `index.html` is the whole site (one file, ready to serve).
- `src/` holds the source: edit `art_block.js` (designs and collection) or `template.html` (page), then rebuild:
  `python3 src/build.py src/template.html src/art_block.js src/garments.json index.html`

## Go-live switch
In `src/template.html`, `const CSHQ={gate:false,live:false,...,endpoint:''}`. `gate:false` = open review mode (no email screen). For launch: set `endpoint` and `live:true` (email required, no skip).
Set `endpoint` to the CSHQ client database address and `live:true` to make the email gate required (no skip).
Every email is sent with `client: veteran-ventures-outdoors`, the page and the time.

## Cloudflare Pages
Project root directory: `veteranventuresoutdoors.com`. No build command. Output directory: `/`.
Custom domain: veteranventuresoutdoors.com (and www).
