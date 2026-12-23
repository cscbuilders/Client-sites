# Nashville Palace store preview

Pitch preview, open review mode (no email gate). Only styles with matching product photos.
In-stock section uses the Palace's own jacket photos from their site.

Rebuild: `python3 src/build.py src/template.html src/art_block.js src/garments.json index.html`

Dec 13: hero uses the Palace's vintage storefront photo (`img/`), plus a weekly events strip,
a shirt + hat showcase, and the full food and drink menu with two ways to order
(from your phone, or a code for bar staff). Ordering is preview only: nothing is sent.

Dec 13 (later): page rebuilt as a CSHQ profile. All client content lives in `profile.json`,
shaped like the app's `brand_profiles` + `storefronts` rows (name, slug, headline, bio,
logo_url, cover_url, cover_focus, location, contact, highlights, theme) plus events, hours,
menu (price_cents), ordering modes, featured merch and top friends, so it can be imported
into the app as-is. build.py inlines it into index.html, menu.html (order page) and
menu-print.html (letter-size honky-tonk menus, food + drinks). The same sheet renders the
menu previews on the profile page (src/menu_sheet.js).

Dec 13 (later): added the 3610 satin varsity jacket (nylon satin, same material as the Palace's
own jackets) as the first made-to-order piece. Blank photos are the real 3610 product shots,
cut out and shown in its two catalog colors (Black/White, Red/White) as untinted photos
(`B.satin.photo` maps garment color to its own image; maker's neck label blanked for private label).
Transfer print and patches only, no embroidery.

Dec 13 (later): Founding partner section (#founders). Setup fee waived; the Palace covers three
co-branded founder jackets (3610 satin: Palace crown left chest, CSHQ badge right chest, Palace script +
scan-for-the-store code on back; 3610 has no sleeve print spot) and three dad hats (crown front, CSHQ
badge back) at cost. Offer terms live in profile.json `founding_offer`. The QR is the CSHQ
"scan for the store" code, which goes to previews.centerstagehq.app/go.
Print-size rule for the 3610 jacket: each spot (left chest, right chest, back) is max 13.5" x 15".
Scale (rechecked Dec 13): ~11.6 px/in in the 480px mockup (size L, conservative: visible width vs ~25" chest;
collar-to-hem length gives ~14 px/in). So 13.5" = 157px and 15" = 174px; card x 179-301 (about 10.5 in), y 115-286 (about 15 in); max back box is 157x174px (CJ placed the card ~6" below the collar; confirm the lower placement with Apliiq).
Set window.__guide=1 and call __drawFounders() to show the print boxes.
- Dec 17: partnership.mp4, 63s door-scan partnership video (free to get in, scan to get in, guest list in their CRM, example yearly math). Sources in duck-blind/src-video.
- Dec 21: "What you're not seeing" calculator (#missing) right after the merch showcase, with a nav tab. Sliders: guests a week, % who scan the QR, % of scanners who buy, average order; shows yearly online sales, orders and guest-list sign-ups. Labeled example numbers. The App Store badge that was added straight into index.html is now in src/template.html, so rebuilds keep it.
- Dec 21: Founding partner deal section (#founders) and its nav tab taken off the page at CJ's word ("Hide it") before the CHG call. CJ likes the idea and wants it saved: the full section is in src/saved/founding-deal.html with steps to put it back, and the founding_offer data is still in profile.json.

- Dec 21: call.mp4 is the landscape "Nashville Palace partnership" video for the Dec 23 call with CHG (1920x1080, about 2 min 53 sec, captions on each slide plus music, no voice yet). Source is in src/call-video: script.json holds the words, build_slides.py draws the slides from page captures, make_video.py times them, makes the music and renders. To add narration, put vo/1.wav ... vo/14.wav (one per scene) in src/call-video and run make_video.py again; scenes stretch to fit the voice. Re-encode to stay under 25 MiB for Pages (crf 30). partnership.mp4 (the Dec 17 vertical door-scan video) still shows the old Founding deal tab in its phone scroll.
- Dec 22: the music in call.mp4 is now an original bluegrass-gospel instrumental (fiddle, banjo, guitar, upright bass; no vocals), mixed very low (-20 dB) so it sits under the narration. compose_music.py writes music.mid and renders music.wav with FluidSynth and the FluidR3 GM soundfont (MIT license; apt-get install fluidsynth fluid-soundfont-gm, pip install mido). music.wav is not committed (too big for Pages): run compose_music.py, then make_video.py.
- Dec 23: crm/ is the "Nashville Palace partnership · Penny CRM" walkthrough for the CHG call (https://previews.centerstagehq.app/nashville-palace/crm/). Six tappable phone screens (guest list from the door scan, Penny's day, private events board built from the Palace's Book Now form fields, this week's nights from profile.json, one guest record, CHG group view), a "What you're not seeing" calculator for guests and private events, and How it starts. Looks A Palace (default), B Road Case, C Daylight; logo never changes. All names and counts are sample data. Logos in crm/img are copies of the call-video logos.
- Dec 23: crm/video.mp4 is the narrated "Nashville Palace partnership · Penny CRM" video (1920x1080, about 2 min 39 sec, 14 scenes, Roger's voice from the Speko/ElevenLabs narration like call.mp4, same music bed). Source in src/crm-video: script.json (words), cap/ (screen captures from the CRM page, look A), build_slides.py, compose_music.py, make_video.py (writes crm.mp4, crf 30). Copy crm.mp4 to crm/video.mp4 after a render. Linked from the CRM page's closing buttons.
- Dec 23: CJ: no email opt-in choice. Every door/table scan adds the guest to the Palace email list (that's how the database is built); each email keeps its unsubscribe link (CAN-SPAM). Page, captures and video scene 4 updated to match.
- Dec 23: added "How the Palace team gets into Penny" (page section #access and video scene 12): own workspace in the CSHQ app, emailed link, free CSHQ account or Sign in with Google, guest list/sales/merch orders already there on day one, Gmail connection next.
