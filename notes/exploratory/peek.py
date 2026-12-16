import json, sys, numpy as np, matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
from read import st_box
items = json.load(open("items.json"))
box = (52.05, 23.85, 52.45, 24.10)
want = sys.argv[1:]
fig, axs = plt.subplots(1, len(want), figsize=(7*len(want), 5))
for ax, w in zip(np.atleast_1d(axs), want):
    it = [i for i in items if w in i["id"]][0]
    st, water = st_box(it, box)
    st[~water] = np.nan
    im = ax.imshow(st, extent=[box[0], box[2], box[1], box[3]], cmap="inferno", vmin=np.nanpercentile(st, 2), vmax=np.nanpercentile(st, 99.5))
    ax.set_title(it["id"]); plt.colorbar(im, ax=ax); ax.plot(52.2567, 23.9592, "c+", ms=12)
plt.savefig("peek.png", dpi=80, bbox_inches="tight"); print("ok")
