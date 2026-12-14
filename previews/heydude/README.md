# HEYDUDE · CSHQ brand page (concept preview)

Built on the Palace store system, same as previews/nuthin-fancy.
Build: python3 src/build.py src/template.html src/art_block.js src/garments.json index.html (run from this folder; profile.json feeds the header).

Logo: ONLY their real badge (src/logo-heydude-badge.svg, from heydude.com /images/logo-heydude-badge.svg), stored as `hd-badge` in garments.json and drawn as-is. No redrawn or invented HEYDUDE designs unless they ask.
Brand look sampled from heydude.com: blue #4F87C6, light blue #B9CFE7, cream #F1F0EB, dark #141215 / #2C272D. Their fonts (Dudefont, Trade Gothic Next) are licensed, so the page uses Archivo (wide) + Barlow / Barlow Condensed as stand-ins.
Story copy comes from heydude.com/about-us.html (founded 2008; freedom, comfort, simplicity; Western lifestyle; signature Wally). Owned by Crocs Inc.

In-stock section: their real products and photos, linking to heydude.com.
Prices match heydude.com exactly, per in-stock color, including sale prices (regular struck through). heydude.com blocks cross-site reads, so prices are baked in. Refresh:
  cd src && python3 hd_fetch.py instock_picks.json instock.json && python3 make_instock.py instock.json instock.html && cd .. && python3 src/build.py src/template.html src/art_block.js src/garments.json index.html
To change the lineup, edit src/instock_picks.json ([product id, color code or null, group, short description]); product ids are in heydude.com product URLs (/p/<name>/<id>.html).
Cart promos on heydude.com (e.g. extra 40% off sale styles, Dec 14 2026) are mentioned in the lead text, not baked into prices.

Made to order: badge dad hat, chest badge tee, big badge tee, badge hoodie, front badge hoodie, all from the verified catalog.
No partner deal on the page unless CJ says so. The old simple page (brand-partners-src/build.py) no longer builds heydude.
