# CSHQ cinematic layer (standard for every store)

Every Center Stage HQ store and preview runs this layer. Reference build: `previews/cshq/` (live at previews.centerstagehq.app/cshq/).

What it gives every product card:
- Always-on gold rim glow that breathes, brighter on hover
- Heavy spring hover lift (about 18px) with a gold light pool under the card
- Real 3D Front/Back flip, plus a full 360 presentation spin when a card scrolls into view and on hover (always lands on the front)
- Raised logo lighting, a slow metallic sheen across every logo, and a star glint
- Cursor-follow light on the garment, gold sweep across section titles
- Hero: beveled gold headline entrance, stage beams, corner light leaks, gold dust and bokeh
- Film grain and vignette; scroll reveals; all motion runs on Motion (Framer Motion for plain pages) with a CSS fallback
- Reduced-motion users get a still page

How to use it on a client store:
1. Build the store with the client-merch-store skill (store template + real garments + verified catalog).
2. Put the client's collection in `.logo > .grid > .item` cards (see `previews/cshq/src/build_site.py` for the exact markup: `.views > .cw > .fb > div` front and back, `.meta`, `.soon`).
3. Add `cinematic.css` and `cinematic.js` plus the Motion script tag:
   `<script src="https://cdn.jsdelivr.net/npm/motion@11.11.13/dist/motion.js" defer></script>`
4. Re-theme the gold (`--y`, `--y2`, `--y3`) to the client's brand color. Dark + client accent; never another client's look.
5. Never show a finish the print partner can't make (the logo lighting is lighting, not a foil print).
