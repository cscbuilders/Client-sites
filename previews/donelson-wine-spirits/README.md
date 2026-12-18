# Donelson Wine & Spirits · CSHQ store page (concept preview)

Cumberland Hospitality Group rollout (Barrett Hobbs). Retail liquor store, so no food/drink ordering:
the venue-kit menu section is replaced by a "Visit the store" block (src/retail_patch.py + src/visit.html).
Real logo: mansion logo from cumberlandhospitalitygroup.com. Store info: 2501 Lebanon Pike, (615) 889-3582, since 1979.
Build: python3 src/venue_data.py -> donelson.json; shared/venue-kit/venue_build.py donelson.json <out>; then retail_patch.py; delete menu files.
No partnership video yet: the door-scan video doesn't fit a bottle shop.
