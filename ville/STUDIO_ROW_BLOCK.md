# Studio Row block (private draft, NOT in manifest.json)

One block around Wolves Den on Main Street (world x 54 to 86, z -10 to 14). Built on `ville-wolves-den-v3b` (PR #5 stays unchanged).
`ville/live/villeStudioRowBlock.js` defines `window.__vsrBuild`; `villeWolves2.js` calls it in place of its old front and also reads `window.__vsrSol` for extra solid rectangles.
With the add-on not loaded, the old front is built exactly as before.

## What is in it
Running-bond brick with mortar, normal and roughness maps; recessed windows and door with reveals, steel frames and mullions, stone sills, lintels, keystones; granite plinth, string course, dentil cornice; brass; canopy on tie rods; asymmetrical bays, ghost sign, blade sign.
Right neighbour: loading-dock warehouse (roll-up door, hazard bumpers, dock with steps), original road cases with stencils. Concrete sidewalk with slab seams and cracks, kerb, painted kerb, drain, manhole, asphalt patch decal with cracks, hydrant.
3050 elements: localized hologram over the entrance ("NOW RECORDING / ROOM A / LIVE", a sign only, no feature) and a hover cargo pod docked at the loading bay.
Lights: 5 omni lights (window spill, door, loading bay lamp, hologram, pod glow), no new shadow-casting lights.

## Provenance and licences
All geometry is original (built from primitives in the add-on). Textures made by `ville/tools/studiorow_tex.py` (original procedural, no third-party images): brick, concrete, asphalt patch decal -> `live/tex/studiorow/`.
Reused from the Wolves Den set (ambientCG, CC0, see `live/tex/wolves/LICENSES.md`): `slat` (door frames) and `metal` (roll-up door). No model downloads, no paid or generated assets. The ghost sign names a fictional company.

## Behaviour kept
Wolves Den door ring, "Enter Wolves Den", exit to street (62, 4.4), collision box (`LOTB`), the interior and PR #5 board and screen are untouched.
Two parked props from other add-ons that stood on the new sidewalk (a hatchback near x 62) are hidden while this block is loaded.

## Measured (software-rendered desktop Chrome, SwiftShader; NOT a phone)
Block: 479 renders, 93 materials, about 21k triangles, 5 lights. Draw calls at the entrance: 217 before, 399 after. Textures 1.2 MB. Real phone FPS: not measured.


## Update: batching, labels, Pick Your Studio

- Static facade, dock and sidewalk pieces are merged into one mesh per material. Entrance draw calls, same machine (software-rendered desktop Chrome): old front 217, first block build 399, batched build 230 (forward 113, shadow 102). Lights 6 to 3. Batches 72, 8.9k batched triangles. No phone FPS measured.
- Proximity labels checked: (62,5.5) Enter Wolves Den; (62,9.2) none; (62,12.8) Enter Strike City Bowl (the bowling door is legitimately there).
- Architecture: Wolves Den is the ONLY exterior recording-studio entrance. Inside the control room, the "Pick your studio" spot opens a gallery of 50 virtual looks (catalog `ville/live/studios/studios.json`, from the World Tour draft). PROTOTYPE: changes the room's wall, floor and light colours only. Audio engine, gear and mix are unchanged; "Use this room's gear" is not wired. Full interiors and window views are Coming Soon. No separate studio storefronts across town.

## Update: Pick Your Studio, three real 3D rooms

- Wolves Den stays the only street entrance. In the control room, the "Pick your studio" spot opens the 50-look catalog (`studios/studios.json`). Three entries are full 3D rooms: Wolves Den (default), Moon Studio, Grizzly Creek. The other 47 are labelled "look only" (floor/wall recolor, coming soon).
- `studios/looks.js` is loaded only when a look is picked. One look exists at a time; the next swap destroys it. Leaving the room restores Wolves Den. Default dressing (wall panels, ceiling beams, racks, lounge, live-room backdrop) now sits in named groups in `villeWolves2.js` so it can be hidden and restored.
- Moon: plum fabric panels with timber battens, curved timber slat dome ceiling, velvet curtains and brass rail, amber live room, plum cabinets with outboard-gear faces, round rug, velvet sofa, three floor lamps.
- Grizzly: cedar plank walls with posts, exposed trusses with king posts and braces, a porch deck and railing with the forest backdrop (`studios/views/forest.jpg`) replacing the live room, stone hearth with glowing firebox, leather sofa, brass-meter cabinets.
- Geometry is original primitives. Textures are the shared CC0 set in `tex/wolves/`. Nothing touches audio, gear, the console model, collision or the door.
- Measured (software-rendered desktop Chrome, same camera at the door): draw calls Wolves 223, Moon 252, Grizzly 221; entities Moon 149, Grizzly 110. Wolves after swapping through both: 223 again. 30 repeated swaps: texture memory flat, draw calls 212 to 214. Walking collision (console, sofa, rack, window, door side) identical in all three looks. No phone FPS measured.
- Still below target: no real acoustic modelling; Moon's dome is not shown in the standard camera; Grizzly forest is a flat backdrop image; furniture is blocky; shadows are off; the rest of the catalog has no geometry.

## Studio screen -> BRAIN workspace (draft routing adapter)
Boundary: the game builds a link and hands over only `{mode, song id}`. It never reads or changes audio, samples, presets or the workspace's state, and it holds no restricted sample files.
- Module: `ville/live/studios/brainBridge.js` (lazy-loaded when the studio screen card opens). Tests: `node ville/test/brainBridge.test.js`.
- Contract v1: `https://www.centerstagehq.app<path>?ws=record|mix|split&from=ville&v=1[&song=<project uuid>]` (path must start `/backstage/`; song id must be a UUID, otherwise it is dropped).
- OFF by default: every mode shows "Not connected yet". The app (or the BRAIN builder's branch) turns it on with `window.__WD_BRAIN = {enabled:true, path:'/backstage/demo-studio', modes:{record:1,mix:1,split:1}}` and may expose the member's current project as `window.__CSHQ_SONG = {id:'<uuid>'}` for "same song".
- Not wired: no workspace route reads `ws=`/`song=` yet, and no return link is defined (`from=ville` is there so the workspace can offer one).
- Realism pass (this commit): softer key light, gentler player fill, 18 extra contact/wall-base shadow decals. +11 draw calls, +18 entities, texture memory unchanged.

## Stations (Wolves Den control room + wing) — draft

File: `ville/live/studios/stations.js`, opened from `villeWolves2.js`. Each station has an ID shown on its card: `WD-CTRL-CONSOLE` (Full Mix), `WD-CTRL-TV` (Split), `WD-LIVE-DRUMS`, `WD-LIVE-PIANO`, `WD-LIVE-GUITARS` (look only), `WD-BOOTH-MIC`. Cards show station, room, project ("No project linked" unless `window.__CSHQ_SONG`) and intended mode.

- Drums: 9 pads, velocity from where you tap, open/closed hi-hat with choke, Web MIDI (GM drum map). Piano: on-screen keys + MIDI. Sounds are small original synthesized voices (no samples).
- Vocal booth: mic is off until "Mic on" is tapped; device picker, input meter, arm, dry/clean take (clean = 80 Hz high-pass + gentle compressor), monitor off by default, takes stay on the device (nothing uploaded). Mic turns off when the card closes.
- Audio separation: DRY path (what a recording would tap) vs SCENE path (distance gain, doorway/wall low-pass + gain cut, HRTF or stereo panner, footsteps). Scene effects are never on the dry path.
- "Send to song track" is disabled and says "Not connected yet". The BRAIN route adapter (`brainBridge.js`) only enables links when `window.__WD_BRAIN` is set; the app route does not read `ws=` / `song=` yet.
- Tests: `node ville/test/stations.test.js`; in-engine offline renders via `__wdStations.renderTest`.
- Guitar and bass (`WD-LIVE-GUITARS`): original plucked-string demo voice (string model made in code), guitar or bass, 3 demo amp shapes (Clean, Crunch, Bass DI), fret chips, per-string tap (velocity from tap position), strum, MIDI note in. The amp only shapes the demo sound; it never changes song gear. The "real guitar or bass (USB interface)" row is disabled: no real-input path is wired in the game and none has been tested.
- Synth (`WD-LIVE-PIANO` card): Piano / Synth switch, wave (saw, square, soft), tone (4 steps), octave -2..+2. Demo voice only.
- Sound in the room: doorway/wall occlusion is now a soft value (0 through a doorway, 1 behind the wall, 1.2 m soft edge beside each doorway). Gain drops up to 70% and a low-pass slides from 20 kHz to 1.4 kHz. All of it sits on the scene path only; the dry path is untouched.
- BRAIN: matching station IDs and the documented contract (`brainBridge.js`) are the coordination point. The real app connection stays disabled until BRAIN ships and verifies its side.
- Not done / not verified: no real USB audio interface, guitar/bass hardware or MIDI device tested; no real phone; BRAIN workspace not connected; phone frame rate not measured.

## Menu / HUD while a card is open
When any Wolves Den card is open (stations, studio picker, console, TV) the game HUD is hidden and inert: Menu, map, A/B/C, zoom, chips, joystick, Avatar/Dance and the action buttons. `body.wd-modal` is set, other overlays get `inert`, the card is a labelled modal dialog (role=dialog, aria-modal), takes focus, Tab stays inside, Escape closes, and focus goes back where it was. Closing restores the HUD with position and song/station state unchanged. The card is centred inside the safe area (`100dvh`, `env(safe-area-inset-*)`) and scrolls if taller than the screen. Controls in cards are at least 44 px high. In free roam the action buttons now sit above the joystick instead of on top of it. `villeMenu.js` itself was not changed.
