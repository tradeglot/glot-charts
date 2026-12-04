// A small React wrapper: create the chart once, hand it new data when props change,
// dispose it on unmount.
import { useEffect, useRef } from "react";
import { createChart, type ChartData, type GlotChart } from "@tradeglotnpm/charts";

interface Props {
  data: ChartData;
  theme: "dark" | "light";
}

export function GlotChartView({ data, theme }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const chart = useRef<GlotChart | null>(null);

  useEffect(() => {
    chart.current = createChart(host.current!, { theme });
    return () => {
      chart.current?.dispose();
      chart.current = null;
    };
    // Created once; theme changes go through setTheme below.
  }, []);

  useEffect(() => chart.current?.setData(data, true), [data]);
  useEffect(() => chart.current?.setTheme(theme), [theme]);

  return <div ref={host} style={{ height: 480 }} />;
}
