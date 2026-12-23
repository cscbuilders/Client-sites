# Broadway block (DRAFT, do not merge)

Private draft of one Lower Broadway block (z -57.5 to -18.5) with real 3D building fronts.
Not in `live/manifest.json`. Nothing here is loaded by the live game.

- Branch: `ville-broadway-block` (from `ville`). Separate from PR #8 (Studio Row / Wolves Den) and PR #7 (look pack); touches none of their files.
- Generator: `tools/broadway_block.py` (numpy + Pillow). Every mesh and texture is made by this script. No purchased, Hyper3D or third-party art.
- Output: `live/models/broadway/block.glb` (1.04 MB, 8,494 triangles, 17 mesh parts), `block_lod1.glb` (0.31 MB, 518 triangles, 8 mesh parts), `report.json`. Textures are WebP inside the GLB (largest 66 KB); vertex colours are 8-bit.
- Add-on: `src/villeBroadwayBlock.src.js` -> `live/villeBroadwayBlock.js`. Loads the GLB, hides the flat door box, shop panel and awning of the six venues, re-skins the body boxes to match, moves each neon sign onto the new sign board. Doors, rooms, walking areas and signs keep their positions. A "Block: new/old" chip switches between the two for before/after.
- Venues: The Honky-Tonk, Vinyl Barn, Neon Taco, Hot Chicken 3050, Hat Bar, Steel Guitar Saloon.

## Test (desktop headless only, not an iPhone)
`ville/test/test.html` with the script injected, Dec 23: no page errors, all 35 live scripts still load.
- Standing in the block: 252 draw calls with the new block, 215 with the old one (+37).
- 80 units away: the far version switches in by itself (flat fronts, 518 triangles); 480 draw calls against 454 old (+26). It switches back when you walk in.
- Frame rate is not measured: the test browser has no graphics card.

## Not done
- Collision/nav meshes (gameplay still uses the base boxes, so walking is unchanged).
- GPU texture compression (KTX2). WebP only cuts the download, not graphics memory.
- Phone frame-rate measurement.
- Hyper3D brick building (asset 4421c764-f79f-44e0-affc-264654f9af8e, 1,000,000 faces): official GLB export done on CJ's Mac on Dec 22, 0 credits, but the file is on the Mac and not reachable from the cloud draft, so it is not in this branch.
