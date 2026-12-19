# For the judges: Cool Spots

A map that shows where new corals can live on the Barakah coast, from thirteen summers of satellite sea temperature.

## See it working

- **Video, 33 seconds:** [docs/media/demo.mp4](https://echorover.github.io/cool-spots/media/demo.mp4). A Galaxy S24 FE plays the summers, plants one coral in water that is too warm and one in a good spot, and the hall screen counts both.
- **Try it, 1 minute:** open <https://echorover.github.io/cool-spots/>, let the summers play, press "Where to plant now", then tap the sea near the plant and again far offshore.
- **For the planting team:** press "Show the 5 coolest sites" for coordinates, or download every good cell as a CSV file.
- **Hall mode:** open <https://echorover.github.io/cool-spots/hall.html> on a laptop, scan the code with a phone and tap the sea.

## What is real and what is simulated

| Part | Status |
| --- | --- |
| Sea temperature, the yearly maps and the verdicts | Real. Landsat 8 and 9 surface temperature, 283 clear passes, 2013 to 2026 |
| The check on a second satellite | Real. 155 Landsat 7 passes |
| The "coral" you plant | A question asked of real data: how often did this spot reach 35 °C? No coral was planted, and no survival is predicted |
| English, Arabic, offline use and hall mode | Live. The Arabic was written with AI help and has not been checked by a native speaker |

## How the data flows

```mermaid
flowchart LR
    L[(Landsat 7, 8, 9<br>public archive)] --> K[Remove cloud and land<br>with each scene's quality band]
    K --> X[claims.py<br>warm-water excess per pass]
    K --> B[build_web.py<br>share of summer passes<br>at 35 °C, per 100 m cell]
    X --> J[claims.json]
    B --> D[Small data files]
    J --> W[Static site<br>phone, offline after first visit]
    D --> W
    W -->|planted spot| R[(Message relay)]
    R --> H[Hall screen count]
```

## How the code works

| File | What it does |
| --- | --- |
| [pipeline/RULES.md](pipeline/RULES.md) | The claims and pass marks, committed before the blind checks ran |
| [pipeline/claims.py](pipeline/claims.py) | Reads every scene and tests every claim |
| [pipeline/build_web.py](pipeline/build_web.py) | Turns the passes into the map's data files |
| [docs/js/map.js](docs/js/map.js), [docs/js/app.js](docs/js/app.js) | The map, the time-lapse and the planting tool |
| [docs/js/hall.js](docs/js/hall.js), [docs/js/relay.js](docs/js/relay.js) | The hall screen and its messages |

```
node tests/test_rules.js                    # the verdict rule and 8 README numbers against the data
cd docs && python3 -m http.server 8000      # run the site
```

Rebuilding everything from the satellite archive takes 15 to 20 minutes. The commands are in the [README](README.md#run-and-verify).

## What is new, and where to see it

- **A planting verdict for every 100 m of sea on this coast,** on a phone, in two languages, offline. Regional bleaching alerts work at 5 km.
- **From map to boat:** the five coolest sites with coordinates, and the full list as a file (`coolestSites` in [docs/js/data.js](docs/js/data.js), checked against the map data in `tests/test_rules.js`).
- **Unit by unit:** how the warm water changed as each Barakah unit joined the grid ([EVIDENCE.md](EVIDENCE.md)).
- **Claims fixed before testing.** Commit `2fe6991` holds the rules and `214aaf2` the results. One claim failed and we say so.

The thermal-mapping technique is not ours. We learned it from Khalifa University researchers ([README](README.md#what-already-exists)).

## What we have not proved

- Five people outside the team tried it on 19 Dec, informally. Some were lost at first, so we added a "How to use it" line the same evening ([EVIDENCE.md](EVIDENCE.md#people-who-tried-it)). No marine expert has tested it.
- We have no partner. We claim no link with EAD, ENEC or Khalifa University.
- The satellite reads the surface. Water at reef depth can be cooler.
