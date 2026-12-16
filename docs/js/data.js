const NODATA = 255;

async function loadBin(path) {
  const reply = await fetch(path);
  if (!reply.ok) throw new Error(`Could not load ${path}`);
  return new Uint8Array(await reply.arrayBuffer());
}

async function loadJson(path) {
  const reply = await fetch(path);
  if (!reply.ok) throw new Error(`Could not load ${path}`);
  return reply.json();
}

function layers(bytes, count, size) {
  return Array.from({ length: count }, (_, i) => bytes.subarray(i * size, (i + 1) * size));
}

async function loadData(base = "data/") {
  const meta = await loadJson(base + "meta.json");
  const size = meta.rows * meta.cols;
  const [water, eras, summers, replay, series, claims] = await Promise.all([
    loadBin(base + "water.bin"),
    loadBin(base + "eras.bin"),
    loadBin(base + "summers.bin"),
    loadBin(base + "replay2025.bin"),
    loadJson(base + "series.json"),
    loadJson(base + "claims.json")
  ]);
  return {
    meta,
    size,
    water,
    eras: layers(eras, meta.eras.length, size),
    summers: layers(summers, meta.summers.length, size),
    replay: layers(replay, meta.replay2025.length, size),
    series,
    claims
  };
}

function tempOf(code) {
  return code === NODATA ? null : code / 10 + 25;
}

function verdictOf(share) {
  if (share === NODATA) return null;
  if (share < 15) return "cool";
  if (share < 40) return "borderline";
  return "warm";
}

function cellAt(data, lon, lat) {
  const [w, s, e, n] = data.meta.bbox;
  const col = Math.round(((lon - w) / (e - w)) * (data.meta.cols - 1));
  const row = Math.round(((n - lat) / (n - s)) * (data.meta.rows - 1));
  if (col < 0 || row < 0 || col >= data.meta.cols || row >= data.meta.rows) return -1;
  return row * data.meta.cols + col;
}

function lonLatOf(data, index) {
  const [w, s, e, n] = data.meta.bbox;
  const row = Math.floor(index / data.meta.cols);
  const col = index % data.meta.cols;
  return [w + (col / (data.meta.cols - 1)) * (e - w), n - (row / (data.meta.rows - 1)) * (n - s)];
}

function median(values) {
  const v = values.filter((x) => x !== null && Number.isFinite(x)).sort((a, b) => a - b);
  if (!v.length) return null;
  const mid = v.length >> 1;
  return v.length % 2 ? v[mid] : (v[mid - 1] + v[mid]) / 2;
}
