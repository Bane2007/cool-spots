"""Build the static site's data from cached Landsat scenes: water mask, era shares above 35 C, summer medians,
the 2025 summer replay and the scene series. Run claims.py first (it fills the cache and writes data/claims.json)."""
import csv
import json
import os
import shutil

import numpy as np

from common import BOX, LINE_C, ROOT, SHAPE, UNIT_DATES, search, surface_temp

OUT = os.path.join(ROOT, "docs", "data")
ERAS = [("2013-2019", "2013-01-01", "2020-01-01"), ("2020-2023", "2020-01-01", "2024-03-23"), ("2024-2026", "2024-03-23", "2027-01-01")]
SUMMER = ("06", "07", "08", "09")
MIN_SCENES = 5
NODATA = 255


def encode_temp(st):
    """Temperature to uint8: (T - 25 C) x 10, clipped to 0-254, NODATA where missing."""
    q = np.clip(np.round((st - 25.0) * 10.0), 0, 254)
    q[~np.isfinite(st)] = NODATA
    return q.astype(np.uint8)


def main():
    os.makedirs(OUT, exist_ok=True)
    items = [i for i in search(["landsat-8", "landsat-9"]) if i["pathrow"] == "162043"]
    summer = [i for i in items if i["date"][5:7] in SUMMER]
    stacks = {i["id"]: surface_temp(i) for i in summer}

    seen = np.zeros(SHAPE, bool)
    for st in stacks.values():
        seen |= np.isfinite(st)
    seen.astype(np.uint8).tofile(os.path.join(OUT, "water.bin"))

    shares, verdict_counts = [], {}
    for name, start, end in ERAS:
        arr = np.stack([stacks[i["id"]] for i in summer if start <= i["date"] < end])
        valid = np.isfinite(arr).sum(0)
        hot = np.nansum(arr >= LINE_C, 0)
        share = np.where(valid >= MIN_SCENES, np.round(100 * hot / np.maximum(valid, 1)), NODATA).astype(np.uint8)
        share[~seen] = NODATA
        shares.append(share)
        ok = share != NODATA
        verdict_counts[name] = {"scenes": int(arr.shape[0]), "cells": int(ok.sum()),
                                "cool": int((ok & (share < 15)).sum()), "borderline": int((ok & (share >= 15) & (share < 40)).sum()),
                                "warm": int((ok & (share >= 40)).sum())}
    np.stack(shares).tofile(os.path.join(OUT, "eras.bin"))

    years = sorted({i["date"][:4] for i in summer})
    medians, summers_meta = [], []
    for y in years:
        arr = np.stack([stacks[i["id"]] for i in summer if i["date"].startswith(y)])
        with np.errstate(all="ignore"):
            med = np.nanmedian(arr, 0)
        medians.append(encode_temp(med))
        summers_meta.append({"year": int(y), "scenes": int(arr.shape[0]), "units": sum(f"{y}-09-30" >= d for d in UNIT_DATES)})
    np.stack(medians).tofile(os.path.join(OUT, "summers.bin"))

    replay = [i for i in summer if i["date"].startswith("2025")]
    np.stack([encode_temp(stacks[i["id"]]) for i in replay]).tofile(os.path.join(OUT, "replay2025.bin"))

    series = []
    with open(os.path.join(ROOT, "data", "scenes.csv")) as f:
        for r in csv.DictReader(f):
            series.append({"date": r["date"], "sat": "L7" if r["platform"] == "landsat-7" else "L8/9",
                           "path": r["pathrow"][:3], "units": int(r["units"]), "excess": round(float(r["excess"]), 2),
                           "km2": round(float(r["area_gt35_km2"]), 2)})
    json.dump(series, open(os.path.join(OUT, "series.json"), "w"), separators=(",", ":"))
    shutil.copy(os.path.join(ROOT, "data", "claims.json"), os.path.join(OUT, "claims.json"))

    meta = {"bbox": BOX, "rows": SHAPE[0], "cols": SHAPE[1], "line_c": LINE_C, "min_scenes": MIN_SCENES,
            "eras": [e[0] for e in ERAS], "verdicts": verdict_counts, "summers": summers_meta,
            "replay2025": [i["date"] for i in replay], "unit_dates": UNIT_DATES,
            "temp_encoding": "uint8 = (T - 25) x 10, 255 = no data", "share_encoding": "uint8 percent, 255 = no data",
            "plant": {"lon": 52.2566, "lat": 23.9655},
            "source": "Landsat Collection 2 Level-2 surface temperature, courtesy of the U.S. Geological Survey, via Microsoft Planetary Computer"}
    json.dump(meta, open(os.path.join(OUT, "meta.json"), "w"), indent=1)
    print(json.dumps(verdict_counts, indent=1))
    print("replay scenes", len(replay), "years", years[0], years[-1])


if __name__ == "__main__":
    main()
