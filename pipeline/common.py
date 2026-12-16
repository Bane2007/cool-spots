"""Shared Landsat access for Cool Spots: STAC search, cached surface-temperature reads, boxes and unit dates."""
import json
import os
import urllib.request

import numpy as np
import rasterio
from rasterio.warp import transform_bounds
from rasterio.windows import from_bounds

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.environ.get("COOLSPOTS_CACHE", os.path.join(ROOT, ".cache"))
STAC = "https://planetarycomputer.microsoft.com/api/stac/v1/search"
TOKEN_URL = "https://planetarycomputer.microsoft.com/api/sas/v1/token/landsat-c2-l2"

BOX = (52.05, 23.85, 52.45, 24.10)
SHAPE = (277, 407)
LON = np.linspace(BOX[0], BOX[2], SHAPE[1])
LAT = np.linspace(BOX[3], BOX[1], SHAPE[0])
GLON, GLAT = np.meshgrid(LON, LAT)
WARM = (GLON >= 52.25) & (GLON <= 52.33) & (GLAT >= 23.975) & (GLAT <= 24.04)
REF = (GLON >= 52.05) & (GLON <= 52.13) & (GLAT >= 24.02) & (GLAT <= 24.10)
CELL_KM2 = (0.40 * 101.7 / SHAPE[1]) * (0.25 * 110.8 / SHAPE[0])

UNIT_DATES = ["2020-08-19", "2021-09-14", "2022-10-08", "2024-03-23"]
LINE_C = 35.0

_token = None


def units_on(date):
    """Number of Barakah units on the grid on an ISO date."""
    return sum(date >= d for d in UNIT_DATES)


def token():
    global _token
    if _token is None:
        _token = json.load(urllib.request.urlopen(TOKEN_URL, timeout=60))["token"]
    return _token


def search(platforms, start="2013-01-01", end="2026-12-31", max_cloud=15):
    """All Landsat C2 L2 items over BOX for the given platforms, as small dicts."""
    body = {"collections": ["landsat-c2-l2"], "bbox": list(BOX), "datetime": f"{start}/{end}", "limit": 500,
            "query": {"eo:cloud_cover": {"lt": max_cloud}, "platform": {"in": platforms}}}
    out, url, payload = [], STAC, body
    while True:
        req = urllib.request.Request(url, data=json.dumps(payload).encode(), headers={"Content-Type": "application/json"})
        page = json.load(urllib.request.urlopen(req, timeout=120))
        for f in page["features"]:
            a = f["assets"]
            lw = a.get("lwir11") or a.get("lwir")
            if not lw or "qa_pixel" not in a:
                continue
            out.append({"id": f["id"], "dt": f["properties"]["datetime"], "date": f["properties"]["datetime"][:10],
                        "platform": f["properties"]["platform"], "cc": f["properties"]["eo:cloud_cover"],
                        "pathrow": f["id"].split("_")[2], "lwir": lw["href"], "qa": a["qa_pixel"]["href"]})
        nxt = [link for link in page.get("links", []) if link.get("rel") == "next"]
        if not nxt:
            break
        url, payload = nxt[0]["href"], nxt[0].get("body", payload)
    return sorted(out, key=lambda i: i["dt"])


def _read(href):
    with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", GDAL_HTTP_MAX_RETRY="4", GDAL_HTTP_RETRY_DELAY="2"):
        with rasterio.open("/vsicurl/" + href + "?" + token()) as src:
            b = transform_bounds("EPSG:4326", src.crs, *BOX)
            w = from_bounds(*b, transform=src.transform)
            return src.read(1, window=w, boundless=True, fill_value=0, out_shape=SHAPE)


def surface_temp(item):
    """Masked water surface temperature (deg C, NaN elsewhere) on the study grid, cached per scene."""
    os.makedirs(CACHE, exist_ok=True)
    path = os.path.join(CACHE, item["id"] + ".npy")
    if os.path.exists(path):
        return np.load(path).astype(float)
    dn = _read(item["lwir"]).astype(float)
    qa = _read(item["qa"])
    st = dn * 0.00341802 + 149.0 - 273.15
    bad = (dn == 0) | ((qa >> 3) & 1).astype(bool) | ((qa >> 4) & 1).astype(bool) | ((qa >> 1) & 1).astype(bool)
    water = ((qa >> 7) & 1).astype(bool)
    st[bad | ~water] = np.nan
    np.save(path, st.astype(np.float16))
    return st


def excess(st):
    """Warm-box P90 minus reference-box median, or None when either box is under half valid."""
    w, r = st[WARM], st[REF]
    valid = min(np.isfinite(w).mean(), np.isfinite(r).mean())
    if valid < 0.5:
        return None
    ref = float(np.nanmedian(r))
    return {"valid": float(valid), "excess": float(np.nanpercentile(w, 90)) - ref, "ref_median": ref,
            "area_gt35_km2": float(np.nansum(w >= LINE_C)) * CELL_KM2,
            "ref_share_gt35": float(np.nanmean(r[np.isfinite(r)] >= LINE_C))}
