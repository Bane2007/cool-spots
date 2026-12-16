"""Summer (Jun-Sep) scenes: share of the plume box hotter than 35 C (Gulf coral bleaching line, Riegl & Purkis 2012),
compared with the reference box, before (2013-2019) and after all four units (2024-03 on)."""
import json, numpy as np, pandas as pd
from concurrent.futures import ThreadPoolExecutor
from read import st_box
from series import BOX, SHAPE, PLUME, REF
d = pd.read_csv("series_units.csv", parse_dates=["date"])
d = d[d.date.dt.month.isin([6, 7, 8, 9]) & ((d.date < "2020-01-01") | (d.date >= "2024-03-23"))]
items = {i["id"]: i for i in json.load(open("items.json"))}
def one(row):
    st, water = st_box(items[row.id], BOX, SHAPE); st[~water] = np.nan
    p, r = st[PLUME], st[REF]
    return dict(id=row.id, date=row.date, era="after" if row.date.year >= 2024 else "before",
                plume_gt35=np.nanmean(p > 35) if np.isfinite(p).any() else np.nan, ref_gt35=np.nanmean(r > 35),
                plume_gt35_km2=np.nansum(p > 35) * 1.12e-2, plume_max=np.nanmax(p), ref_med=np.nanmedian(r))
with ThreadPoolExecutor(10) as ex:
    out = pd.DataFrame(list(ex.map(one, d.itertuples())))
print(out.groupby("era")[["plume_gt35", "ref_gt35", "plume_gt35_km2", "plume_max", "ref_med"]].median().round(2))
print(out.groupby("era").size())
out.to_csv("summer.csv", index=False)
