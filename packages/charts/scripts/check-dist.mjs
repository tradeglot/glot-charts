// Checks the built files: each loads, exposes the public API, and stays inside the size budget.
// Run after `pnpm build`.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";
import { gzipSync } from "node:zlib";

const dist = fileURLToPath(new URL("../dist/", import.meta.url));
const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
// Budget for the minified script-tag build, gzip. The long-term target for the web core is
// 120 KB (docs/roadmap.md); this tighter budget catches accidental growth early. 0.2 added the
// series API (time chart), which moved it from 12 KB to 20 KB.
const BUDGET_GZIP = 20 * 1024;
const API = [
  "createChart",
  "GlotChart",
  "createTimeChart",
  "TimeChart",
  "barsFromCsv",
  "THEMES",
  "readTheme",
  "VERSION",
];
let failed = false;
const fail = (msg) => {
  console.error(`FAIL ${msg}`);
  failed = true;
};

const iife = readFileSync(`${dist}glot-charts.min.js`, "utf8");
const sandbox = { URL };
runInNewContext(iife, sandbox);
const g = sandbox.GlotCharts;
if (!g) fail("glot-charts.min.js does not define the GlotCharts global");
else {
  for (const name of API) if (!(name in g)) fail(`GlotCharts.${name} is missing`);
  if (g.VERSION !== pkg.version) fail(`VERSION ${g.VERSION} != package.json ${pkg.version}`);
  if (!g.ATTRIBUTION_SRC?.startsWith("data:image/svg+xml")) fail("logo is not inlined");
}

const esm = await import(`${dist}index.js`);
for (const name of API) if (!(name in esm)) fail(`dist/index.js does not export ${name}`);
const esmMin = readFileSync(`${dist}glot-charts.esm.min.js`, "utf8");
if (esmMin.includes("import.meta")) fail("glot-charts.esm.min.js still refers to import.meta");

for (const f of ["glot-charts.min.js", "glot-charts.esm.min.js", "index.js"]) {
  const raw = readFileSync(`${dist}${f}`);
  const gz = gzipSync(raw, { level: 9 }).length;
  console.log(
    `${f.padEnd(24)} ${(raw.length / 1024).toFixed(1)} KB, ${(gz / 1024).toFixed(1)} KB gzip`,
  );
  if (f === "glot-charts.min.js" && gz > BUDGET_GZIP) {
    fail(`${f} is ${gz} bytes gzip, over the ${BUDGET_GZIP} byte budget`);
  }
}
process.exit(failed ? 1 : 0);
