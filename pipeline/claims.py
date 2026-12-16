"""Run claims C1-C4 from RULES.md on every usable scene and write data/scenes.csv and data/claims.json."""
import csv
import json
import os
import statistics as stats
from concurrent.futures import ThreadPoolExecutor

from common import ROOT, excess, search, surface_temp, units_on

FIXED_AT = "2026-12-16"
DATA = os.path.join(ROOT, "data")


def measure(item):
    try:
        e = excess(surface_temp(item))
    except Exception as err:
        return {**item, "error": str(err)[:120]}
    return {**item, **e} if e else None


def one_per_day(rows):
    """Keep the scene with the most valid reference water when two rows of one orbit share a date."""
    best = {}
    for r in rows:
        key = (r["platform"], r["pathrow"][:3], r["date"])
        if key not in best or r["valid"] > best[key]["valid"]:
            best[key] = r
    return sorted(best.values(), key=lambda r: r["date"])


def med(rows):
    return stats.median(r["excess"] for r in rows) if rows else None


def gap_claim(rows, hi, lo, need, min_gap):
    a = [r for r in rows if hi(r["units"])]
    b = [r for r in rows if lo(r["units"])]
    out = {"n_high": len(a), "n_low": len(b), "median_high": med(a), "median_low": med(b)}
    if len(a) < need or len(b) < need:
        return {**out, "result": "inconclusive"}
    out["gap"] = out["median_high"] - out["median_low"]
    return {**out, "result": "pass" if out["gap"] >= min_gap else "fail"}


def main():
    items = search(["landsat-7", "landsat-8", "landsat-9"])
    with ThreadPoolExecutor(8) as ex:
        rows = [r for r in ex.map(measure, items) if r and "error" not in r]
    for r in rows:
        r["units"] = units_on(r["date"])
    p162 = [r for r in rows if r["platform"] != "landsat-7" and r["pathrow"] == "162043"]
    p161 = one_per_day([r for r in rows if r["platform"] != "landsat-7" and r["pathrow"].startswith("161")])
    l7 = one_per_day([r for r in rows if r["platform"] == "landsat-7"])

    by_units = {u: med([r for r in p162 if r["units"] == u]) for u in range(5)}
    order_ok = all(by_units[u] is not None and by_units[u + 1] is not None and by_units[u] < by_units[u + 1] for u in range(4))
    c1_gap = by_units[4] - by_units[0]
    c1 = {"medians_by_units": by_units, "n_by_units": {u: sum(r["units"] == u for r in p162) for u in range(5)},
          "gap_4_vs_0": c1_gap, "result": "pass" if order_ok and c1_gap >= 2.0 else "fail"}
    c2 = gap_claim(l7, lambda u: u >= 2, lambda u: u == 0, 8, 1.0)
    c2b = gap_claim(p161, lambda u: u == 4, lambda u: u == 0, 4, 1.0)
    new = [r for r in p162 if r["date"] > FIXED_AT]
    share = sum(r["excess"] > 1.0 for r in new) / len(new) if new else None
    c3 = {"n_new": len(new), "share_above_1c": share,
          "result": "waiting" if len(new) < 5 else ("pass" if share >= 0.8 else "fail")}
    summer = [r for r in p162 if r["date"][5:7] in ("06", "07", "08", "09")]
    before = [r["ref_share_gt35"] for r in summer if r["date"] < "2020-01-01"]
    after = [r["ref_share_gt35"] for r in summer if r["date"] >= "2024-03-23"]
    c4 = {"median_before": stats.median(before), "median_after": stats.median(after),
          "n_before": len(before), "n_after": len(after)}
    c4["result"] = "pass" if c4["median_before"] < 0.05 and c4["median_after"] < 0.05 else "fail"

    os.makedirs(DATA, exist_ok=True)
    keys = ["id", "date", "platform", "pathrow", "cc", "units", "excess", "ref_median", "area_gt35_km2", "ref_share_gt35"]
    with open(os.path.join(DATA, "scenes.csv"), "w", newline="") as f:
        w = csv.DictWriter(f, keys, extrasaction="ignore")
        w.writeheader()
        for r in sorted(p162 + p161 + l7, key=lambda r: r["date"]):
            w.writerow({k: (round(v, 3) if isinstance(v, float) else v) for k, v in r.items() if k in keys})
    claims = {"fixed_at": FIXED_AT, "searched": len(items), "usable": {"p162": len(p162), "p161": len(p161), "l7": len(l7)},
              "C1": c1, "C2": c2, "C2b": c2b, "C3": c3, "C4": c4}
    json.dump(claims, open(os.path.join(DATA, "claims.json"), "w"), indent=1, default=float)
    print(json.dumps(claims, indent=1, default=lambda x: round(x, 3)))


if __name__ == "__main__":
    main()
