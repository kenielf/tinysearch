import { resolve, parse } from "./bang.js";
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
const p = new URLSearchParams(location.search);
if (p.has("q")) {
  let s = {};
  try {
    s = JSON.parse(localStorage.getItem("settings")) || {};
  } catch {}
  // opt-in only
  const count = (key) => {
    if (!s.telemetry) return;
    try {
      const t = JSON.parse(localStorage.getItem("telemetry")) || {
        since: new Date().toISOString(),
        counts: {},
      };
      t.counts[key] = (t.counts[key] || 0) + 1;
      localStorage.setItem("telemetry", JSON.stringify(t));
    } catch {}
  };
  try {
    const bangs = await fetch("bangs.json").then((r) => r.json());
    count(parse(p.get("q"), bangs)?.bang ?? "(default)");
    location.replace(
      resolve(p.get("q"), bangs, p.get("d") || s.default || "ddg"),
    );
  } catch {
    count("(error)");
    document.documentElement.hidden = false;
    document.getElementById("err").hidden = false;
    dispatchEvent(new Event("tinysearch:home"));
  }
}
