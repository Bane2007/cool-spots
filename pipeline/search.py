"""List Landsat C2 L2 scenes over Barakah from the Planetary Computer STAC API."""
import json, urllib.request
URL = "https://planetarycomputer.microsoft.com/api/stac/v1/search"
body = {"collections": ["landsat-c2-l2"], "bbox": [52.05, 23.85, 52.45, 24.10],
        "datetime": "2013-04-01/2026-12-15", "limit": 500,
        "query": {"eo:cloud_cover": {"lt": 15}, "platform": {"in": ["landsat-8", "landsat-9"]}}}
items, url, payload = [], URL, body
while True:
    req = urllib.request.Request(url, data=json.dumps(payload).encode(), headers={"Content-Type": "application/json"})
    d = json.load(urllib.request.urlopen(req, timeout=120))
    items += d["features"]
    nxt = [l for l in d.get("links", []) if l.get("rel") == "next"]
    if not nxt: break
    url, payload = nxt[0]["href"], nxt[0].get("body", payload)
out = [{"id": f["id"], "dt": f["properties"]["datetime"], "cc": f["properties"]["eo:cloud_cover"],
        "lwir": f["assets"]["lwir11"]["href"], "qa": f["assets"]["qa_pixel"]["href"]} for f in items]
json.dump(out, open("items.json", "w"))
print(len(out)); print(out[0]["id"], out[-1]["id"])
