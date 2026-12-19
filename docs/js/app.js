const $ = (id) => document.getElementById(id);

function drawReplay(svg, data, index) {
  svg.replaceChildren();
  const dates = data.meta.replay2025;
  const temps = data.replay.map((layer) => tempOf(layer[index]));
  const W = 320, H = 120, L = 34, R = 8, T = 8, B = 22;
  const lo = 30, hi = 38;
  const y = (v) => T + ((hi - v) / (hi - lo)) * (H - T - B);
  const x = (i) => L + (dates.length < 2 ? 0 : (i / (dates.length - 1)) * (W - L - R));
  svg.append(svgEl("rect", { x: L, y: T, width: W - L - R, height: y(35) - T, fill: "#FFFFFF" }));
  svg.append(svgEl("rect", { x: L, y: y(35), width: W - L - R, height: H - B - y(35), fill: "#FCE3E1" }));
  svg.append(svgEl("line", { x1: L, x2: W - R, y1: y(35), y2: y(35), stroke: "#133A40", "stroke-width": 1.5 }));
  svg.append(svgEl("text", { x: L - 4, y: y(35) + 4, "text-anchor": "end", "font-size": 11, fill: "#133A40" }, "35°"));
  svg.append(svgEl("text", { x: L - 4, y: y(31) + 4, "text-anchor": "end", "font-size": 11, fill: "#46666B" }, "31°"));
  ["06", "07", "08", "09"].forEach((m) => {
    const i = dates.findIndex((d) => d.slice(5, 7) === m);
    if (i >= 0) svg.append(svgEl("text", { x: x(i), y: H - 6, "font-size": 11, fill: "#46666B", "text-anchor": "middle" },
      new Date(dates[i]).toLocaleDateString(LANG === "ar" ? "ar-AE" : "en-GB", { month: "short" })));
  });
  let above = 0, valid = 0;
  temps.forEach((v, i) => {
    if (v === null) return;
    valid++;
    if (v >= 35) above++;
    svg.append(svgEl("circle", { cx: x(i), cy: y(Math.max(lo, Math.min(hi, v))), r: 5, fill: v >= 35 ? "#FFFFFF" : "#EE4F63", stroke: "#133A40", "stroke-width": 1.5 }));
  });
  return { above, valid };
}

function showResult(data, index) {
  const box = $("result");
  box.hidden = false;
  box.className = "result";
  if (index < 0 || !data.water[index]) {
    $("verdict").textContent = t("v_land");
    ["why", "coords"].forEach((id) => { $(id).textContent = ""; });
    $("eras").replaceChildren();
    $("replay").replaceChildren();
    document.querySelector(".replay").hidden = true;
    return null;
  }
  const share = data.eras[data.eras.length - 1][index];
  const v = verdictOf(share);
  box.classList.add(v || "none");
  $("verdict").textContent = v ? t("v_" + v) : t("v_none");
  $("why").textContent = v ? t("why", fmt(share, 0)) : "";
  $("eras").replaceChildren(...data.eras.map((layer, i) => {
    const s = layer[index];
    const row = document.createElement("div");
    row.className = "era";
    const name = document.createElement("span");
    name.textContent = t("era_names")[i];
    const track = document.createElement("span");
    track.className = "track";
    const fill = document.createElement("span");
    fill.className = "fill";
    fill.style.width = s === NODATA ? "0" : `${s}%`;
    track.append(fill);
    const num = document.createElement("span");
    num.textContent = s === NODATA ? "–" : `${fmt(s, 0)}%`;
    row.append(name, track, num);
    return row;
  }));
  const { above, valid } = drawReplay($("replay"), data, index);
  document.querySelector(".replay").hidden = valid === 0;
  const [lon, lat] = lonLatOf(data, index);
  $("coords").textContent = `\u2066${lat.toFixed(4)}° N, ${lon.toFixed(4)}° E\u2069. ${valid ? t("replay_sum", fmt(above, 0), fmt(valid, 0)) : ""}`;
  return v;
}

function renderKey(mode) {
  const key = $("key");
  key.replaceChildren();
  if (mode === "heat") {
    const ramp = document.createElement("div");
    ramp.className = "ramp";
    ramp.style.background = rampCss();
    const ends = document.createElement("div");
    ends.className = "ends";
    const a = document.createElement("span");
    a.textContent = t("key_cool");
    const b = document.createElement("span");
    b.textContent = t("key_hot");
    ends.append(a, b);
    key.append(ramp, ends);
  } else {
    const sw = document.createElement("div");
    sw.className = "swatches";
    [["#EE4F63", "sw_cool"], ["#F7B9B2", "sw_border"], ["#FFFFFF", "sw_warm"], ["#BFD9DC", "sw_none"]].forEach(([c, k]) => {
      const s = document.createElement("span");
      s.className = "sw";
      const i = document.createElement("i");
      i.style.background = c;
      s.append(i, t(k));
      sw.append(s);
    });
    key.append(sw);
  }
}

function foundText(data) {
  const c1 = data.claims.C1.medians_by_units;
  const summer = data.series.filter((r) => r.sat === "L8/9" && r.path === "162" && ["06", "07", "08", "09"].includes(r.date.slice(5, 7)));
  const kb = median(summer.filter((r) => r.date < "2020-01-01").map((r) => r.km2));
  const ka = median(summer.filter((r) => r.date >= data.meta.unit_dates[3]).map((r) => r.km2));
  return t("found", fmt(c1["0"], 1), fmt(c1["4"], 1), fmt(kb, 0), fmt(ka, 0));
}

async function main() {
  applyLanguage();
  const data = await loadData();
  const map = createMap($("map"), data);
  const years = data.meta.summers;
  const slider = $("year");
  slider.max = years.length - 1;
  let mode = "heat";
  let year = 0;
  let timer = null;
  const hall = hallCodeFromUrl();
  let lastSent = 0;

  function ticks() {
    $("ticks").replaceChildren(...years.map((s, i) => {
      const li = document.createElement("li");
      li.dir = 'ltr'; li.textContent = `’${String(s.year).slice(2)}`;
      if (i > 0 && s.units > years[i - 1].units) li.classList.add("unit");
      if (i === year && mode === "heat") li.classList.add("on");
      return li;
    }));
  }

  function render() {
    if (mode === "heat") {
      map.showHeat(year);
      const s = years[year];
      $("sheet-note").textContent = t("note_year", s.year, s.scenes, s.units);
    } else {
      map.showVerdict();
      $("sheet-note").textContent = t("note_verdict");
    }
    slider.value = year;
    slider.disabled = mode !== "heat";
    ticks();
    renderKey(mode);
  }

  // The opening time-lapse must not take the map back from someone who has already used it.
  let intro = null;
  function stop() {
    clearTimeout(intro);
    clearInterval(timer);
    timer = null;
    $("play").setAttribute("aria-pressed", "false");
    $("play").textContent = t("play");
  }

  function play() {
    if (timer) return stop();
    mode = "heat";
    document.querySelectorAll("[data-mode]").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.mode === "heat")));
    if (year >= years.length - 1) year = 0;
    $("play").setAttribute("aria-pressed", "true");
    $("play").textContent = t("pause");
    render();
    timer = setInterval(() => {
      year++;
      render();
      if (year >= years.length - 1) stop();
    }, 750);
  }

  $("play").addEventListener("click", play);
  slider.addEventListener("input", () => { stop(); year = Number(slider.value); render(); });
  document.querySelectorAll("[data-mode]").forEach((b) => b.addEventListener("click", () => showMode(b.dataset.mode)));
  function showMode(next) {
    stop();
    mode = next;
    document.querySelectorAll("[data-mode]").forEach((o) => o.setAttribute("aria-checked", String(o.dataset.mode === next)));
    render();
  }
  let sites = [];
  function listSites() {
    $("sites-list").replaceChildren(...sites.map((s, i) => {
      const li = document.createElement("li");
      const b = document.createElement("button");
      b.type = "button";
      const [lon, lat] = lonLatOf(data, s.index);
      const n = document.createElement("b");
      n.textContent = t("num", i + 1);
      const where = document.createElement("span");
      where.dir = "ltr";
      where.textContent = `${lat.toFixed(4)}° N, ${lon.toFixed(4)}° E`;
      const how = document.createElement("small");
      how.textContent = t("site_line", s.share.toFixed(0));
      b.append(n, where, how);
      b.addEventListener("click", () => {
        showResult(data, s.index);
        map.mark(s.index);
        $("result").scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
      li.append(b);
      return li;
    }));
  }
  $("sites-btn").addEventListener("click", () => {
    if (!sites.length) {
      sites = coolestSites(data);
      $("sites-csv").href = URL.createObjectURL(new Blob([goodSpotsCsv(data)], { type: "text/csv" }));
    }
    showMode("verdict");
    map.showSites(sites);
    listSites();
    $("sites").hidden = false;
    if (window.innerWidth < 980) document.querySelector(".chart").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("map").addEventListener("click", async (event) => {
    clearTimeout(intro);
    const index = map.pick(event);
    const v = showResult(data, index);
    map.mark(v || (index >= 0 && data.water[index]) ? index : -1);
    if (window.innerWidth < 980) $("plant").scrollIntoView({ behavior: "smooth", block: "start" });
    if (hall && v && Date.now() - lastSent > 2500) {
      lastSent = Date.now();
      const status = $("hall-status");
      status.hidden = false;
      status.textContent = (await sendPlanting(hall, { index, verdict: v })) ? t("hall_sent") : t("hall_fail");
    }
  });
  document.querySelectorAll("[data-lang-toggle]").forEach((b) => b.addEventListener("click", toggleLanguage));
  document.addEventListener("languagechange", () => {
    render();
    drawSteps($("steps"), data);
    $("found-p").textContent = foundText(data);
    $("result").hidden = true;
    listSites();
  });

  drawSteps($("steps"), data);
  $("found-p").textContent = foundText(data);
  render();
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches && !hall) intro = setTimeout(play, 600);
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
}

main();
