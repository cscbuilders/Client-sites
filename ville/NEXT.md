# Build queue (take the first batch not yet marked DONE, mark it DONE in the same push)

1. DONE (Dec 20): street stage. Fishing and the Ferris wheel ride and daily quests are done too.
2. DONE (Dec 20): Studio Row vocal booth and drum pads, Songwriter Lounge writers round (ville/live/villeStudio.js).
3. DONE (Dec 21): badges chip with 10 badges (live/villeFair.js).
4. DONE (Dec 21): Fairgrounds high striker, ring toss and coin pinatas (live/villeFair.js).
5. DONE (Dec 21): campfire song prompts, stargazing, hay bale coin hunt (live/villeTown.js). Not built: a walk-through hay maze (add-ons cannot add walls).
6. PART DONE (Dec 21): free skateboard and four stunt gates on Broadway (live/villeExtras.js). Still open: golf cart and hot rod as Garage rides.
7. DONE (Dec 21): three buskers, two food trucks, a photo spot at the lake, benches (live/villeTown.js).
8. DONE (Dec 21): December snow and a lit tree, October pumpkins (live/villeExtras.js). July fireworks already existed.
9. DONE (Dec 21): 12 hidden guitar picks, counted on the trophy shelf (live/villeExtras.js). Still open: backstage passes and pins, a collection book.
10. DONE (Dec 21): home lot at (-73,56) with a trophy shelf card (live/villeExtras.js).
11. CLAIMED (Dec 21, being built right now by another run; do not take it). Golf cart and hot rod: two more rides, done the same way as the hover bike in src/villeBike.src.js (a parked model, a Ride button, faster on roads only).
12. Backstage passes and pins: two more hidden collectible sets on roads, plus a collection book chip.
13. CLAIMED (Dec 21, being built right now by another run; do not take it). Broadway Boot Scoot room (P.room.n === 'Broadway Boot Scoot'): a line-dance game. Arrows scroll, the player taps the matching arrow pad on the beat, the floor tiles light up, coins by score once a day. See src/villeStudio.src.js for how to build inside a room.
14. CLAIMED (Dec 21, being built right now by another run; do not take it). Ville Hotel room: a lobby piano with 8 on-screen keys that play notes, plus a 'tune of the day' of 6 notes to copy for a once-a-day coin reward.
15. Neon Taco and Hot Chicken 3050 rooms: an order-up memory game (the counter shows 3 to 5 toppings for two seconds, the player taps them back in order).
16. Moon Pie Diner and Rocket Diner rooms: a jukebox with four short original chiptune loops (write your own melodies), and a milkshake tap game.
17. Volt Up Charging room: a charge-up timing game (stop the meter in the green three times).
18. Tour Bus Depot room: a tour map on the wall with five made-up town names, and a quick 'load the bus' packing game (tap the gear in the right order).
19. Ville Lake shore near (176,-4): a stone-skipping timing game, and a few ducks (simple shapes) that paddle in a slow loop near the dock.
20. Fairgrounds, round two, in open ground near (-122,-22): a balloon pop booth and a duck pond pick-a-duck game. Share the 40-coins-a-day fair cap by reading and writing `ville10` (see src/villeFair.src.js).
21. Street art wall: a mural wall in open ground where the player taps tiles to paint them from a palette; the painting is saved on the device and redrawn next visit.
22. CLAIMED (Dec 21, being built right now by another run; do not take it). Ville Radio: a small chip (left side, free spot) that plays one of three original chiptune loops while roaming. Off by default, remembers the choice.
23. Weekly scavenger hunt: five riddle clues that each point at a known spot in town (stage, dock, Ferris wheel, campfire, home lot); a chip shows the current clue; finishing pays coins once a week.
24. CLAIMED (Dec 21, being built right now by another run; do not take it). Photo mode: a camera chip that hides every on-screen button for five seconds so the player can screenshot, then brings them back.
25. CLAIMED (Dec 21, being built right now by another run; do not take it). Townsfolk: six simple figures that stroll up and down the open stretch of Broadway north of Main Street; standing near one shows a one-line tip about something to do in town.

Before placing anything outdoors, check the spot against the map facts in BUILD.md, and keep clear of every spot already listed in LOG.md.

When every batch above is marked DONE, do not invent new work. Say so in the run report and stop.
