# Client-sites

One folder per CSHQ client site. Each folder is its own Cloudflare Pages project (root directory = the folder).

- `veteranventuresoutdoors.com/` — Veteran Ventures Outdoors, 22 A Day Event store
- `previews/` — private pitch store previews (Nashville Palace, DC Sports Bar & Grill)

## Where things live (never send a client a Claude link)
- Pitch previews: `previews/<client>/` -> https://previews.centerstagehq.app/<client>/ (Pages project `cshq-previews`, serves the `previews` folder).
- Center Stage Business HQ site: `previews/business/` -> https://previews.centerstagehq.app/business/
- Signed clients: move the build into its own folder named for their domain (like `veteranventuresoutdoors.com/`), make a Pages project whose output folder is that folder, attach the client's domain, then delete the preview copy.
