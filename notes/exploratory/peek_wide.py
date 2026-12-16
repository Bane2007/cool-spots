import json, sys, numpy as np, matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
from read import st_box
items = json.load(open("items.json"))
box = tuple(map(float, sys.argv[2].split(",")))
it = [i for i in items if sys.argv[1] in i["id"]][0]
w = int((box[2]-box[0])*1000); h = int((box[3]-box[1])*1000)
st, water = st_box(it, box, (h, w)); st[~water] = np.nan
fig = plt.figure(figsize=(16, 16*h/w+1))
plt.imshow(st, extent=[box[0], box[2], box[1], box[3]], cmap="inferno", vmin=np.nanpercentile(st, 2), vmax=np.nanpercentile(st, 99.7))
plt.colorbar(shrink=0.6); plt.title(it["id"]); plt.grid(alpha=0.3)
plt.savefig(sys.argv[3], dpi=60, bbox_inches="tight"); print("ok", np.nanpercentile(st,[5,50,95,99.9]))
