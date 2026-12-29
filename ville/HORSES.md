# Old West + Future mounts (private preview, DRAFT, not in manifest.json)

`ville/live/villeHorses.js` (guard `__vhs`, key `ville28`) adds two rideable mounts on the south side of Main Street, near the hover bike:
- Paint horse (free, starter): black-and-white coat, leather saddle on a turquoise blanket, bridle, mane and tail. Waits at a hitching rail at (-17, 21).
- Robot horse (future): brushed dark metal with cyan and amber light strips, articulated legs. Waits on a lit pad at (17, 21). It wakes up when the player has 150 coins in the existing in-game coin balance (`__vc.get()`). Coins are only read, never spent. No cash, no subscription, no prices.

Controls: walk up (within 3.2) -> "Mount ..." button (right bottom 256px); riding shows "Hop off" and a pace button (right bottom 310px): Paint Walk/Trot/Gallop, robot Cruise/Sprint/Boost. Extra speed only on roads (same rule as the old horse). Mount and dismount are 0.7 s animations. Walking into a building parks the mount by the door. Standing horses are solid (push-out circles). Nothing here hurts anyone: no weapons, no damage.

## Provenance ledger
All meshes are original geometry made by `ville/tools/horses_glb.py` (spline-lofted ellipse tubes, boxes and spheres, with baked vertex shading), and the coat texture is procedural. No third-party models, textures or code were used. Fidelity limit: low-poly stylised, not a scanned or sculpted horse. A sculpted, rigged model from a licensed source would look better; none was bought or downloaded.

| file | tris | bytes |
|---|---|---|
| models/horses/paint.glb | 17,248 | 656,868 |
| models/horses/robot.glb | 11,648 | 505,700 |
| tex/horses/paint_c.jpg | | 61,961 |

Mesh instances measured in the test page: Paint 27, robot 52.

## To ship later (needs CJ's OK)
Append `villeHorses.js` to `ville/live/manifest.json` (raise `v` by 1). Left chips and toasts are untouched. Right buttons use bottom 256px and 310px, only near the horses or while riding.
