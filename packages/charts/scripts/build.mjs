// Builds the published files into dist/:
//   index.js                ES module for bundlers and Node (loads the logo from ../assets)
//   index.d.ts and friends   TypeScript declarations (tsc)
//   glot-charts.min.js       script-tag build, global `GlotCharts`, logo inlined
//   glot-charts.esm.min.js   minified ES module for CDNs, logo inlined
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = fileURLToPath(new URL("..", import.meta.url));
const pkg = JSON.parse(readFileSync(`${root}/package.json`, "utf8"));
const banner = `/*! Glot Charts ${pkg.version} | Apache-2.0 with NOTICE | https://github.com/tradeglot/glot-charts */`;

// The CDN builds cannot resolve ../assets against a script URL, so the logo goes in as data.
const svg = readFileSync(`${root}/assets/glot-charts-attribution.svg`);
const inlineLogo = {
  name: "inline-attribution",
  setup(b) {
    b.onResolve({ filter: /\/attribution$/ }, () => ({ path: "attribution", namespace: "glot" }));
    b.onLoad({ filter: /.*/, namespace: "glot" }, () => ({
      loader: "js",
      contents:
        `export const ATTRIBUTION_SRC = ${JSON.stringify(`data:image/svg+xml;base64,${svg.toString("base64")}`)};\n` +
        `export const ATTRIBUTION_HREF = "https://tradeglot.com/";\n`,
    }));
  },
};

rmSync(`${root}/dist`, { recursive: true, force: true });
const common = {
  entryPoints: [`${root}/src/index.ts`],
  bundle: true,
  target: "es2020",
  banner: { js: banner },
  legalComments: "inline",
  logLevel: "warning",
};
await build({ ...common, format: "esm", outfile: `${root}/dist/index.js` });
await build({
  ...common,
  format: "esm",
  minify: true,
  plugins: [inlineLogo],
  outfile: `${root}/dist/glot-charts.esm.min.js`,
});
await build({
  ...common,
  format: "iife",
  globalName: "GlotCharts",
  minify: true,
  plugins: [inlineLogo],
  outfile: `${root}/dist/glot-charts.min.js`,
});
execFileSync("tsc", ["-p", "tsconfig.build.json"], { cwd: root, stdio: "inherit" });
// Declarations use explicit .js specifiers so "moduleResolution": "node16" projects resolve them.
for (const f of readdirSync(`${root}/dist`).filter((n) => n.endsWith(".d.ts"))) {
  const path = `${root}/dist/${f}`;
  const text = readFileSync(path, "utf8").replace(/from "(\.\/[\w-]+)"/g, 'from "$1.js"');
  writeFileSync(path, text);
}
console.log(`built @tradeglotnpm/charts ${pkg.version} into dist/`);
