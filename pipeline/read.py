"""Read Landsat surface temperature (deg C) over a lon/lat box for one scene, cloud-masked."""
import json, urllib.request, numpy as np, rasterio
from rasterio.warp import transform_bounds
from rasterio.windows import from_bounds
_tok = None
def token():
    global _tok
    if _tok is None:
        _tok = json.load(urllib.request.urlopen("https://planetarycomputer.microsoft.com/api/sas/v1/token/landsat-c2-l2", timeout=60))["token"]
    return _tok
def read_box(href, box, out_shape=None):
    with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", GDAL_HTTP_MAX_RETRY="3"):
        with rasterio.open("/vsicurl/" + href + "?" + token()) as src:
            b = transform_bounds("EPSG:4326", src.crs, *box)
            w = from_bounds(*b, transform=src.transform)
            a = src.read(1, window=w, boundless=True, fill_value=0, out_shape=out_shape)
    return a
def st_box(item, box, shape=(300, 450)):
    dn = read_box(item["lwir"], box, shape).astype(float)
    qa = read_box(item["qa"], box, shape)
    st = dn * 0.00341802 + 149.0 - 273.15
    bad = (dn == 0) | ((qa >> 3) & 1).astype(bool) | ((qa >> 4) & 1).astype(bool) | ((qa >> 1) & 1).astype(bool)
    water = ((qa >> 7) & 1).astype(bool)
    st[bad] = np.nan
    return st, water
