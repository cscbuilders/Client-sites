# The Ville: how to add to the game

The Ville is a free-roam 3D town (Nashville, year 3050) inside Center Stage HQ. It runs in a PlayCanvas project.
Play link: https://launch.playcanvas.com/2716476

## How code gets into the game
- `ville/base/` holds the scripts already installed in the PlayCanvas project. DO NOT edit them here: changing these files changes nothing in the game.
- `ville/src/` holds their readable source, for reference only.
- `ville/live/` is what you add to. A loader in the game fetches `ville/live/manifest.json` from this branch (`ville`) and runs each listed file, in order, about five minutes after a push.
- To ship a feature: add ONE new file `ville/live/<name>.js` (plain browser JavaScript, an IIFE, no imports), append its file name to `scripts` in `manifest.json`, and raise `v` by 1. Never remove or reorder earlier entries. Never edit an earlier live file except to fix a bug in it.

## The game API (all add-ons use this pattern; read ville/src/villeFun.src.js as the model)
- `var app = pc.app || pc.AppBase.getApplication();` then do everything inside `app.on('update', function (dt) {...})`, and wait until `window.__v` and `app.root.findByName('VilleWorld')` exist.
- `window.__v.P` = player: `x`, `z`, `room` (null outdoors), `back` ({x,z} street spot while indoors), `goal` (tap-to-walk target; set null to stop).
- `window.__v.Z` = camera: `yaw`, `pitch`, `zoom`. `window.__v.door` = map of venue name to its street door `{x,z}`.
- `window.__vc.add(n)` gives coins, `window.__vc.get()` reads them. Coins are in-game only.
- Add 3D things as `pc.Entity` with a `render` component (box, sphere, cylinder, cone, capsule, torus) and a `pc.StandardMaterial`, as children of the `VilleWorld` entity. Glow = emissive color with emissiveIntensity about 2.5.
- UI is plain DOM in a fixed overlay with `pointer-events:none`, buttons `pointer-events:auto`, and handlers on `pointerdown` that call `stopPropagation()` and `preventDefault()`.
- Save state in `localStorage` under a NEW key `ville7`, `ville8`, ... (ville1 to ville6 are taken). Wrap every read and write in try/catch.

## Map facts
- Roads (always free of obstacles): Broadway is x from -4.6 to 4.6, z from -99 to 99. Main Street is z from 5.4 to 14.6, x from -124 to 204.
- Known walkable spots: Downtown (9,34), Ville Pines (-40,34), Midtown (42,34), Fairgrounds (-100,-28), Countryside (118,20), Ville Lake shore (176,-10), the dock (188 to 200, -10).
- Ville Lake is a circle at (250,-10), radius 62; the player cannot walk on it. Buildings, houses and trees block walking, and you cannot see where they are, so put anything the player must reach on a road or within 6 units of a known walkable spot.
- Venue rooms are 22 wide by 18 deep, centered on `P.room.x, P.room.z` while the player is inside; `P.room.n` is the venue name.
- Screen spots already used. Right side buttons at `bottom:` 40, 94, 148, 202, 256, 310 px. Left chips at `top:` 162, 196, 230 px. Top-center toast at `top:` 92 and 128 px. Right `bottom:364px` is shared by the street stage, fishing and the Ferris wheel (they are in different places). Left `top:264px` is the Quests chip. Toast at `top:300px` is the quests toast. Use free spots (for example right `bottom:418px`, left `top:298px`).

## Rules that never bend
- Family-friendly: no guns, blood, police chases, gambling for real money, alcohol for kids.
- In-game only. Never add real payments, checkout, real prices, real products, or anything that costs the owner or a player money.
- No real brands, real company names, real artists, real people or their likenesses.
- Kids and adults are kept separate: do not add chat or anything that lets strangers talk to each other.
- Links out of the game may only go to pages under https://www.centerstagehq.app/ and must open in a new tab.
- Plain, friendly words on screen. Call the place "The Ville", never "Centerville".

## Test before you ship (required)
1. From the repo root: `npm i playcanvas@2.25.0` (once), `pip install playwright --break-system-packages` and `python3 -m playwright install chromium` if missing.
2. Start `python3 -m http.server 8765` in the repo root (in the background, in the same shell command as the test). If that port is busy, pick another and set `PORT=<port>` for the test.
3. Run `python3 ville/test/check.py shot.png`. It must print no page errors, no script errors and `game api ready: True`, and exit 0. Look at the screenshot.
4. If it fails and you cannot fix it, take your file back out of the manifest. Never push a failing build.

## Log
After each push, add a dated entry at the top of `ville/LOG.md`: what was added, where in town it is, how to try it, and which rows of `ville/IDEAS.csv` it covers.


## How live add-ons reach the game
The game has a small loader (villeLive.js) that reads `ville/live/manifest.json` from the `ville` branch on raw.githubusercontent.com, then fetches each script listed there and runs it in order. So a new feature ships by: adding one built `.js` file to `ville/live/`, adding its file name to the end of `scripts` in the manifest, and pushing the `ville` branch. Rules for a live add-on: start with a one-time guard (`if (window.__vXX) return; window.__vXX = 1;`), never assume it loads before the game starts, keep it under about 12 KB built, no `\\u` escapes needed, and never remove or reorder earlier entries in the manifest. GitHub caches raw files for about five minutes.
Indoor button spots used so far: right `bottom:94px` (room stations) and `bottom:148px` (studio and songwriter add-on).

More spots now used: left chips `top:298px` (Badges) and `top:332px` (Board). Toasts at `top:336px`, `bottom:420px`, `bottom:462px`. Right `bottom:364px` is shared by every outdoor action button; only one feature may claim a given place in town. localStorage keys `ville1` to `ville12` are taken.
Map facts learned: Broadway buildings fill x 8..20 and -20..-8 from z -83 to -6, with doors at each building's middle; the east end of Main Street past x 192 is inside the lake; a barn fills x 104..116, z 32..48; trailers fill parts of x -69..-16, z 18..64.

## Pushing when other builders are working
Several builders may push to the `ville` branch on the same day. Right before every push run `git pull --rebase origin ville`. If manifest.json, NEXT.md, LOG.md or BUILD.md conflict, keep everyone's entries: in the manifest keep every script name already there and put yours last with `v` one higher; in the text files keep both sides. Re-run `ville/test/check.py`, then push. A batch marked CLAIMED in NEXT.md belongs to another builder: skip it.
Left chips `top:366px` (Photo) and `top:400px` (Radio) are taken; next free left spot is `top:434px`. Tip bubble at `bottom:504px`. Keys `ville13` to `ville15` are reserved by runs in progress; next free key is `ville16`.
Left chip `top:434px` (Book) and toast `top:478px` are taken by live/villeBook.js; next free left spot is `top:468px`. Key `ville16` is taken; next free key is `ville17`. Passes and pins sit on Broadway at z -75, -65, -35, -25, 35, 62, 75 and on Main Street at x -95, -90, -50, -15, 20, 65, 110, 125, 170.

## The Menu gathers left chips (read this before adding a chip)
`live/villeMenu.js` hides every `position:absolute; left:10px` element whose `top` is between 150px and 700px and lists it in the Menu pop-up, using the chip's own innerHTML as the row label and sending it a `pointerdown` when the row is tapped. So a new chip must still be made exactly that way (left:10px, its own unique top, a pointerdown listener, a short label with an HTML-entity icon), but it will only ever be seen inside the Menu. Do not put anything else at left:10px in that range, and never place cards, toasts or buttons on the left edge.
Ville Hotel: live/villePiano.js uses right `bottom:148px` inside that room only, the floor around local (-3.8, -5.8) to (-3.8, -3.6), and key `ville15`.
Inside Neon Taco and Hot Chicken 3050, right `bottom:148px` is the order window button and room spot (3.4, 2.8) is its ring (live/villeOrder.js); in those rooms the exit ring is at (0, 8) and the shop zone is around (0, -3.4). Key `ville17` is taken (order window); next free key is `ville18`.
Night look: live/villeNight.js owns the sun's intensity and colour and `scene.skyboxIntensity` outdoors whenever the sun intensity is below 1. Other add-ons should not set those.
Broadway Boot Scoot: live/villeScoot.js uses right `bottom:148px` inside that room only, the dance floor (local x -4..4, z -2..6, ring at 0, 2.8), and key `ville14`.
Moon Pie Diner and Rocket Diner: live/villeDiner.js uses right `bottom:148px` inside those two rooms only, a bottom panel at `bottom:20px`, a jukebox at room local (3.6, 1.2) with its ring at (3.6, 2.9), a shake bar on the counter at (-3.4, -5.3) with its ring at (-3.2, -1.4), and key `ville18`. Next free key is `ville19`.
Volt Up Charging: live/villeVolt.js uses right `bottom:148px` inside that room only, the middle of the floor (tower at local 0, 0.4, ring at 0, 2.7), and key `ville19`. Next free key is `ville20`.
Tour Bus Depot: live/villeDepot.js uses right `bottom:148px` inside that room only, a bottom panel at `bottom:20px`, the tour map ring at room local (6.6, -6.2) with a name board on the back wall under the painted route, a gear cart at (-2.6, 0.3) and the load ring at (-2.6, 2.6), and key `ville21`. In this room the bus fills local x -7.8..-5, z -2.4..7.2 and the two app stations are at (3, 3.8) and (3, 0). Keys up to `ville21` are taken or reserved; next free key is `ville22`.
Golf cart and hot rod: live/villeRides.js uses right `bottom:418px` outdoors (shown only within 3.4 units of either ride, or while driving), start spots (-22, 13.3) and (52, 13.3) on Main Street, and key `ville13`. The rides can be parked anywhere the player can walk, so do not assume they are still at their start spots. Next free right-side spot is `bottom:472px`.
Ville Lake shore: live/villeLake.js uses right `bottom:364px` outdoors only within 2.4 units of its ring at (184.5, -5), a bottom panel at `bottom:20px` while the game is open, the strip of water along z -5 from x 190 to about 225 for the stone, the water around (197, -0.8) within 3.5 units for the ducks, and key `ville22`. The grass between the Ville Lake spot (176,-10) and (184.5,-5) is walkable. Next free key is `ville23`.

Camera note: `live/villeLookUp.js` owns the outdoor third-person camera angle. Add-ons must not set `VilleCam` outdoors unless they are a ride or a seated view that hides the avatar (as the Ferris wheel does).
Fairgrounds round two: live/villeFair2.js uses right `bottom:364px` outdoors only within 2.4 units of its rings at (-124, -22) (balloon booth at -124, -25) and (-131, -23.4) (duck pond at -131, -27), a bottom panel at `bottom:20px` while a game is open, and key `ville23`. It reads `ville10` to share the 40-coins-a-day fair cap and writes the day's total back to it when the page is hidden. The Fairgrounds grass is free of trees for x -135..-80, z -72..-20. Next free key is `ville24`.

## Real 3D models
`live/models/pack1.glb` holds these models as named nodes: c_streetlight, c_bench, c_firehydrant, c_trash_A, c_dumpster, c_bush, c_watertower, c_car_sedan, c_car_hatchback, c_car_stationwagon, c_car_taxi, c_trafficlight_A, c_box_A, h_tree_single_A, h_tree_single_B, h_rock_single_A, h_rock_single_C, h_mountain_A_grass_trees, h_mountain_B_grass, h_cloud_big, h_cloud_small, h_waterlily_A, h_waterplant_A, h_hill_single_A. They are tiny (a car is about 0.9 long), so scale them up (cars x5, trees x4 to x8). `c_` models use city.png, `h_` models use nature.png. `src/villeModels.src.js` shows how to load the pack once, clone a node, set the shared material and put it in the shared batch group. A new add-on that wants models should load the same three files the same way and must put static models in a batch group. `test/mkpack.py` is the script that built the pack from the original glTF files. Only CC0 models may be added, and the license file must be checked first.
Street art wall: live/villeMural.js uses right `bottom:364px` outdoors only within 2.6 units of its ring at (-88, -38.6), a bottom panel at `bottom:20px` while painting, the ground from x -93.5..-82.5, z -43..-40.5 for the wall and paint cans, and key `ville24` (a 96-character string, one per tile). The mural is one plane with a canvas texture, so it costs one draw call. Next free key is `ville25`.
Weekly scavenger hunt: live/villeHunt.js uses left chip `top:468px` (Hunt, shown in the Menu), a centred card, a toast at `top:372px` (kept narrow so it clears the right-side buttons), and key `ville25`. It adds nothing to the 3D town. Next free left spot is `top:502px`; next free key is `ville26`.
Songwriter Lounge rhyme game: live/villeRhyme.js uses right `bottom:148px` inside that room only (the writers round uses the same spot at its own ring by the stage), a bottom panel at `bottom:20px` while playing, a chalkboard at room local (-7.2, -7.4) with its ring at (-7.2, -5), and key `ville26`. In this room the two app stations are at (-3.2, -0.6) and (2.6, 0.2), the stage fills x 3.5..8.5, z 1.8..6.2 and the sofas and rug fill x -9..-2.4, z -0.2..6.8. Next free key is `ville27`.
Six String Supply tuning game: live/villeTune.js uses right `bottom:148px` inside that room only, a bottom panel at `bottom:20px` while playing, a big guitar at room local (-6.6, -2.9) with a tuner dial at (-4.9, -2.9), the ring around the stool at (-6.6, -0.6), and key `ville27`. In this room the two app stations are at (-3.4, 2.5) and (3.4, 2.5), amps are at (-7, 3), (-7, 5.5), (7, 3), (7, 5.5) and the counter fills x 5.1..8.1, z -1.2..0. Next free key is `ville28`.

## Real-look rooms (Gaussian splats)
`live/villeSplat.js` is a TEST of realistic rooms. A doorway at (8.6, 30) on the east side of Broadway, with its ring at (7, 30), uses right `bottom:364px` outdoors within 2.6 units. Inside it uses right `bottom:364px` (Leave), `bottom:418px` (Detail), a label at `top:212px`, and no saved key. The room is a Gaussian splat loaded on demand from `live/models/room-lo|hi|full.compressed.ply` (600 thousand, 1.5 million and 2.7 million points; 10, 24 and 44 MB) and placed far outside town at (1600, 2400). While inside, the add-on switches to its own plain camera `VilleSplatCam` (no bloom or grading), turns `VilleCam`'s camera component off, hides the avatar picture, and limits walking with a floor map built from the room's collision mesh. The room itself is a public sample (MIT, github.com/bmild/spark-physics), there only to judge look and phone speed; it is to be replaced by rooms made for The Ville. To make a file from a Marble `.spz` export: `npx splat-transform in.spz -r 0,0,180 -N out.compressed.ply` (add `-g cpu` on a machine with no graphics card), then find the floor height and set the entity's y so the floor sits at 0. Do not add more splat files without the owner asking: they are large.
The real-look test is PRIVATE: `live/villeSplat.js` does nothing unless the page link ends in `?look=1`. Never put test or sample content where every player sees it.
Street trees: the owner wants the streets clear so storefronts are easy to read. Do NOT add trees, palms or other tall decorations along Broadway or Main Street. `live/villeTidy.js` hides the base palms there (one stays at 7.2, 15) and `live/villeModels.js` skips the Broadway sidewalk trees.
Vinyl Barn record sorting game: live/villeVinyl.js uses right `bottom:148px` inside that room only, a bottom panel at `bottom:20px` while playing, a two-shelf record rack against the back wall at room local (-7.2, -7.9) with a small record player at (-4.3, -7.8), the ring at (-7.2, -4.6), and key `ville28`. In this room the six record crates are at x -6.3 and 6.3, z -1, 2 and 5, the two app stations are at (-3.4, 1.5) and (3.4, 1.5), and the shop counter fills x -4..4 around z -5.2. Next free key is `ville29`.
Building fronts: `live/villeFacade.js` replaces the materials of every building body (box with a diffuse and an emissive map, 5 or more units tall), the towers, the shop-front panels and the awning materials about 2.5 seconds after the game is ready, then marks the batch groups dirty. The owner wants buildings to look real, not like a kids game: no flat neon blocks, no glowing cream windows. New buildings should be boxes built the base way so this add-on picks them up, or should use realistic textures of their own.
Open in the app (WAITING, not in the manifest): `live/villeAppLink.js` is built and tested but must NOT be added to `manifest.json` until the owner says the new Center Stage HQ phone app build (center-stage-hq pull request 690, links shaped `cshq://open/<page>`) is out on phones. On a phone it catches every tap on a link to centerstagehq.app, opens `cshq://open/<page>` instead of a website tab, and shows a small bar at `top:128px` offering the website if the app did not open. To switch it on: add `villeAppLink.js` to the end of `scripts` and raise `v` by one. It uses no saved key.
