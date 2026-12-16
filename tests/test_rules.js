const fs = require("fs");
const path = require("path");
const assert = require("assert");
const vm = require("vm");

const root = path.join(__dirname, "..");
const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, "docs/js/data.js"), "utf8") + "\nthis.verdictOf = verdictOf; this.tempOf = tempOf; this.median = median;", ctx);

assert.strictEqual(ctx.verdictOf(0), "cool");
assert.strictEqual(ctx.verdictOf(14), "cool");
assert.strictEqual(ctx.verdictOf(15), "borderline");
assert.strictEqual(ctx.verdictOf(39), "borderline");
assert.strictEqual(ctx.verdictOf(40), "warm");
assert.strictEqual(ctx.verdictOf(255), null);
assert.strictEqual(ctx.tempOf(100), 35);
assert.strictEqual(ctx.tempOf(255), null);
assert.strictEqual(ctx.median([3, 1, 2]), 2);

const claims = JSON.parse(fs.readFileSync(path.join(root, "data/claims.json"), "utf8"));
const meta = JSON.parse(fs.readFileSync(path.join(root, "docs/data/meta.json"), "utf8"));
const readme = fs.readFileSync(path.join(root, "README.md"), "utf8");
const m = claims.C1.medians_by_units;
const must = [
  `+${m["0"].toFixed(2)} °C`, `+${m["4"].toFixed(2)} °C`, `+${claims.C1.gap_4_vs_0.toFixed(2)} °C`,
  `+${claims.C2.gap.toFixed(2)} °C`, `${claims.usable.p162} Landsat 8/9`, `${claims.usable.l7} Landsat 7`,
  `${claims.searched.toLocaleString("en")} searched`, `${Math.round(meta.verdicts["2024-2026"].cells / 100)} km² of sea`
];
must.forEach((s) => assert.ok(readme.includes(s), `README is missing the computed value: ${s}`));
assert.strictEqual(claims.C2.result, "pass");
console.log("ok: verdict rule and", must.length, "README numbers match the pipeline output");
