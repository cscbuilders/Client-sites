# Store kit

One shared store page, one file per business. Built Dec 15, 2026 for the first ten pitches, same sections as Losers and Duck Blind.

- `stores/<code>.js`: that business's designs, pieces, signature item, menu and words
- `clients.py`: slug, fonts, real logo files, three page looks
- `lib.js`: type engine. Every line is measured, so text is never stretched and never collides
- `icons.js`: illustrations. `mock.js`: skillet, bowling pin, pin flag, title belt, gold record, buckle
- `brand/`: each business's real logo (light and dark versions) and cover photo from its own site

Build one: `python3 shared/store-kit/build.py previews pr`  Build all: `python3 shared/store-kit/build.py previews`

Codes: pr = princes-hot-chicken, pp = pancake-pantry, eb = eastside-bowl, jd = john-dalys, dc = dc-sports-bar, se = sound-emporium, pw = pinewood-social, gt = game-terminal, fs = fogg-street, ht = honky-tonk-central
