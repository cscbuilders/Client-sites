# Broadway block (DRAFT, do not merge)

Private draft of one Lower Broadway block (z -57.5 to -18.5) with real 3D building fronts.
Not in `live/manifest.json`. Nothing here is loaded by the live game.

- Branch: `ville-broadway-block` (from `ville`). Separate from PR #8 (Studio Row / Wolves Den) and PR #7 (look pack); touches none of their files.
- Generator: `tools/broadway_block.py` (numpy + Pillow). Every mesh and texture is made by this script. No purchased, Hyper3D or third-party art.
- Output: `live/models/broadway/block.glb` (0.91 MB, 8,494 triangles, 17 mesh parts), `block_lod1.glb` (48 KB, 518 triangles, 8 mesh parts, no textures of its own), `report.json`. Textures are WebP inside the GLB (largest 66 KB); vertex colours are 8-bit.
- Add-on: `src/villeBroadwayBlock.src.js` -> `live/villeBroadwayBlock.js`. Loads the GLB, hides the flat door box, shop panel and awning of the six venues, re-skins the body boxes to match, moves each neon sign onto the new sign board. Doors, rooms, walking areas and signs keep their positions. A "Block: new/old" chip switches between the two for before/after.
- Venues: The Honky-Tonk, Vinyl Barn, Neon Taco, Hot Chicken 3050, Hat Bar, Steel Guitar Saloon.

## Home lane (added Dec 23, same draft)
- Generator: `tools/home_block.py` (imports the block generator). Output: `live/models/broadway/homes.glb` (1.32 MB, 21,494 triangles in the file, 31 mesh parts), `homes_lod1.glb` and `homes.json` (23 soft colliders, 13 tree positions).
- Eight real houses on the old 9 x 8 box-house footprints at x 15.5..69.5, z 40..48 and z 60..68 (the game's own house collision still matches): gable, side-gable and hip roofs with shingles, porches with posts, railings and steps, dormers, chimneys, gutters, garages with panel doors, shutters, lit rooms, solar tiles on three roofs.
- A lane between the rows from Broadway (x 9) to a turnaround at x 75: asphalt, curbs, raised sidewalks, driveways, front walks, fences, hedges, mailboxes, five lamps, a hydrant, 13 trees.
- Six parked vehicles: two 1950s-style pickups, two late-60s coupes, two 3050 hybrids with light bars and glowing hubs. All original shapes, no real makes or badges.
- The add-on hides the 32 old box parts of the houses, loads homes.glb and keeps the player out of the cars and tree trunks. The "Draft art: new/old" chip switches everything back.
- Not done here: moving traffic and pedestrians (the game's own are untouched), a far version for the houses, interiors.

## Rendering and optimisation pass (Dec 23, early morning)
- Natural dusk: the sunset look lights the town from a magenta sky map, which washed paint and brick pink. While the draft art is on, the add-on swaps in a calmer evening sky map for lighting, a slightly paler sun and haze, and saturation 1.02 instead of 1.14. The sky picture is untouched and switching the draft off puts the live values back (checked: sun #ffd6b0, haze #e8b8a0).
- Materials: lap siding at a real 16 cm exposure and shingles with granules, each with normal and roughness/occlusion maps; satin paint (roughness 0.58); clear-coated car paint; darker, glossier glass that reflects the sky map; 4x anisotropic filtering on the draft textures.
- Details: ridge caps, roof vent pipes, window flower boxes, porch benches, bins and AC units (with colliders), vehicle mirrors and "VILLE / NASHVILLE 3050" plates, one soft contact shadow under every house, vehicle and tree.
- Far versions: `homes_lod1.glb` (0.32 MB, 5,304 triangles drawn against 21,494, one merged mesh, 20 parts, no shadow casting) switches in past about 85 units and back at 75; `block_lod1.glb` is now 48 KB.
- Reuse: all 13 trees are one 616-triangle mesh drawn with hardware instancing (plain copies if a device lacks it). Every draft model shares one material per name, and the far models and homes.glb carry no copy of a texture the block already holds.
- Texture budget: brick, road and sidewalk maps halved to 512. Graphics texture memory with every draft model loaded: 100.2 MB against 76.9 MB live (+23.3 MB), measured in the desktop test browser.

## Test (desktop headless only, not an iPhone)
`ville/test/test.html` with the script injected, Dec 23: no page errors, all 35 live scripts still load.
- Standing in the block: 252 draw calls with the new block, 215 with the old one (+37).
- 80 units away: the far version switches in by itself (flat fronts, 518 triangles); 480 draw calls against 454 old (+26). It switches back when you walk in.
- Draw calls, phone-size view, new against old: mid-lane 537 / 480, lane mouth 257 / 198, Broadway block 260 / 231, far (homes on the far model) 561 / 519.
- Desktop-size run (1440 x 810): no errors, same models; mid-lane 909 / 843, Broadway block 412 / 355.
- Collision: dropped inside a parked car the player is pushed to its side; tap-to-walk into a car stops at the car; walking into a house still stops at the old footprint; switching to old brings the 8 box houses back.
- Frame rate is not measured: the test browser has no graphics card.

## Not done
- Collision/nav meshes (gameplay still uses the base boxes, so walking is unchanged).
- GPU texture compression (KTX2). WebP only cuts the download, not graphics memory.
- Phone frame-rate measurement.
- Hyper3D brick building (asset 4421c764-f79f-44e0-affc-264654f9af8e, 1,000,000 faces): official GLB export done on CJ's Mac on Dec 22, 0 credits, but the file is on the Mac and not reachable from the cloud draft, so it is not in this branch.
