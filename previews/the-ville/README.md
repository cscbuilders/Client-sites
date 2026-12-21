# The Ville (game host)

This folder is the playable copy of The Ville that the Center Stage HQ app shows inside its own screen.
- `index.html` starts the game: the PlayCanvas engine (`playcanvas.min.js`, 2.25.0), the base scripts copied from the `ville` branch (`ville/base/`), then `villeLive.js`, which loads every add-on listed in `ville/live/manifest.json` on the `ville` branch.
- New features still ship on the `ville` branch. Only re-copy the base scripts here if one of them changes.
- The page is not indexed and is not linked from anywhere public.
