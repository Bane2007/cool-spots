const SVG_NS = "http://www.w3.org/2000/svg";

function svgEl(name, attrs, text) {
  const el = document.createElementNS(SVG_NS, name);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
  if (text !== undefined) el.textContent = text;
  return el;
}

function fmt(n, digits = 1) {
  const s = n.toFixed(digits);
  return LANG === "ar" ? s.replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]).replace(".", "٫") : s;
}

function drawSteps(svg, data) {
  svg.replaceChildren();
  const pts = data.series.filter((r) => r.sat === "L8/9" && r.path === "162");
  const W = 640, H = 260, L = 44, R = 12, T = 14, B = 30;
  const t0 = Date.parse("2013-01-01"), t1 = Date.parse("2027-01-01");
  const x = (d) => L + ((Date.parse(d) - t0) / (t1 - t0)) * (W - L - R);
  const y = (v) => T + ((6 - v) / 8) * (H - T - B);
  for (let v = -2; v <= 6; v += 2) {
    svg.append(svgEl("line", { x1: L, x2: W - R, y1: y(v), y2: y(v), stroke: "#D5E3E3", "stroke-width": 1 }));
    svg.append(svgEl("text", { x: L - 8, y: y(v) + 4, "text-anchor": "end", "font-size": 12, fill: "#46666B" }, `\u200E${v > 0 ? "+" : ""}${v}°\u200E`));
  }
  for (let yr = 2014; yr <= 2026; yr += 2) {
    svg.append(svgEl("text", { x: x(`${yr}-07-01`), y: H - 8, "text-anchor": "middle", "font-size": 12, fill: "#46666B" }, String(yr)));
  }
  data.meta.unit_dates.forEach((d, i) => {
    svg.append(svgEl("line", { x1: x(d), x2: x(d), y1: T, y2: H - B, stroke: "#B8304A", "stroke-width": 1.5, "stroke-dasharray": "4 3" }));
    svg.append(svgEl("text", { x: x(d) + 4, y: T + 12, "font-size": 12, fill: "#B8304A", "font-weight": 700, "text-anchor": "start", direction: "ltr" }, LANG === "ar" ? `و${fmt(i + 1, 0)}` : t("unit", i + 1)));
  });
  pts.forEach((r) => {
    svg.append(svgEl("circle", { cx: x(r.date), cy: y(Math.max(-2, Math.min(6, r.excess))), r: 3.2,
      fill: r.excess >= 2 ? "#B8304A" : "#EE4F63", "fill-opacity": 0.75 }));
  });
  for (let u = 0; u <= 4; u++) {
    const group = pts.filter((r) => r.units === u);
    if (!group.length) continue;
    const m = median(group.map((r) => r.excess));
    const a = u === 0 ? "2013-04-01" : data.meta.unit_dates[u - 1];
    const b = u === 4 ? "2026-12-01" : data.meta.unit_dates[u];
    svg.append(svgEl("line", { x1: x(a), x2: x(b), y1: y(m), y2: y(m), stroke: "#133A40", "stroke-width": 3 }));
  }
}

