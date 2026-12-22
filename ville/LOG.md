## Dec 22, overnight, Studio World Tour (chat build, PRIVATE draft, not on the live branch)
- live/villeWorldTour.js: only with `?studios=1` in the link. A globe with a 'Studio World Tour' sign on Main Street, ring at (42.5, 12.4). Tap 'Studio World Tour' to pick from 50 studios, walk around each 3D control room, tap 'Next studio' or 'Leave the studio'. Visited studios are remembered. It pays no coins and has no links out.
- Studio names are proposed and need the owner's approval before this is shown to players.
- Passed the headless test on the build machine only. Not tested on a phone.

## Dec 21, 11:40pm, the last three queue batches (chat build)
- live/villeLantern.js: on the Ville Lake dock, an orange ring at (190.5, -10) beside a small stand of paper lanterns. Stand on the ring and tap 'Launch a lantern' (right bottom:364px). One lantern a day drifts out from the end of the dock and stays glowing on the lake; up to ten of your lanterns float there. Each launch pays 5 in-game coins. The button then shows how many you have launched.
- live/villeShoe.js: a horseshoe pit in the Countryside just north of Main Street. Silver ring at (134, 17.5), sand pit and stake at (134, 23.5) under a HORSESHOES sign. Tap 'Toss horseshoes' (right bottom:364px), then tap TOSS when the dot is in the green: ringer 3, leaner 2, close 1. Three shoes a round, 2 in-game coins a point, at most 12 coins a day here.
- live/villeTimes.js: a 'Ville Times' chip in the Menu (left top:502px). It opens a made-up front page whose headlines come from the player's own saved stats: best street stage set, fish caught, badges, guitar picks, coins, plus lanterns, stone skips, stickers and best horseshoe round when there are any. It adds nothing to the 3D town and pays no coins.
- To try them: the dock is at the east end of Main Street; the horseshoe pit is on the north side of Main Street about two thirds of the way from Broadway to the lake; the paper is in the Menu.
- Passed the headless test on the build machine only (launched a lantern, second tap refused, played a full horseshoe round and got paid once, opened and closed the paper). Not tested on a phone. Covers queue batches 34, 35 and 36. The queue is now finished.

## Dec 21, 9pm, lucky crate
- live/villeCrate.js: inside the Pop-Up Market. A wooden Lucky Crate sits in the back left corner with an orange ring on the floor in front of it (room spot -6.6, -4.6) and a sticker board on the wall above. Stand on the ring and tap 'Lucky crate' (right bottom:148px, only in this room) to open the sticker book: twelve slots, a question mark for each sticker not found yet. Once a day 'Open the crate' gives one free made-up sticker (Starlight Guitar, Golden Mic, Rocket Boot, Sleepy Moon, Neon Cactus, Thunder Drum, Lucky Clover, Comet Fiddle, Sparkle Star, Hover Bus, Robot Roadie, Rainbow Encore). The lid swings open and the sticker floats up. New stickers come first, so the book fills in twelve visits; after that the crate gives spares. Filling the book pays 25 coins once (in-game only). Nothing is for sale. The wall board lights a dot for each sticker found. State in `ville33`.
- To try it: the Pop-Up Market door is on Main Street at (46, 4), east of Broadway. Tap Enter, walk forward past the stalls and go to the back left corner.
- Passed the headless test on the build machine only. Not tested on a phone.

## Dec 21, 8:00pm, Pack the Gig Bag at the Band Aid Clinic
- live/villeGigBag.js: inside the Band Aid Clinic. A packing table with an open green gig bag and a 'PACK THE GIG BAG' sign stands in the back left corner under the heartbeat screen (room spot -6, -7.4), with a green ring on the floor in front of it (-6, -4.8). Stand on the ring and tap 'Pack the gig bag' (right bottom:148px, only in this room). A packing list of six things shows for six seconds (or tap 'I'm ready'), then hides. A tray of ten shows; tap only the six that were on the list. Each right pick drops a glowing block into the 3D bag. No wrong picks pays 15 coins, one or two pays 10, more pays 6, once a day (in-game only). The gear is dealt fresh from fourteen plain items each game.
- To try it: the Band Aid Clinic is on Main Street, west of Broadway, door at (-30, 4.2). Tap Enter, then walk forward and to the left to the green ring in the back left corner.
- Passed the headless test on the build machine only (a perfect game paid 15 coins, a second game with two wrong picks paid nothing more, walking away closed the game). Not tested on a phone. Covers queue batch 32.

## Dec 21, 7pm, steel guitar slide game
- live/villeSlide.js: inside the Steel Guitar Saloon. A pedal steel guitar stands in the back right corner (room spot 6.8, -5.8) under a 'SLIDE ALONG' sign, with a pink ring on the floor in front of it. Stand on the ring and tap 'Play the steel guitar' (right bottom:148px, only in this room). A green glow drifts along the strings for 20 seconds; drag the silver bar to stay inside it. A steel guitar tone follows the bar, and a harmony note joins in while the bar is on the glow. The score is the share of time on target: 75% or more pays 15 coins, 50% pays 10, 25% pays 6, once a day (in-game only). Best score saved. State in `ville31`.
- To try it: the Steel Guitar Saloon door is on the east side of Broadway at (5.8, -51). Tap Enter, then walk forward and to the right, past the stage, to the pink ring in the back right corner.
- Passed the headless test on the build machine only. Not tested on a phone.

## Dec 21, 6:00pm, Fan Mail Run at the Post Office
- live/villeMail.js: a fan-mail errand. Inside the Post Office a sorting table with a 'FAN MAIL' sign and three glowing letters stands in the back right corner, with a blue ring on the floor in front (room spot 7.2, -4.2). Stand on the ring and tap 'Pick up fan mail' (right bottom:148px, only in this room). Three mailboxes stand on the Broadway sidewalk north of Main Street: pink at (5.7, 22), blue at (-5.7, 50) and yellow at (5.7, 79). While you carry mail each one that still needs a letter shows a glowing ring, a raised flag and a thin beam of light. Walk up to one and tap 'Drop a letter' (right bottom:364px). A small status box (top:202px) shows letters delivered, the 90-second clock and which mailboxes are left; the clock starts when you step outside and has a Stop button. Delivering all three pays once a day: 15 coins with 40 or more seconds to spare, 10 if in time, 6 if late (labelled in-game only). Most seconds to spare is remembered. State in `ville30`.
- To try it: the Post Office is on Main Street, west of Broadway, door at (-62, 15.8). Tap Enter, walk to the back right corner, tap the button, leave, walk east along Main Street to Broadway and turn north (away from the shops).
- Passed the headless test on the build machine only (picked up, delivered all three, stopped a run, second run paid nothing). Not tested on a phone. Covers queue batch 30.

## Dec 21, 5:00pm, Match the Pairs in Hat Bar and Boots & Brims
- live/villePairs.js: a memory game in both hat and boot shops. A felt card table with twelve face-down cards and a 'MATCH THE PAIRS' sign stands on the right side of each room, with a yellow ring in front of it. Stand in the ring and a 'Match the pairs' button shows at right bottom:148px. Twelve cards open on screen: six pairs (cowboy hat, top hat, ball cap, cowboy boot, rain boot, snow boot), each drawn from plain shapes. Tap two cards; a pair stays face up, anything else flips back after a moment. The cards on the 3D table turn and glow along with the game. Finishing pays coins once a day by tries (9 or fewer: 15, 13 or fewer: 10, otherwise 6), labelled in-game only, and the fewest tries is remembered. State in `ville29`, shared by the two rooms.
- To try it: Hat Bar is on the east side of Broadway and Boots & Brims on the west side. Tap Enter at the door, then walk forward and a little to the right to the yellow ring by the card table.
- Passed the headless test on the build machine only (played through to the end in both rooms). Not tested on a phone. Covers queue batch 29.

## Dec 21, 4:30pm, open in the app (prepared, NOT live)
- The owner tapped Sound Rack and the studio station and 'Open in the CSHQ app' opened the website. Today's phone app cannot be opened on a chosen page from outside, so this needs an app update first (center-stage-hq pull request 690).
- live/villeAppLink.js is built and tested on the build machine but is NOT in the manifest. Once the new app build is on phones, add it to the end of `scripts` and raise `v`. Then every 'Open in the CSHQ app' and 'Play in the CSHQ app' button opens the phone app on that page; if the app does not open, a small bar offers the website.

## 2026-12-21 Real-look building fronts (chat build, owner request)
- The owner said the town looks like a kids game and asked for different colors, brick and all-glass windows. `live/villeFacade.js` re-skins the 28 street buildings in eight styles (red, dark brown, white, charcoal, buff, sage and navy brick, white stucco, plus all-glass shops), gives the tall buildings and towers glass curtain walls in five tints, swaps the glowing shop fronts for glass storefronts, and turns the neon awnings into striped canvas in a calmer shade of each place's own color.
- Textures are drawn in code (512 px, with depth and shine maps), nothing is downloaded, and no draw calls are added. Tested in a desktop test browser only.

## 2026-12-21 Streets cleared of trees (chat build, owner request)
- The owner said the street trees make it hard to see where you are and what place you are about to enter. `live/villeTidy.js` hides every palm along Broadway and Main Street except one landmark palm at their corner (7.2, 15). `live/villeModels.js` no longer puts model trees on Broadway's sidewalks. Lake palms, countryside trees and the December tree stay.

## Dec 21, 4:00pm, Vinyl Barn record sorting
- live/villeVinyl.js: inside the Vinyl Barn. A record rack with a 'SORT THE STACK, A to Z' sign stands against the back wall on the left, with a small record player beside it and a yellow ring on the floor in front (room spot -7.2, -4.6). Stand on the ring and tap 'Sort the records' (right bottom:148px, only in this room). Eight records with made-up titles show in a grid; tap them in A to Z order inside 30 seconds. A wrong tap costs 2 seconds. Each record you get right drops to the lower shelf and glows green. Finishing pays 15, 10 or 6 coins by time left, once a day (in-game only). Best time saved. Titles are picked from 21 made-up ones, so each go is different. State in `ville28`.
- To try it: the Vinyl Barn door is on the west side of Broadway at (-5.8, -38). Tap Enter, walk forward past the record crates, then left to the back left corner.
- Passed the headless test on the build machine only. Not tested on a phone.

## 2026-12-21 Real-look test room hidden (chat build)
- The owner did not want a test door in the game for everyone. `live/villeSplat.js` now adds nothing at all unless the page link ends in `?look=1`. No door, button or room for normal players.

## 2026-12-21 Real-look test room (chat build)
- Added `live/villeSplat.js`: a glowing doorway marked REAL LOOK on Broadway's east sidewalk at (8.6, 30), a few steps north of the start. Stand on its ring and tap "Step into the real-look room".
- Inside is one realistic room drawn on the phone itself (a Gaussian splat). First-person view, walk with the stick or by tapping, a "Smoothness" readout in frames a second, a Detail button (Light, Standard, High) and "Leave the room".
- The room is a public sample scene, not Ville art. It is there to judge the look and the phone speed before paying for a world-making tool.
- Tested in a desktop test browser only (enter, walk, wall stop, change detail, leave). Not tested on a phone.

# The Ville build log (newest first)

## Dec 21, Tune Up in Six String Supply
- live/villeTune.js: inside Six String Supply. A big orange guitar on a stand and a TUNE UP dial stand on the left side of the room (room spot -6.6, -2.9, dial at -4.9, -2.9), behind the stool on the red rug, with an orange ring on the floor around the stool (room spot -6.6, -0.6). Stand on the ring and tap 'Tune the guitar' (right bottom:148px, only inside this room). The six strings (E A D G B E) are tuned one at a time: a needle swings between low and high, and you tap 'Stop the needle' while it is in the green. In tune plays that string's note and moves on; a miss plays a flat or sharp note, says 'Too low' or 'Too high' and lets you try again. The needle gets a little faster and the green a little narrower with each string. The strings on the big guitar turn green as they are tuned, and the dial's needle swings with the one on screen. When all six are in tune a strum plays. Once a day it pays coins: 15 for six taps, 10 for seven to nine taps, 6 otherwise (in-game only). Fewest taps saved. Walking off the ring closes the game. State in `ville27`.
- To try it: the Six String Supply door is on Broadway at (-5.8, -64). Tap Enter, then walk forward and left to the stool on the red rug.
- Passed the headless test on the build machine only. Not tested on a phone.

## Dec 21, Rhyme Time in the Songwriter Lounge
- live/villeRhyme.js: inside the Songwriter Lounge. A chalkboard that reads RHYME TIME stands at the back left of the room (room spot -7.2, -7.4) with a green ring on the floor in front of it (room spot -7.2, -5). Stand on the ring and tap 'Play Rhyme Time' (right bottom:148px, only inside this room). Each round shows a word and four choices; tap the one that rhymes. The right answer lights green, a wrong pick lights red. Ten rounds, drawn from 16 rhyme families so every game is different. Pays 1 coin per right answer, or 15 for a perfect ten, once a day (in-game only). Best score saved. It is well away from the writers round ring by the stage. State in `ville26`.
- To try it: the Songwriter Lounge door is on Broadway at (-5.8, -77). Tap Enter, then walk to the back left corner, past the sofas, to the green ring.
- Passed the headless test on the build machine only. Not tested on a phone.

## Dec 21, weekly scavenger hunt
- live/villeHunt.js: a Hunt chip (left top:468px, so it shows as a row in the Menu) opens a card in the middle of the screen with this week's current riddle. Five original riddles point at the street stage (10,45), the dock, the Ferris wheel, the campfire (126,24) and the home lot (-73,56), in an order that changes each week (weeks start on Monday). Read the clue, then walk to the spot: a toast (top:372px) says it is solved and the Hunt row shows 1/5, 2/5 and so on. A clue only counts after it has been read, so walking past a spot by chance does not solve it. 'Give me a hint' names the part of town. Finding all five pays 40 coins once a week (in-game only); the card then says how many days until the next hunt. Nothing new is placed in town. State in `ville25`.
- To try it: tap Menu, then Hunt, read the riddle, close the card and walk to the place it describes. Open Menu, then Hunt, again for the next clue.
- Passed the headless test on the build machine only. Not tested on a phone.

## Dec 21, street art wall
- live/villeMural.js: a brick mural wall on the open Fairgrounds grass at (-88,-42), east of the Ferris wheel and north of the Fairgrounds stage, facing south, with paint cans at its foot and a pink ring in front at (-88,-38.6). Standing on the ring shows 'Paint the wall' (right bottom:364px). A panel (bottom:20px) opens with nine colors and an eraser above a 12 by 8 grid of tiles: pick a color, then tap or drag across the tiles. The big wall in town changes as you paint. 'Clean wall' wipes it (tap twice). The painting is saved on the device and is back on the wall on the next visit. No coins involved. State in `ville24`.
- To try it: travel to the Fairgrounds, then walk east and a little north past the Ferris wheel to the brick wall with the pink ring in front of it.
- Passed the headless test on the build machine only. Not tested on a phone.

## Dec 21, Fairgrounds round two
- live/villeFair2.js: two more fair games on the open grass at the north-west corner of the Fairgrounds, just past the high striker. Balloon pop booth at (-124,-25) with its orange ring at (-124,-22): tap 'Pop balloons', then START; balloons puff up on a 12-square board for about a second each, tap them before they shrink. 6 pops in 12 seconds pays 4 coins, 10 pops pays 8 (in-game only). Best score saved. Duck pond at (-131,-27) with its ring at (-131,-23.4): eight ducks paddle in a circle; tap 'Pick a duck' and choose one to turn over its star: gold 6 coins, silver 3, blue 1 (in-game only). Three prize picks a day, after that picks are just for fun. Both use the shared outdoor button at right bottom:364px and a bottom panel at bottom:20px. State in `ville23`.
- Coin cap: both games count toward the same 40 fair coins a day as the high striker, ring toss and pinatas. This file watches `ville10` once a second, will not pay past 40 in total, and writes the day's total back to `ville10` when the page is hidden or closed. Known limit: villeFair.js only reads `ville10` when the game loads, so coins won here are not seen by the older fair games until the next load.
- To try it: go to the Fairgrounds, walk to the high striker, then keep going a little north-west to the red booth with the glowing balloons; the duck pond is just to its left.
- Passed the headless test on the build machine only. Not tested on a phone.

## Dec 21, lake stone skipping and ducks
- live/villeLake.js: a stone-skipping game on the Ville Lake shore. A blue ring sits on the grass at (184.5, -5), just north of where the dock meets the shore, with a small pile of stones and a marker post beside it. Standing on the ring shows 'Skip a stone' (right bottom:364px). Tap THROW, then tap SKIP each time the stone comes down to the water (white dot in the green part of the meter). Each skip gets a little quicker with a smaller green zone; tapping too early or too late sinks the stone. Ripples spread where it lands. 2 coins a skip, up to 12 coins a day (in-game only). Best throw saved. Four ducks (two yellow, one brown, one white) paddle in a slow loop on the water just north of the dock around (197, -0.8). State in `ville22`.
- To try it: travel to Ville Lake, walk east toward the dock, and step onto the blue ring on the left just before the dock goes out over the water. The ducks are on the left as you walk out along the dock.
- Passed the headless test on the build machine only. Not tested on a phone.

## Dec 21, Volt Up charge-up
- live/villeVolt.js: a big battery tower in the middle of the Volt Up Charging room (room spot 0, 0.4) with a yellow floor ring in front of it (room spot 0, 2.7). Standing on the ring shows 'Charge the big battery' (right bottom:148px, only inside Volt Up Charging). A white marker sweeps across a meter; tap Stop while it is inside the green. Three charges, each one quicker with a smaller green zone; a miss lets you try that charge again. The tower's three cells light up as you go. Filling all three pays 10 coins, or 15 with no misses, once a day (in-game only). State in `ville19`.
- To try it: Volt Up Charging is on Main Street, a short walk east of Broadway (across the street from Rocket Diner). Walk in and go straight ahead to the yellow ring.
- Passed the headless test on the build machine only. Not tested on a phone.

## Dec 21, afternoon (line dance)
- live/villeScoot.js: a line-dance game inside Broadway Boot Scoot. A green ring sits in the middle of the dance floor (room spot 0, 2.8). Stand on it and tap 'Join the line dance' (right bottom:148px). Arrows scroll down four lanes; tap the matching arrow pad as each one reaches the line. 28 steps to an original backing tune, floor tiles light up on good steps. Coins by score (up to 15) once a day, in-game only. Best dance saved. State in `ville14`.
- To try it: walk in the door of Broadway Boot Scoot, step forward onto the green ring, tap the button.
- Passed the headless test on the build machine only. Not tested on a phone.

## Dec 21, afternoon
- live/villeOrder.js: an order window inside Neon Taco and inside Hot Chicken 3050. A counter with six topping tubs and a yellow floor ring sits to the right of where you walk in (room spot 3.4, 2.8). Stand on the ring and tap 'Work the order window' (right bottom:148px). The order shows for two seconds, then you tap the toppings back in the same order: three orders of 3, 4 and 5 toppings. Filling all three pays 12 coins once a day in each kitchen (in-game only). A wrong tap shows the order and lets you start over. State in `ville17`.
- To try it: walk in the door of Neon Taco or Hot Chicken 3050, step to the yellow ring on the right, tap the button.
- Passed the headless test on the build machine only. Not tested on a phone.

## 2026-12-20, built by hand before the overnight runs
Installed in the PlayCanvas project (ville/base): the town, 19 designed venue rooms with links into the app, the walk-in arcade, horse, hover bike, garage with 7 rides (pickup, work truck, volt truck, tour bus, helicopter, dirt bike, lake boat), street coins, roof signs, 6 travel tubes, daily spin, login streak, 6 hidden gold records, wishing fountain, fireworks, balloon, blimp, levels and a dog.

## Dec 20, later
- villeStage.js (asset 323116798): Broadway street stage at (10,45), tap-the-beat set, crowd grows, coins by hits, best set saved in `ville7`. Installed by hand in the PlayCanvas editor.
- villeQuest.js (asset 323117929): fishing off the dock at (197,-10), Ferris wheel ride at (-110,-34.5), 3 daily quests with coin rewards, fish journal, state in `ville8`. Installed by hand.
- Both passed the headless test on the build machine only. Not tested on a phone.

## Dec 20, night
- ville/live/villeStudio.js: first add-on shipped through the live folder. Studio Row: glass vocal booth (pink ring, 'Sing a take') and drum pad table (orange ring, 'Play the drum pads'). Songwriter Lounge: writers round (purple ring by the stage, 'Join the writers round'). Buttons sit at right bottom:148px indoors. State in `ville9`.
- villeLive.js loader written (source in ville/src, built copy in ville/base). It shows a small 'live: N/M' label under the build number.

## Dec 21, morning
- live/villeFair.js: Fairgrounds high striker at (-118,-30), ring toss at (-120,-44), three coin pinatas, and a Badges chip (left top:298px). Fair games pay at most 40 coins a day. State in `ville10`.
- live/villeTown.js: campfire at (126,24), stargazing spot at (140,30), five hay bales near (110,28), buskers at (6.5,-31.5), (-6.5,20), (6.5,70), food trucks at (104,22) and (166,-18), photo spot at (170,-6), benches. State in `ville11`.
- live/villeExtras.js: skateboard chip (left top:332px), stunt gates on Broadway at z -92, -45, 28, 84, twelve guitar picks, December tree at (-9,3) and snow, October pumpkins, home lot at (-73,56) with trophy shelf. State in `ville12`.
- All three passed the headless test on the build machine only.

## Dec 21, later morning
- live/villeStreet.js: Photo chip (left top:366px) hides every button for five seconds; Radio chip (left top:400px) cycles three original loops, off by default; six townsfolk stroll Broadway between z 18 and 96 and show a tip bubble (bottom:504px) when the player is close. No storage key used.

## Dec 21, midday
- live/villeBook.js: eight backstage passes (glowing cards floating over the road) on Broadway at z -75, -35, 62, 75 and on Main Street at x -95, -50, 65, 125; eight pins (small shiny buttons low on the road) on Broadway at z -65, -25, 35 and on Main Street at x -90, -15, 20, 110, 170. Walk over one to pick it up: 3 coins each, 60 for a full set (in-game only). A Book chip (left top:434px) opens the collection book, which also counts gold records and guitar picks, 34 items in all. Toast at top:478px. State in `ville16`.
- To try it: walk north up Broadway from Main Street; the first pin is at (2,35). Then tap the Book chip.
- Passed the headless test on the build machine only. Not tested on a phone.

## Dec 21, 9:55am
- live/villeMenu.js: CJ's phone showed the left-side chips covering store cards. All left chips are now hidden and gathered into one Menu button (left:8px, top:160px) that opens a pop-up list; tapping a row taps the hidden chip. CJ's phone also showed `live: 5/5`, so the loader works on iPhone.

## Dec 21, lobby piano
- live/villePiano.js: an upright piano in the Ville Hotel lobby, at the back left of the room (local -3.8, -5.8) with a gold ring in front of it. Standing on the ring shows 'Play the lobby piano' (right bottom:148px, only inside the hotel). Eight on-screen keys play a C scale. 'Hear the tune of the day' plays six notes and lights the keys; copying them pays 15 coins once a day (in-game only). The tune is made from the date, so it changes daily. State in `ville15`.
- To try it: walk to the Ville Hotel door on Broadway at (5.8,-77), go in, walk to the gold ring at the back left.
- Passed the headless test on the build machine only. Not tested on a phone.

## Dec 21, night fix
- live/villeNight.js: CJ's phone showed the C (night) look with pure black ground away from the roads. Outdoors at night the add-on now adds moonlight (sun 0.95, colour #aebcff, sky light 1.2) so grass, fields and the dog are visible. It also puts sky light back to normal after leaving a room in the day looks. No buttons, no storage key.
- Passed the headless test on the build machine only.

## Dec 21, diner jukebox and shake bar
- live/villeDiner.js: inside Moon Pie Diner and Rocket Diner. A jukebox stands right of the middle of the room (local 3.6, 1.2) with a gold ring in front of it: 'Play the jukebox' lists four original chiptune tunes (Moon Pie Shuffle, Rocket Hop, Neon Lullaby, Two-Lane Boogie); tap one to loop it, tap again to stop; it stops when the player leaves the diner. A shake bar sits on the left end of the counter with a ring at local (-3.2, -1.4): 'Make a milkshake' is a tap game, 20 taps in 8 seconds fills the glass; a full glass pays 8 coins once a day in each diner (in-game only). Both buttons are at right bottom:148px, only inside those two rooms. State in `ville18`.
- To try it: Moon Pie Diner is on the east side of Broadway, Rocket Diner is on Main Street near x 30. Tap Enter, walk forward and right to the gold ring for the jukebox, or forward and left to the ring by the counter for the shake.
- Passed the headless test on the build machine only. Not tested on a phone.

## Dec 21, tour bus depot
- live/villeDepot.js: inside the Tour Bus Depot. Tour map: the route painted on the back wall now has a name board under it and a glowing pin on each stop, with a yellow ring on the floor in front (room spot 6.6, -6.2). Stand on it and tap 'Look at the tour map' to see five made-up stops (Banjo Bend, Fiddle Falls, Neon Mesa, Reverb Ridge, Encore Harbor); tap a stop to read about it, and a bus icon marks where the bus is today. Load the bus: a gear cart and a green ring sit beside the bus (room spot -2.6, 2.6). Tap 'Load the bus', then tap six pieces of gear from heaviest to lightest inside 20 seconds; a wrong tap costs 2 seconds; crates stack up by the bus as you go. A full load pays 10 coins once a day (in-game only). Best time saved. Both buttons are at right bottom:148px, only inside this room. State in `ville21`.
- To try it: the Tour Bus Depot door is on Main Street at (-46, 4). Tap Enter, walk forward and left to the green ring by the bus for the game, or to the back right corner for the map.
- Passed the headless test on the build machine only. Not tested on a phone.

## Dec 21, golf cart and hot rod
- live/villeRides.js: two free rides parked on the south edge of Main Street. A green golf cart starts at (-22, 13.3), west of Broadway near Studio Row, and a red hot rod starts at (52, 13.3), east of Broadway near the merch shop. Walk up to one and a button shows at right bottom:418px: 'Drive the golf cart' or 'Drive the hot rod', then 'Park the ...'. The golf cart is a bit under twice walking speed and the hot rod is about three times walking speed, on Broadway and Main Street only; off the roads they move at walking speed. Each ride stays where it was parked and is remembered on the device; walking into a venue while driving parks it by the door. Getting in steps the player off the horse, hover bike or a garage ride first. No coins involved. State in `ville13`.
- To try it: from the start, walk south down Broadway to Main Street and turn left (west) for the golf cart or right (east) for the hot rod.
- Passed the headless test on the build machine only. Not tested on a phone.

## Dec 21, 11:50am
- live/villeLookUp.js: CJ's screen recording showed the far-out view locked looking straight down. Drag up/down now has a wider range. Far out, the camera tilts from top-down to a skyline view (kept above rooftops). Close in, it can look up at the sky and nearly straight down. First-person view gets a wider range too. It moves its own update handler to the front of the app 'update' list so the avatar picture stays lined up; do not copy that trick elsewhere.

## Dec 21, 12:40pm, real 3D models
- live/villeModels.js with live/models/pack1.glb, city.png, nature.png. First real models in the game, all CC0 (public domain) from Kay Lousberg's KayKit packs on GitHub: City Builder Bits 1.0 and Medieval Hexagon Pack 1.0. The 44 ball-on-a-stick trees are hidden and replaced by modelled trees. Added: 17 parked cars along Main Street, benches, fire hydrants and trash cans on Broadway, bushes, a water tower at (150,30), two traffic lights at the Broadway and Main crossing, rocks, water plants and lilies at the lake, a ring of mountains and hills past the edge of the map, drifting clouds. All static models share one batch group, so the draw-call count did not go up. The pack's police car is not used.
