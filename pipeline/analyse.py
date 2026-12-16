"""Group the plume index by how many Barakah units were connected to the grid on the scene date.
Grid connection dates: U1 2020-08, U2 2021-09, U3 2022-10, U4 2024-03-23 (press, see report)."""
import pandas as pd, numpy as np
d = pd.read_csv("series.csv", parse_dates=["date"])
d = d[d["id"] != "LC08_L2SP_162043_20250717_02_T1"]
cuts = [("2020-08-01", 1), ("2021-09-01", 2), ("2022-10-01", 3), ("2024-03-23", 4)]
def units(t):
    n = 0
    for c, k in cuts:
        if t >= pd.Timestamp(c): n = k
    return n
d["units"] = d["date"].map(units)
g = d.groupby("units").agg(n=("id", "size"), mean_dT=("plume_mean", "median"), p90_dT=("plume_p90", "median"),
                            area_gt2_px=("area_gt2", "median"), share_p90_gt2=("plume_p90", lambda s: (s > 2).mean()))
print(g.round(2).to_string())
pre = d[d.units == 0]["plume_p90"]; print("\npre-2020 p90 dT: 95th pct", round(pre.quantile(0.95), 2), " max", pre.max())
thr = pre.quantile(0.95)
d["year"] = d.date.dt.year
y = d.groupby("year").agg(n=("id", "size"), p90_dT=("plume_p90", "median"), share_above_pre95=("plume_p90", lambda s: (s > thr).mean()))
print(y.round(2).to_string())
d.to_csv("series_units.csv", index=False)
