# Cool Spots

Where Abu Dhabi's 500,000 new corals can live on the Barakah coast: thirteen summers of satellite sea temperature, read for every 100 m of sea.

Tatweer Hackathon Edition 2, Track 1: Environment ("Protecting Al Dhafra's water and nature"). Team Bueno.

**Try it:** https://echorover.github.io/cool-spots/ (phone or laptop, English and Arabic, works offline after the first visit)
**Evidence:** [EVIDENCE.md](EVIDENCE.md) and [the evidence page](https://echorover.github.io/cool-spots/evidence.html)
**For the judges:** [JUDGES.md](JUDGES.md) and a [33-second demo video](https://echorover.github.io/cool-spots/media/demo.mp4)
**Claims fixed before testing:** [pipeline/RULES.md](pipeline/RULES.md), committed before the blind checks ran

![Summer 2025 on the Barakah coast: living coral colours where the sea stays under 35 °C, white where it reaches the bleaching line](notes/screens/map_2025.png)

Everything on the map is measured from Landsat 8 and 9 surface temperature. Nothing is simulated.

## Changes since Milestone 3

- **New project for this track.** Our Milestone 3 entry on 15 December was Slow for Dugongs. We moved to Cool Spots on 16 December, and everything in this repository was built since then.
- **17 December:** Arabic and phone layout fixes, and updates now reach returning visitors.
- **19 December:** hall mode moved to new message servers after ntfy.sh [stopped accepting messages from other websites](https://docs.ntfy.sh/publish/#publishing-from-a-website). Site finder, demo video and JUDGES.md added. Five people outside the team tried the site, and a "How to use it" line was added because some were lost at first.

## Results at a glance

| What | Result |
|---|---|
| Clear Landsat passes read | 283 Landsat 8/9 passes (2013-2026) and 155 Landsat 7 passes, out of 1,087 searched |
| Warm-water excess east of the cooling-water outflow, before any unit | median +0.52 °C over open water (106 passes) |
| The same, with all four units online | median +3.08 °C (94 passes) |
| Blind check on a different satellite (Landsat 7, different days) | +1.95 °C with two or more units, against a bar of +1.0 °C. **Passed** |
| Summer area at or above 35 °C next to the plant | about 2.2 km² in 2013-2019, about 21 km² since March 2024 |
| Sea that stays a good planting spot since 2024 | about 57 km² of the 484 km² of sea on the map |

## The problem

Abu Dhabi is growing 500,000 coral colonies around the Barakah coast over three years. The Environment Agency – Abu Dhabi (EAD) runs the work and the Emirates Nuclear Energy Corporation (ENEC) funds it, as part of EAD's target of 4 million corals by 2030 ([Abu Dhabi Media Office, 6 Nov 2025](https://www.mediaoffice.abudhabi/en/environment/environment-agency-abu-dhabi-ead-and-emirates-nuclear-energy-company-enec-partner-to-cultivate-500000-coral-reefs-around-barakah-nuclear-energy-plant/)).

Gulf corals are among the most heat-tolerant anywhere, but they bleach when the sea stays at or above about 35 °C for weeks ([Riegl and Purkis 2012, quoted in Hadj-Hammou et al. 2025](https://www.mdpi.com/1424-2818/17/9/610)). UAE reefs bleached in 1996, 1998, 2002, 2010, 2011, 2012, 2017 and 2021 (same source).

So the first question for every nursery and outplant site is simple: does the sea here stay under 35 °C in summer? The Barakah coast has shallow lagoons that heat up, open water that stays cooler, and the plant's cooling-water outflow, which adds warm water near the shore. All three change from one 100 m patch of sea to the next.

## Who gains

- **The planting team** of the EAD and ENEC programme: a map that ranks every 100 m of sea by how often it reached 35 °C in recent summers, so corals go where they can live.
- **The corals themselves**, and the fish and fishermen that depend on them along the Al Dhafra coast.
- **Anyone siting a reef, nursery or fish farm** on this coast: the same map answers their question.

## What it does

1. **Summer heat by year.** Press play: summers 2013 to 2026, each the median of that year's clear passes, on one fixed colour scale. Living coral colours mean the sea stayed under 35 °C. White means it reached the bleaching line.
2. **Where to plant now.** Every 100 m cell gets a verdict from all clear summer passes since March 2024: a good spot (under 15% of passes at 35 °C), risky (15 to 40%) or too warm (40% or more).
3. **Plant a coral.** Tap any spot. You see its verdict, how it changed across three eras, and summer 2025 replayed pass by pass against the 35 °C line.
4. **Show the 5 coolest sites.** One press marks five places about 1 km across where every cell is a good spot, at least 3 km apart, with coordinates. The planting team can download every good cell as a CSV file.
5. **Hall mode.** A big screen shows a QR code. Everyone in the room plants a coral from their phone, and the screen counts how many made it.

**Try it in 2 minutes:** open the link, press *Play 2013 to 2026*, switch to *Where to plant now*, then tap the sea near the plant and then far offshore.

## Testable claims

Fixed in [pipeline/RULES.md](pipeline/RULES.md) on 16 Dec 2026, before the blind runs. Full numbers in [EVIDENCE.md](EVIDENCE.md).

| Claim | We are wrong if | Result |
|---|---|---|
| C1. The excess rises with each unit on the grid, and four units sit at least 2.0 °C above none | The medians are out of order, or the gap is under 2.0 °C | Gap +2.56 °C. Steps at units 2, 3 and 4; unit 1 alone made no measurable step (0.50 vs 0.52 °C), so by our own rule C1 is marked failed |
| C2. Blind: Landsat 7, a different satellite on different days, shows the same rise (at least +1.0 °C with 2+ units) | The gap is under 1.0 °C | **Passed**: +1.95 °C (24 vs 110 passes) |
| C2b. Blind: the other Landsat 8/9 orbit shows it too | The gap is under 1.0 °C | Inconclusive: no clear passes on that orbit |
| C3. At least 80% of new passes after 16 Dec show an excess above 1.0 °C | Under 80% once 5 new passes exist | Waiting for new passes |
| C4. The open-water reference stays under 35 °C | Median share 5% or more in either era | **Passed**: 0% before 2020 and since 2024 |

## Evidence

- The step chart and the per-unit table are rebuilt by one command from public data ([EVIDENCE.md](EVIDENCE.md)).
- A blind check on an independent satellite passed (C2).
- People testing the planting tool: see [EVIDENCE.md](EVIDENCE.md#people-who-tried-it).

## Feasibility and deployment

- **Cost:** AED 0 to run. Landsat data is free (USGS), read through Microsoft Planetary Computer. The site is static files on GitHub Pages.
- **Who runs it:** one person reruns `pipeline/claims.py` and `pipeline/build_web.py` when new passes arrive (every 8 days with Landsat 8 and 9 together), or a scheduled job does it.
- **Maintenance:** no servers, no accounts, no keys. The phone app keeps working at sea without signal.
- **Hall mode** passes plantings through the first of four public ntfy servers that works. A full hall on one Wi-Fi has not been tested.

## Scalability

- **Any coast, any outflow:** change the study box in `pipeline/common.py` and rebuild. The same method maps every desalination and power outflow along Al Dhafra (Shuweihat, Mirfa, Ruwais) and the rest of the Gulf.
- **Back to 2013 and forward forever:** Landsat 8 and 9 add a pass every 8 days.
- **Next layers:** Allen Coral Atlas habitat, depth, and the programme's own nursery sites on the same map.

## Limits

- **Surface, not reef depth.** The satellite reads the top of the sea. Corals a few metres down can be cooler.
- **The shoreline is less certain.** 456 cells (about 4.6 km²) were at 35 °C or more on at least 90% of summer passes in 2013-2019, before any unit ran. 449 of them are within about 300 m of land or masked cells, and half had 4 or fewer clear passes out of 13 in summer 2025. Very shallow water and wet sand in the same pixel can both cause this.
- **Too warm does not mean the plant did it.** Of the 5,019 cells marked too warm since 2024, 1,796 were already too warm in 2013-2019.
- **A verdict is not a survival forecast.** It counts how often the surface reached 35 °C, not how long it stayed there.

## What already exists

We learned the Landsat thermal-mapping technique for this coast from Khalifa University researchers (Gafoor, Al Shehhi and colleagues, [SPIE 13264, 2024](https://khazna.ku.ac.ae/en/publications/high-resolution-monitoring-and-modelling-of-thermal-plumes-from-n/)). NOAA Coral Reef Watch publishes bleaching heat alerts at 5 km for whole regions. Cool Spots adds what a planting team needs on this coast: a reactor-by-reactor check, a verdict for every 100 m cell, and a tool they can use on a phone at sea.

## Next steps

- Pair the satellite surface readings with temperature loggers at reef depth at the first nursery sites, so the verdicts are tuned for corals 3 to 10 m down.
- Add the programme's nursery and outplant locations as a layer, and track how those corals do against the map's verdicts.

## Run and verify

```
pip install numpy rasterio
cd pipeline
python claims.py      # reads every scene, writes data/scenes.csv and data/claims.json
python build_web.py   # writes the site's data into docs/data
cd ../docs && python3 -m http.server 8000
node ../tests/test_rules.js   # the verdict rule and the README numbers
```

`claims.py` prints every claim with its numbers. A first run reads about 1,000 scenes and takes 15 to 20 minutes; reruns use the cache.

## Tools and AI used

Python (numpy, rasterio), plain HTML, CSS and JavaScript, Microsoft Planetary Computer, Landsat Collection 2. Claude (Anthropic) helped with research, code and writing. Arabic text was written with AI help and has not yet been checked by a native speaker.

## Credits

Team Bueno: Evan Johan Tobias, Sumedh Nitin Jamsandekar, Paul Tiju and Tarunika.
Landsat data courtesy of the U.S. Geological Survey. QR code generator by Kazuhiko Arase (MIT). Fonts: Source Serif 4, Atkinson Hyperlegible and Noto Naskh Arabic (SIL Open Font License).

MIT licence.
