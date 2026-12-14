
## Cinematic pass
After build.py, run `python3 src/cinematic.py index.html` (from previews/cshq). It swaps in cinematic.css/js, adds the raised-logo light, logo sheen and Front/Back flip, and dedupes the logo art. Copy is untouched.

Re-running cinematic.py on a page that already has the layer just refreshes the style, the Motion library tag and the script (safe after build.py edits).
