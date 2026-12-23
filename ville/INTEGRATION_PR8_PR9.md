# Integration draft: PR8 (1488bd3) + PR9 (27693d9)

Private draft. PR8 and PR9 are NOT changed or merged. The real BRAIN route stays off: nothing happens unless a page sets `window.__WD_BRAIN_LINK`, and there is no permanent BRAIN URL yet.

## What was resolved
- `stations.js`, two conflicts: kept PR8's piano card with the synth row and PR9's `songRow`; kept PR9's `data-link-st` / `data-link-put` handlers in front of PR8's click chain (guitar/bass, synth, drums, hi-hat kept).
- PR8's guitar/bass card now also gets the studio link row (`WD-LIVE-GUITARS`).
- Booth: the "Send take N to my song" row now appears right after a take stops (it used to need the card to redraw). If the bridge is not connected, it says so and sends nothing. If BRAIN refuses, the card shows BRAIN's own reason.
- Menu: the shared Menu add-on is pointer-only. A small block at the end of `villeWolves2.js` (Wolves Den only) adds role/tabindex, Enter/Space to open, Tab kept inside the panel, Escape to close, and focus back on the Menu button. `villeMenu.js` is not edited.

## Rules kept
- One song per browser; "Connected" only after BRAIN answers with a song ID; gear and sound are not changed by the room.
- Dry/recording path never takes scene effects.
