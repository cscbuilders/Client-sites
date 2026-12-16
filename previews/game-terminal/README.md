# Game Terminal store preview

Live: https://previews.centerstagehq.app/game-terminal/

To edit: change `shared/store-kit/stores/gt.js` (designs, pieces, menu, words) or its entry in `shared/store-kit/clients.py` (colors, fonts, logo), then run
`python3 shared/store-kit/build.py previews gt` and `python3 shared/merch-audit/audit_art.py previews/game-terminal/index.html` (must print FAILS: 0).
