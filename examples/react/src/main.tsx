import { StrictMode, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { GlotChartView } from "./GlotChartView";
import { sampleBars } from "./sampleData";

function App() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const data = useMemo(() => ({ bars: sampleBars(), label: "Synthetic data, 1h" }), []);
  return (
    <main style={{ fontFamily: "system-ui, sans-serif", padding: 16 }}>
      <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
        Switch to {theme === "dark" ? "light" : "dark"} theme
      </button>
      <GlotChartView data={data} theme={theme} />
      <p>Synthetic data, not market prices. Trading involves risk of loss.</p>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
