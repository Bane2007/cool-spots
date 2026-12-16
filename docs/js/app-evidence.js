const RESULT_WORDS = { pass: "Passed", fail: "Failed", inconclusive: "Inconclusive", waiting: "Waiting for new passes" };

function row(cells) {
  const tr = document.createElement("tr");
  cells.forEach((c) => {
    const td = document.createElement("td");
    td.textContent = c;
    tr.append(td);
  });
  return tr;
}

function gapLine(c, hi, lo) {
  if (c.median_high === null || c.median_low === null) return `${c.n_high} and ${c.n_low} usable passes.`;
  return `${hi}: median ${c.median_high.toFixed(2)} °C over ${c.n_high} passes. ${lo}: ${c.median_low.toFixed(2)} °C over ${c.n_low}.` + (c.gap !== undefined ? ` Gap ${c.gap.toFixed(2)} °C.` : "");
}

async function evidenceMain() {
  const data = await loadData();
  const c = data.claims;
  const m = c.C1.medians_by_units;
  const rows = [
    ["C1. The excess rises with each unit on the grid, and all four units sit at least 2.0 °C above none.", "The medians are out of order, or the gap is under 2.0 °C.",
      `${RESULT_WORDS[c.C1.result]}. Medians ${[0, 1, 2, 3, 4].map((u) => m[u].toFixed(2)).join(", ")} °C for 0 to 4 units. Gap ${c.C1.gap_4_vs_0.toFixed(2)} °C.`],
    ["C2. A different satellite on different days (Landsat 7): with 2 or more units, the excess is at least 1.0 °C above no units.", "The gap is under 1.0 °C.",
      `${RESULT_WORDS[c.C2.result]}. ${gapLine(c.C2, "2+ units", "No units")}`],
    ["C2b. The other Landsat 8/9 orbit (path 161): all four units at least 1.0 °C above none.", "The gap is under 1.0 °C.",
      `${RESULT_WORDS[c.C2b.result]}. ${gapLine(c.C2b, "4 units", "No units")}`],
    ["C3. Every new pass after the claims were fixed: at least 80% show an excess above 1.0 °C.", "Under 80%, once there are 5 new passes.",
      `${RESULT_WORDS[c.C3.result]}. ${c.C3.n_new} new passes so far.`],
    ["C4. The open-water reference stays below 35 °C: median share under 5% in both eras.", "5% or more in either era.",
      `${RESULT_WORDS[c.C4.result]}. ${(c.C4.median_before * 100).toFixed(1)}% before 2020, ${(c.C4.median_after * 100).toFixed(1)}% since 2024.`]
  ];
  document.querySelector("#claims tbody").replaceChildren(...rows.map(row));
  document.getElementById("fixed").textContent = `Claims fixed on ${c.fixed_at} in pipeline/RULES.md, before C2, C2b and C3 were run. ${c.searched} scenes searched; ${c.usable.p162} usable Landsat 8/9 passes on the main orbit, ${c.usable.l7} Landsat 7, ${c.usable.p161} on path 161.`;
  document.querySelector("#units tbody").replaceChildren(...[0, 1, 2, 3, 4].map((u) =>
    row([String(u), String(c.C1.n_by_units[u]), `${m[u] >= 0 ? "+" : ""}${m[u].toFixed(2)} °C`])));
  drawSteps(document.getElementById("steps"), data);
}

evidenceMain();
