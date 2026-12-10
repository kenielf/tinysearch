import { resolve, parse } from "./bang.js";
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
const p = new URLSearchParams(location.search);
if (p.has("q")) {
  let s = {};
  try {
    s = JSON.parse(localStorage.getItem("settings")) || {};
  } catch {}
  // opt-in only
  const record = (key) => {
    if (!s.shareSearches) return;
    try {
      const t = {
        events: [],
        ...JSON.parse(localStorage.getItem("telemetry")),
      };
      t.events.push({ bang: key, at: new Date().toISOString() });
      // shortcut: keeps the newest 1000, raise if a day's searches ever exceed that
      t.events = t.events.slice(-1000);
      localStorage.setItem("telemetry", JSON.stringify(t));
    } catch {}
  };
  try {
    const bangs = await fetch("bangs.json").then((r) => r.json());
    record(parse(p.get("q"), bangs)?.bang ?? "(default)");
    location.replace(
      resolve(p.get("q"), bangs, p.get("d") || s.default || "ddg"),
    );
  } catch {
    record("(error)");
    document.documentElement.hidden = false;
    document.getElementById("err").hidden = false;
    dispatchEvent(new Event("tinysearch:home"));
  }
}
