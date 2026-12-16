# Cool Spots: shared plan and data contract (16 Dec 2026)

## What it is
Track 1 (Environment) entry for Tatweer Hackathon Edition 2, team Bueno (Evan Johan Tobias, Sumedh Nitin Jamsandekar, Paul Tiju, Tarunika). Final submission 19 Dec 23:59 UAE.

Abu Dhabi is growing 500,000 coral colonies around the Barakah coast (EAD and ENEC partnership, announced 6 Nov 2025, https://www.mediaoffice.abudhabi/en/environment/environment-agency-abu-dhabi-ead-and-emirates-nuclear-energy-company-enec-partner-to-cultivate-500000-coral-reefs-around-barakah-nuclear-energy-plant/), part of EAD's 4 million coral target for 2030. Gulf corals bleach when water stays at or above about 35 C for weeks (Riegl & Purkis 2012, via Hadj-Hammou et al. 2025, MDPI Diversity 17:610, https://www.mdpi.com/1424-2818/17/9/610). Cool Spots reads 13 years of free Landsat 8/9 surface temperature along the Barakah coast and shows the planting team, cell by cell, where the water stays under the line in summer and where it doesn't, so new corals go where they can live.

Validation done on 16 Dec (scripts in pipeline/, data in data/): 283 clear Landsat scenes, 2013-2026. The warm-water footprint east of the plant's outfall steps up as each unit joined the grid (median P90 excess over offshore water: 0.50 C with 0 units, 0.72 / 1.86 / 2.69 / 3.07 C with 1 / 2 / 3 / 4 units); the offshore reference did not change. Summer share of the box above 35 C: median 4% (about 2.3 km2) in 2013-2019, 34% (about 19.8 km2) after March 2024. Unit grid dates: U1 Aug 2020, U2 Sep 2021, U3 Oct 2022, U4 23 Mar 2024 (verify against ENEC releases).

## Voice and framing (Evan's direction, binding)
- Confident. We present what we built and what it shows. No apologising, no leading with weaknesses.
- Supportive of the programme: "help the 500,000 corals thrive". Never "the plant harms the sea", never compliance, blame or regulation language. The warm water is a fact of the site to plan around, like depth or currents. Prefer neutral words: "warm-water zone", "cooling-water outflow", "thermal footprint".
- Prior art is credited as a technique we learned in our research: "We built on the Landsat thermal-mapping approach published by Khalifa University researchers (Gafoor, Al Shehhi et al., SPIE 13264, 2024)". What we add: the coral-siting use, the reactor-by-reactor validation, the per-cell summer verdict and the planting tool.
- A short "Next steps" section near the end may mention depth loggers to pair surface readings with reef depth, framed as the roadmap, not a weakness.
- Real vs modelled labelled; every number traces to a script and a source. No invented testers, quotes or partners.
- Plain direct English, no em-dashes, no hype words, no emoji headings.
- Never put rubric point values in headings.

## Data contract (pipeline writes, web reads). All under web/data/
- `grid.json`: {"cell_m": 100, "bbox": [w,s,e,n], "cells": [{"id": "r12c40", "lat": .., "lon": .., "depth_hint": null, "summer_share_gt35": {"2013-2019": 0.04, "2020-2023": .., "2024-2026": ..}, "summer_p90_c": {...same eras...}, "verdict": "cool"|"borderline"|"warm"}]}. Water cells only. Verdict rule fixed in pipeline/RULES.md before building it.
- `series.csv`: per scene: date, units_on_grid, plume_p90_excess_c, offshore_median_c, area_gt35_km2.
- `summers/<YYYY>.png` + `summers/index.json` ({year, date, bounds:[w,s,e,n], min_c, max_c}): one representative clear summer scene per year 2013-2026, rendered on ONE fixed colour scale for all years (so the time-lapse is honest), transparent over land.
- `replay/<cell_id>.json` (or one `replay.json` keyed by cell): that cell's surface temperature on every clear summer scene of 2025, for the "plant your coral" replay.
- `meta.json`: sources, licence lines ("Landsat data courtesy of the U.S. Geological Survey", via Microsoft Planetary Computer), unit grid dates with links, build date.
Until the pipeline delivers, the web builder may use a clearly marked stub generated from data/summer.csv and data/series.csv, then swap.

## Repo
Local git repo /Users/evantobias/projects/echo.ei/research/tatweer-2026-12/cool-spots (branch main). Commit in small steps. Never push, never create a GitHub repo, never tag (Evan approves publishing). Static site lives in web/ (GitHub Pages later). Python pipeline in pipeline/ (use the gpy Python; install only into it if a package is missing, never system pip). Data source: Microsoft Planetary Computer STAC, collection landsat-c2-l2, path 162 row 043, anonymous access with planetary-computer signing.
