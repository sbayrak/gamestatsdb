/**
 * Chart colors. SVG presentation attributes can't read CSS variables
 * reliably, so these mirror the tokens in app/globals.css.
 */
export const CHART_COLORS = {
  line: "#f5b400", // --primary
  positive: "#4ade80", // --positive
  negative: "#f87171", // --negative
  axis: "#9aa3b5", // --muted-foreground
  grid: "#2a3040", // --border
} as const;
