import { resolve, parse } from "./bang.js";
if ("serviceWorker" in navigator)
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }); // version.js must never come from the HTTP cache
const p = new URLSearchParams(location.search);
// "!!" opens this home page instead of searching
if (p.get("q")?.trim() === "!!") location.replace(location.pathname);
else if (p.has("q")) {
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
      // keep the newest 1000; count what falls off so the report says so
      const over = t.events.length - 1000;
      if (over > 0) {
        t.dropped = (t.dropped || 0) + over;
        t.events = t.events.slice(over);
      }
      localStorage.setItem("telemetry", JSON.stringify(t));
    } catch {}
  };
  try {
    const bangs = await fetch("bangs.json").then((r) => r.json());
    const def = (p.get("d") || s.default || "ddg")
      .replace(/^!/, "")
      .toLowerCase();
    // the bang actually used, same fallback as resolve(): unknown default -> ddg
    record(parse(p.get("q"), bangs)?.bang ?? (def in bangs ? def : "ddg"));
    location.replace(resolve(p.get("q"), bangs, def));
  } catch {
    record("(error)");
    document.documentElement.hidden = false;
    document.getElementById("err").hidden = false;
    dispatchEvent(new Event("tinysearch:home"));
  }
}
