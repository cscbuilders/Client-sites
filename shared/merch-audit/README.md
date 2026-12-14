# Merch art audit (required for every store)

Added Dec 13, 2026 after the Duck Blind preview went out with tilted, crooked art.
Every client store runs this before CJ sees it: `python3 shared/merch-audit/audit_art.py previews/<client>/index.html`
It must print `FAILS: 0`. The store template exposes its designs as `window.__ART` for this.
Then still shoot every collection card front and back on one contact sheet and look at it.
