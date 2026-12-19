const PALETTE = {
  sea: [191, 217, 220],
  sand: [227, 205, 154],
  ink: "#133A40",
  cool: [238, 79, 99],
  borderline: [247, 185, 178],
  warm: [255, 255, 255]
};

const RAMP = [
  [29.5, [158, 42, 68]],
  [31.5, [200, 54, 78]],
  [33.0, [238, 79, 99]],
  [34.0, [244, 138, 134]],
  [34.7, [248, 198, 190]],
  [35.0, [255, 255, 255]]
];

function rampColour(temp) {
  if (temp >= RAMP[RAMP.length - 1][0]) return RAMP[RAMP.length - 1][1];
  if (temp <= RAMP[0][0]) return RAMP[0][1];
  for (let i = 1; i < RAMP.length; i++) {
    const [t1, c1] = RAMP[i];
    const [t0, c0] = RAMP[i - 1];
    if (temp <= t1) {
      const f = (temp - t0) / (t1 - t0);
      return c0.map((v, k) => Math.round(v + f * (c1[k] - v)));
    }
  }
  return RAMP[0][1];
}

function rampCss() {
  const lo = RAMP[0][0];
  const hi = RAMP[RAMP.length - 1][0];
  return "linear-gradient(to right, " + RAMP.map(([tc, c]) => `rgb(${c.join(",")}) ${(((tc - lo) / (hi - lo)) * 100).toFixed(1)}%`).join(", ") + ")";
}

function createMap(canvas, data) {
  const { rows, cols } = data.meta;
  const scale = canvas.width / cols;
  let rowMin = rows, rowMax = 0;
  for (let r = 0; r < rows; r++) {
    let wet = 0;
    for (let c = 0; c < cols; c++) wet += data.water[r * cols + c];
    if (wet < cols * 0.04) continue;
    if (r < rowMin) rowMin = r;
    if (r > rowMax) rowMax = r;
  }
  rowMax = Math.min(rows - 1, rowMax + Math.round(rows * 0.06));
  const viewRows = rowMax - rowMin + 1;
  canvas.height = Math.round(viewRows * scale);
  const base = document.createElement("canvas");
  base.width = cols;
  base.height = rows;
  const baseCtx = base.getContext("2d");
  const ctx = canvas.getContext("2d");
  const state = { layer: null, plantings: [], sites: [], picked: -1 };

  function paint(layer, colourOf) {
    const img = baseCtx.createImageData(cols, rows);
    for (let i = 0; i < data.size; i++) {
      const rgb = data.water[i] ? colourOf(layer[i]) : PALETTE.sand;
      img.data[i * 4] = rgb[0];
      img.data[i * 4 + 1] = rgb[1];
      img.data[i * 4 + 2] = rgb[2];
      img.data[i * 4 + 3] = 255;
    }
    baseCtx.putImageData(img, 0, 0);
  }

  function showHeat(yearIndex) {
    paint(data.summers[yearIndex], (code) => (code === NODATA ? PALETTE.sea : rampColour(tempOf(code))));
    draw();
  }

  function showVerdict() {
    paint(data.eras[data.eras.length - 1], (share) => {
      const v = verdictOf(share);
      return v ? PALETTE[v] : PALETTE.sea;
    });
    draw();
  }

  function toCanvas(lon, lat) {
    const [w, s, e, n] = data.meta.bbox;
    return [((lon - w) / (e - w)) * canvas.width, (((n - lat) / (n - s)) * rows - rowMin) * scale];
  }

  function label(text, lon, lat, size, italic) {
    const [x, y] = toCanvas(lon, lat);
    ctx.font = `${italic && LANG !== "ar" ? "italic " : ""}600 ${size}px "Source Serif 4", Georgia, serif`;
    ctx.fillStyle = PALETTE.ink;
    ctx.textAlign = "center";
    ctx.fillText(text, x, y);
  }

  function draw() {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(base, 0, rowMin, cols, viewRows, 0, 0, canvas.width, canvas.height);
    const unit = canvas.width / 814;
    label(t("gulf"), 52.17, 24.075, 22 * unit, true);
    ctx.font = `${LANG !== "ar" ? "italic " : ""}600 ${20 * unit}px "Source Serif 4", Georgia, serif`;
    ctx.fillStyle = PALETTE.ink;
    ctx.textAlign = "center";
    ctx.fillText(t("land"), canvas.width * 0.86, canvas.height - 12 * unit);
    const [px, py] = toCanvas(data.meta.plant.lon, data.meta.plant.lat);
    ctx.fillStyle = PALETTE.ink;
    ctx.fillRect(px - 5 * unit, py - 5 * unit, 10 * unit, 10 * unit);
    ctx.font = `600 ${15 * unit}px "Atkinson Hyperlegible", system-ui, sans-serif`;
    ctx.textAlign = "left";
    ctx.fillText(t("plant_label"), px + 9 * unit, py + 18 * unit);
    state.plantings.forEach((p) => coral(p.index, p.verdict, 5 * unit));
    state.sites.forEach((s, i) => pin(s.index, t("num", i + 1), 13 * unit));
    if (state.picked >= 0) ring(state.picked, 10 * unit);
  }

  function centre(index) {
    const row = Math.floor(index / cols);
    const col = index % cols;
    return [(col + 0.5) * scale, (row - rowMin + 0.5) * scale];
  }

  function coral(index, verdict, r) {
    const [x, y] = centre(index);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = verdict === "cool" ? "#B8304A" : verdict === "borderline" ? "#F7B9B2" : "#FFFFFF";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = PALETTE.ink;
    ctx.stroke();
  }

  function pin(index, text, r) {
    const [x, cy] = centre(index);
    const y = Math.max(cy, r * 1.15);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.ink;
    ctx.fill();
    ctx.lineWidth = r / 7;
    ctx.strokeStyle = "#FFFFFF";
    ctx.stroke();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `700 ${r * 1.35}px "Atkinson Hyperlegible", system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x, y + r * 0.06);
    ctx.textBaseline = "alphabetic";
  }

  function ring(index, r) {
    const [x, y] = centre(index);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.lineWidth = 3;
    ctx.strokeStyle = PALETTE.ink;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.ink;
    ctx.fill();
  }

  function pick(event) {
    const rect = canvas.getBoundingClientRect();
    const col = Math.floor(((event.clientX - rect.left) / rect.width) * cols);
    const row = rowMin + Math.floor(((event.clientY - rect.top) / rect.height) * viewRows);
    if (col < 0 || row < 0 || col >= cols || row >= rows) return -1;
    return row * cols + col;
  }

  return {
    showHeat,
    showVerdict,
    pick,
    redraw: draw,
    showSites(sites) { state.sites = sites; draw(); },
    mark(index) { state.picked = index; draw(); },
    addPlanting(index, verdict) { state.plantings.push({ index, verdict }); draw(); },
    clearPlantings() { state.plantings = []; draw(); }
  };
}
