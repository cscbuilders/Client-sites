# Usage: from repo root, with `python3 -m http.server 8765` running in the repo root:  python3 ville/test/check.py [out.png]
# Loads the whole game plus every script in ville/live/manifest.json and fails on any page error.
import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-sandbox'])
        pg=await b.new_page(viewport={'width':390,'height':780}); logs=[]
        pg.on('pageerror',lambda e: logs.append('PAGEERR '+str(e)))
        await pg.goto('http://localhost:'+__import__('os').environ.get('PORT','8765')+'/ville/test/test.html')
        await pg.wait_for_function('window.__ready',timeout=90000)
        await pg.wait_for_timeout(9000)
        errs=await pg.evaluate('__err'); ok=await pg.evaluate('!!(window.__v&&window.__vc)')
        await pg.screenshot(path=sys.argv[1] if len(sys.argv)>1 else 'check.png')
        await b.close()
        print('page errors:',logs); print('script errors:',errs); print('game api ready:',ok)
        sys.exit(0 if (not logs and not errs and ok) else 1)
asyncio.run(main())
