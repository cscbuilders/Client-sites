# Nuthin Fancy Co. · CSHQ brand page (concept preview)

Built on the Palace store system. Build: python3 src/build.py src/template.html src/art_block.js src/garments.json index.html
Uses ONLY their real logo (nf-black / nf-white from nuthinfancyco.com: Header-logo-4.png, NF_Logo.png). No invented brand designs unless they ask.
In-stock section uses their real products and photos from nuthinfancyco.com, linking to their store.
No partner deal on the page unless CJ says so.
Prices: match nuthinfancyco.com (products.json). Regular: hats $40, tees $36 (Bottomland $42), hoodies $70. Dec 14 2026 they run 20% off sitewide, so in-stock cards show sale price with regular struck through. Live prices (Dec 14): each in-stock price has data-nf="<shopify handle>" and a script at the end of template.html fetches nuthinfancyco.com/products/<handle>.js on load (Shopify allows cross-site reads), so sale/regular prices and sold-out tags follow their store on their own. Baked prices are the fallback if the fetch fails; refresh them now and then. New in-stock card: copy one and set data-nf to the product handle.
