# The Ville build log (newest first)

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
