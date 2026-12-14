
## Cinematic pass
After build.py, run `python3 src/cinematic.py index.html` (from previews/cshq). It swaps in cinematic.css/js, adds the raised-logo light, logo sheen and Front/Back flip, and dedupes the logo art. Copy is untouched.

Re-running cinematic.py on a page that already has the layer just refreshes the style, the Motion library tag and the script (safe after build.py edits).

## Rebuild from source
`python3 src/build.py` then `python3 src/cinematic.py index.html` (from previews/cshq). build.py now reads src/garments.json and src/logo.png, so it runs anywhere. New logos: a_cs / a_cs_d (CS HQ wordmark), a_case.jpg (full road case, full color).
