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
