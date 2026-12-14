# Center Stage HQ site (previews.centerstagehq.app/cshq/)

Build: `python3 previews/cshq/src/build_site.py` -> `previews/cshq/index.html`

- `store_template.html` / `store_build.py`: the client-merch-store template (studio, every product, logo suite, email gate)
- `build_site.py`: themes the template for CSHQ, feeds it the real logo files, builds the seven-look cinematic collection, and adds the services, family (Wolfpack Music Group, Overall Attractions, Center Stage Foundation), work, how-it-works and contact sections
- `site_sections.html`: all CSHQ copy outside the store
- `site.css`: CSHQ styling on top of the template; `cinematic.css` / `cinematic.js`: the shared motion layer (also in `/shared/cinematic/`)
- Logos: `a_badge`, `a_cs`, `a_stack` (Home Base), `a_wm_clean/road/plate`, `a_case.jpg`, `a_back` (scan-for-the-store back); `_d` files are dark-ink versions for light garments
- Studio products are only styles with their own real garment photo and catalog entry: 1717 tee, VC300A long sleeve, SS4500 hoodie, EXP52BMR bomber, SP90 beanie (patch only), BA676 bucket hat
- Older page builder kept as `build.py` + `cinematic.py`
