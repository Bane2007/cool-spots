TEXT.en.hall_h = "Plant a coral on the Barakah coast";
TEXT.en.hall_p = "Scan the code, tap the sea, and see if your coral would have made it through the summer.";
TEXT.en.tally_cool = "Made it";
TEXT.en.tally_border = "Risky";
TEXT.en.tally_warm = "Bleached";
TEXT.ar.hall_h = "ازرع مرجانة على ساحل براكة";
TEXT.ar.hall_p = "امسح الرمز، والمس البحر، واعرف إن كانت مرجانتك ستنجو من الصيف.";
TEXT.ar.tally_cool = "نجت";
TEXT.ar.tally_border = "مخاطرة";
TEXT.ar.tally_warm = "ابيضّت";

async function hallMain() {
  applyLanguage();
  const data = await loadData();
  const map = createMap(document.getElementById("map"), data);
  map.showVerdict();
  const code = new URLSearchParams(location.search).get("code") || await openHall();
  if (!new URLSearchParams(location.search).get("code")) history.replaceState(null, "", `?code=${code}`);
  const link = new URL(`index.html#hall=${code}`, location.href).href;
  const qr = qrcode(0, "M");
  qr.addData(link);
  qr.make();
  document.getElementById("qr").innerHTML = qr.createSvgTag({ cellSize: 6, margin: 0, scalable: true });
  const counts = { cool: 0, borderline: 0, warm: 0 };
  listenPlantings(code, (p) => {
    if (p.index < 0 || p.index >= data.size || !data.water[p.index]) return;
    const v = verdictOf(data.eras[data.eras.length - 1][p.index]);
    if (!v) return;
    counts[v]++;
    document.getElementById("n-" + v).textContent = counts[v];
    map.addPlanting(p.index, v);
  });
  document.querySelectorAll("[data-lang-toggle]").forEach((b) => b.addEventListener("click", toggleLanguage));
  document.addEventListener("languagechange", () => map.redraw());
}

hallMain();
