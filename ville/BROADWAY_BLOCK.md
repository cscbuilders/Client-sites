# Broadway block (DRAFT, do not merge)

Private draft of one Lower Broadway block (z -57.5 to -18.5) with real 3D building fronts.
Not in `live/manifest.json`. Nothing here is loaded by the live game.

- Branch: `ville-broadway-block` (from `ville`). Separate from PR #8 (Studio Row / Wolves Den) and PR #7 (look pack); touches none of their files.
- Generator: `tools/broadway_block.py` (numpy + Pillow). Every mesh and texture is made by this script. No purchased, Hyper3D or third-party art.
- Output: `live/models/broadway/block.glb` (1.04 MB, 8,494 triangles, 17 mesh parts), `block_lod1.glb` (0.31 MB, 518 triangles, 8 mesh parts), `report.json`. Textures are WebP inside the GLB (largest 66 KB); vertex colours are 8-bit.
- Add-on: `src/villeBroadwayBlock.src.js` -> `live/villeBroadwayBlock.js`. Loads the GLB, hides the flat door box, shop panel and awning of the six venues, re-skins the body boxes to match, moves each neon sign onto the new sign board. Doors, rooms, walking areas and signs keep their positions. A "Block: new/old" chip switches between the two for before/after.
- Venues: The Honky-Tonk, Vinyl Barn, Neon Taco, Hot Chicken 3050, Hat Bar, Steel Guitar Saloon.

## Home lane (added Dec 23, same draft)
- Generator: `tools/home_block.py` (imports the block generator). Output: `live/models/broadway/homes.glb` (1.65 MB, 25,558 triangles, 28 mesh parts) and `homes.json` (19 soft colliders).
- Eight real houses on the old 9 x 8 box-house footprints at x 15.5..69.5, z 40..48 and z 60..68 (the game's own house collision still matches): gable, side-gable and hip roofs with shingles, porches with posts, railings and steps, dormers, chimneys, gutters, garages with panel doors, shutters, lit rooms, solar tiles on three roofs.
- A lane between the rows from Broadway (x 9) to a turnaround at x 75: asphalt, curbs, raised sidewalks, driveways, front walks, fences, hedges, mailboxes, five lamps, a hydrant, 13 trees.
- Six parked vehicles: two 1950s-style pickups, two late-60s coupes, two 3050 hybrids with light bars and glowing hubs. All original shapes, no real makes or badges.
- The add-on hides the 32 old box parts of the houses, loads homes.glb and keeps the player out of the cars and tree trunks. The "Draft art: new/old" chip switches everything back.
- Not done here: moving traffic and pedestrians (the game's own are untouched), a far version for the houses, interiors.

## Test (desktop headless only, not an iPhone)
`ville/test/test.html` with the script injected, Dec 23: no page errors, all 35 live scripts still load.
- Standing in the block: 252 draw calls with the new block, 215 with the old one (+37).
- 80 units away: the far version switches in by itself (flat fronts, 518 triangles); 480 draw calls against 454 old (+26). It switches back when you walk in.
- Home lane: 258 draw calls with the new art against 201 old at the Broadway end, 367 against 314 mid-lane (about +55).
- Collision: dropped inside a parked car the player is pushed to its side; tap-to-walk into a car stops at the car; walking into a house still stops at the old footprint; switching to old brings the 8 box houses back.
- Frame rate is not measured: the test browser has no graphics card.

## Not done
- Collision/nav meshes (gameplay still uses the base boxes, so walking is unchanged).
- GPU texture compression (KTX2). WebP only cuts the download, not graphics memory.
- Phone frame-rate measurement.
- Hyper3D brick building (asset 4421c764-f79f-44e0-affc-264654f9af8e, 1,000,000 faces): official GLB export done on CJ's Mac on Dec 22, 0 credits, but the file is on the Mac and not reachable from the cloud draft, so it is not in this branch.
