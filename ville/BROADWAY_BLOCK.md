# Broadway block (DRAFT, do not merge)

Private draft of one Lower Broadway block (z -57.5 to -18.5) with real 3D building fronts.
Not in `live/manifest.json`. Nothing here is loaded by the live game.

- Branch: `ville-broadway-block` (from `ville`). Separate from PR #8 (Studio Row / Wolves Den) and PR #7 (look pack); touches none of their files.
- Generator: `tools/broadway_block.py` (numpy + Pillow). Every mesh and texture is made by this script. No purchased, Hyper3D or third-party art.
- Output: `live/models/broadway/block.glb` (2.2 MB, 8,424 triangles, 14 materials), `block_lod1.glb` (1.1 MB, 518 triangles), `report.json`.
- Add-on: `src/villeBroadwayBlock.src.js` -> `live/villeBroadwayBlock.js`. Loads the GLB, hides the flat door box, shop panel and awning of the six venues, re-skins the body boxes to match, moves each neon sign onto the new sign board. Doors, rooms, walking areas and signs keep their positions. A "Block: new/old" chip switches between the two for before/after.
- Venues: The Honky-Tonk, Vinyl Barn, Neon Taco, Hot Chicken 3050, Hat Bar, Steel Guitar Saloon.

## Test (desktop headless only, not an iPhone)
`ville/test/test.html` with the script injected: no page errors, 35/35 live scripts still load, +16 mesh instances and about +35 draw calls in view on the block.

## Not done
- LOD switch and collision/nav meshes (gameplay still uses the base boxes, so walking is unchanged).
- GPU texture compression (KTX2). Textures are JPEG/PNG inside the GLB.
- Phone frame-rate measurement.
- The Hyper3D brick building is not in this branch (export and licence check pending).
