# Cool Spots: evidence

Every number here is rebuilt by `pipeline/claims.py` and `pipeline/build_web.py` from public Landsat data. The claims were fixed in [pipeline/RULES.md](pipeline/RULES.md) at commit `2fe6991` (16 Dec 2026, 17:48 UAE), before the blind checks (C2, C2b) and the forward check (C3) were run.

## Results at a glance

| | Result |
|---|---|
| Scenes searched | 1,087 Landsat 7, 8 and 9 scenes with under 15% cloud, 2013-2026 |
| Usable passes | 283 Landsat 8/9 on the main orbit (path 162, row 43), 155 Landsat 7, 0 on path 161 |
| C1 rise with each unit | +2.56 °C from no units to four. Steps at units 2, 3 and 4; none at unit 1. Marked failed by our own rule |
| C2 blind, Landsat 7 | **Passed**, +1.95 °C |
| C2b blind, path 161 | Inconclusive, no clear passes |
| C3 new passes | Waiting (the next pass is due within days) |
| C4 open-water control | **Passed** |

## The index

For each pass: the 90th percentile of sea surface temperature in a 58 km² box of water east of the cooling-water outflow (52.25-52.33 E, 23.975-24.04 N), minus the median of open water 15 km west (52.05-52.13 E, 24.02-24.10 N). Using the difference removes the season and the weather: both boxes see the same sun and the same day.

| Units on the grid | Clear passes | Median excess |
|---|---|---|
| 0 (to 18 Aug 2020) | 106 | +0.52 °C |
| 1 (from 19 Aug 2020) | 20 | +0.50 °C |
| 2 (from 14 Sep 2021) | 25 | +1.87 °C |
| 3 (from 8 Oct 2022) | 38 | +2.73 °C |
| 4 (from 23 Mar 2024) | 94 | +3.08 °C |

Unit dates are the grid-connection announcements ([Unit 1, CNBC](https://www.cnbc.com/2020/08/19/the-uaes-newly-launched-nuclear-power-plant-connects-to-national-grid.html); [Unit 2, Reuters](https://www.reuters.com/business/energy/uae-connects-second-barakah-nuclear-power-unit-national-grid-2021-09-14/); [Unit 3, Abu Dhabi Media Office](https://www.mediaoffice.abudhabi/en/energy/unit-3-of-barakah-plant-successfully-connected-to-the-uae-transmission-grid-adding-more-clean-electricity-at-a-time-of-global-energy-shortages/); [Unit 4, Abu Dhabi Media Office](https://www.mediaoffice.abudhabi/en/energy/unit-4-of-abu-dhabi-s-barakah-nuclear-energy-plant-connects-to-uae-power-grid/)). Our reading, not tested: a newly connected unit spends its first months in power-ascension testing below full output, which may be why the one-unit period shows no step.

Chart: the evidence page draws every pass and the median for each period: https://echorover.github.io/cool-spots/evidence.html

## Claims

| Claim | We are wrong if | Result |
|---|---|---|
| C1. The median excess rises with each unit (0 < 1 < 2 < 3 < 4) and four units are at least 2.0 °C above none | Out of order, or the gap under 2.0 °C | Gap +2.56 °C passes; the order fails at unit 1 (0.50 vs 0.52 °C). **Failed** as written |
| C2. Landsat 7, a different satellite on different days: 2+ units at least 1.0 °C above none (at least 8 passes each) | Gap under 1.0 °C | **Passed**: +2.44 °C over 24 passes vs +0.49 °C over 110, gap +1.95 °C |
| C2b. Landsat 8/9 on path 161: four units at least 1.0 °C above none (at least 4 passes each) | Gap under 1.0 °C | **Inconclusive**: 0 usable passes |
| C3. At least 80% of path 162 passes after 16 Dec show an excess above 1.0 °C | Under 80% once 5 exist | **Waiting**: 0 new passes so far |
| C4. The open-water box's summer share at 35 °C stays under 5% (median) before 2020 and since 2024 | 5% or more in either | **Passed**: 0% (45 passes) and 0% (40 passes) |

## The map

- 100 m cells, 48,445 cells of sea with enough clear summer passes (about 484 km²).
- Verdict per cell from summer passes (June to September) since 23 March 2024: good spot under 15% of passes at or above 35 °C, risky 15 to 40%, too warm 40% or more. Rule fixed in RULES.md.
- Since 2024: 5,654 good cells (about 57 km²), 37,772 risky, 5,019 too warm. In 2013-2019 the same rule gave 19,743 good cells, 26,513 risky and 2,019 too warm.
- Summer 2025 replay: 13 clear passes, June to September.

## People who tried it

**Informal test, 19 Dec 2026.** Five friends of a teammate, none of them on the team, tried the site on the evening of 19 Dec. Two of us were there, and this is what they reported. It was not timed, and they are not marine experts.

- **What confused them:** some did not know how to start or where to get the information. After watching the demo video they understood it.
- **What we changed the same evening:** a "How to use it" line and a link to the demo now sit at the top of the page, above the map.

**Planned test with people who know the sea:** not run by 19 Dec. The plan: 2-3 people who know the sea here (marine science students, divers or fishermen), each asked to "pick three spots to plant a coral nursery" on a phone, timed, with what they understood and what confused them. Results go in `records/` and in this table.

| Role | Task | Time | Picked good spots? | What they said | What we changed |
|---|---|---|---|---|---|
| Not run by 19 Dec. | | | | | |

## Outreach

| Who | Asked | Sent | Reply |
|---|---|---|---|
| Khalifa University authors of the Barakah thermal study | Surface vs reef-depth temperature; the 35 °C line; the planting sites | Not sent yet. Planned for 17 Dec | |
| NYU Abu Dhabi coral lab | Which spots the nurseries are considering; heat tolerance of the colonies | Not sent yet. Planned for 17 Dec | |
| EAD (through TAMM) | Whether the programme would use a per-cell summer map | Not sent yet. Planned for 17 Dec | |

## Data and licences

- Landsat Collection 2 Level-2 surface temperature, courtesy of the U.S. Geological Survey, read through the [Microsoft Planetary Computer](https://planetarycomputer.microsoft.com/dataset/landsat-c2-l2). Public domain.
- Masks: each scene's QA band (fill, cloud, cloud shadow, dilated cloud removed; water only).
- Bleaching line: Riegl and Purkis 2012, as quoted in [Hadj-Hammou et al. 2025, Diversity 17:610](https://www.mdpi.com/1424-2818/17/9/610).
- Exploratory scripts from the first look (before the rules were fixed) are kept in `notes/exploratory/`.
