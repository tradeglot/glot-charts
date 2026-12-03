// Default attribution image and link. The CDN bundles replace this module with one that inlines
// the image as a data URL, because a script tag has no module URL to resolve the file against.

/** Default attribution image, shipped with the package in `assets/`. */
export const ATTRIBUTION_SRC = new URL("../assets/glot-charts-attribution.svg", import.meta.url)
  .href;
export const ATTRIBUTION_HREF = "https://tradeglot.com/";
