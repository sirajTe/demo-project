import { Profiler, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { onProfilerRender } from "./perf/metrics";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Profiler id="App" onRender={onProfilerRender}>
      <App />
    </Profiler>
  </StrictMode>,
);
