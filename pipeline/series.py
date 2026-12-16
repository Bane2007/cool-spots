"""Plume index per Landsat scene: water surface temp in a box just east of the Barakah breakwaters
minus the median water surface temp in an offshore reference box 12-20 km west. Row 043 scenes only."""
import json, csv, numpy as np
from concurrent.futures import ThreadPoolExecutor
from read import st_box
BOX = (52.05, 23.85, 52.45, 24.10)
SHAPE = (250, 400)
lon = np.linspace(BOX[0], BOX[2], SHAPE[1]); lat = np.linspace(BOX[3], BOX[1], SHAPE[0])
LON, LAT = np.meshgrid(lon, lat)
PLUME = (LON >= 52.25) & (LON <= 52.33) & (LAT >= 23.975) & (LAT <= 24.04)
REF = (LON >= 52.05) & (LON <= 52.13) & (LAT >= 24.02) & (LAT <= 24.10)
items = [i for i in json.load(open("items.json")) if "_162043_" in i["id"]]
def one(it):
    try:
        st, water = st_box(it, BOX, SHAPE)
        st[~water] = np.nan
        p, r = st[PLUME], st[REF]
        fp, fr = np.isfinite(p).mean(), np.isfinite(r).mean()
        if fp < 0.5 or fr < 0.5: return None
        rm = np.nanmedian(r)
        return dict(id=it["id"], date=it["dt"][:10], ref=round(rm, 2), plume_p90=round(np.nanpercentile(p, 90) - rm, 2),
                    plume_mean=round(np.nanmean(p) - rm, 2), area_gt2=int(np.nansum(p - rm > 2.0)), area_gt3=int(np.nansum(p - rm > 3.0)),
                    plume_max=round(np.nanmax(p), 2))
    except Exception as e:
        return dict(id=it["id"], date=it["dt"][:10], err=str(e)[:80])
if __name__ == "__main__":
    with ThreadPoolExecutor(10) as ex:
        rows = [r for r in ex.map(one, items) if r]
    rows.sort(key=lambda r: r["date"])
    keys = ["id", "date", "ref", "plume_p90", "plume_mean", "area_gt2", "area_gt3", "plume_max", "err"]
    with open("series.csv", "w", newline="") as f:
        w = csv.DictWriter(f, keys); w.writeheader(); [w.writerow(r) for r in rows]
    print(len(items), "scenes,", sum("err" not in r for r in rows), "usable,", sum("err" in r for r in rows), "errors")
