# Cool Spots: rules and claims, fixed before the runs they describe

Written 16 Dec 2026, 18:00 UAE, before any of the checks marked "blind" were run. The commit that adds this file is the point the claims were fixed. Nothing below is changed after a result is seen; a changed rule gets a new file and a new date.

## Data
- Landsat Collection 2 Level-2 surface temperature (USGS), read from the Microsoft Planetary Computer STAC API, collection `landsat-c2-l2`.
- Scene filter: land cloud cover under 15%. Per-pixel mask from the scene's own QA band: fill, cloud, cloud shadow and dilated cloud removed; only pixels flagged water are used.
- Surface temperature in °C = DN x 0.00341802 + 149.0 - 273.15.
- Study area: 52.05-52.45 E, 23.85-24.10 N (the Barakah coast, Al Dhafra).

## The index
- Warm-water box: 52.25-52.33 E, 23.975-24.04 N (about 58 km2 of water east of the outflow).
- Offshore reference box: 52.05-52.13 E, 24.02-24.10 N.
- Per scene: excess = 90th percentile of the warm-water box minus the median of the reference box. A scene counts if at least half of each box is valid water.
- Units on the grid by date (announcement dates):
  - U1 19 Aug 2020 (https://www.cnbc.com/2020/08/19/the-uaes-newly-launched-nuclear-power-plant-connects-to-national-grid.html)
  - U2 14 Sep 2021 (https://www.reuters.com/business/energy/uae-connects-second-barakah-nuclear-power-unit-national-grid-2021-09-14/)
  - U3 8 Oct 2022 (https://www.mediaoffice.abudhabi/en/energy/unit-3-of-barakah-plant-successfully-connected-to-the-uae-transmission-grid-adding-more-clean-electricity-at-a-time-of-global-energy-shortages/)
  - U4 23 Mar 2024 (https://www.mediaoffice.abudhabi/en/energy/unit-4-of-abu-dhabi-s-barakah-nuclear-energy-plant-connects-to-uae-power-grid/)
  - The 16 Dec exploratory run used month starts for U1-U3; every claim below uses these exact dates.
- The 35 °C line: Gulf corals bleach when water stays at or above about 35 °C for about three weeks (Riegl and Purkis 2012, quoted in Hadj-Hammou et al. 2025, Diversity 17:610).

## Cell verdicts (the map)
- 100 m cells over the study area, water only.
- For each cell: the share of clear summer scenes (June to September) in which its surface temperature is at or above 35.0 °C, per era: 2013-2019 (before), 2020-2023 (units coming online), 2024 onward (all four units).
- Verdict, from the 2024-onward share: **cool** under 15%, **borderline** 15% to under 40%, **warm** 40% or more. Cells with fewer than 5 clear summer scenes in that era get no verdict.

## Claims
| | Claim | We are wrong if | Kind |
|---|---|---|---|
| C1 | The median excess rises with each unit on the grid (0 < 1 < 2 < 3 < 4), and the 4-unit median is at least 2.0 °C above the 0-unit median. | The medians are not in that order, or the gap is under 2.0 °C. | Replication of the 16 Dec run (the box was drawn after seeing one 2025 image, so this one is not blind). |
| C2 | **Different satellite, different days.** Landsat 7 scenes over the same boxes, 2013 onward, same index: the median excess with 2 or more units on the grid is at least 1.0 °C above the median with 0 units. | The gap is under 1.0 °C. Inconclusive if either group has fewer than 8 usable scenes. | Blind: no Landsat 7 scene had been read when this was written. |
| C2b | **Same satellites, other orbit.** Landsat 8/9 scenes from path 161 (different days from the path 162 scenes used so far): the median excess with 4 units is at least 1.0 °C above the median with 0 units. | The gap is under 1.0 °C. Inconclusive if either group has fewer than 4 usable scenes. | Blind: no path 161 scene had been read. |
| C3 | **Every new scene.** Of the path 162 Landsat 8/9 scenes acquired after this commit, at least 80% show an excess above 1.0 °C. | Under 80%, once 5 or more new scenes exist. Until then the count is reported as it stands. | Forward test. |
| C4 | **The reference water is stable.** The offshore box's summer share above 35 °C has a median under 5% in both the 2013-2019 and the 2024-onward eras. | The median is 5% or more in either era. | Control. |
