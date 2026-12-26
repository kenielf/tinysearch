import { resolve, parse } from "./bang.js";
import { add, addRefresh, update } from "./telemetry.js";
// NOTE: version.js must never come from the HTTP cache
if ("serviceWorker" in navigator)
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" });
const p = new URLSearchParams(location.search);
if (p.get("q")?.trim() === "!!") location.replace(location.pathname);
else if (p.has("q")) {
  let s = {};
  try {
    s = JSON.parse(localStorage.getItem("settings")) || {};
  } catch {}
  const record = (bang, ms, headers) => {
    if (!s.shareSearches) return;
    update((t) => {
      if (headers) addRefresh(t, headers);
      add(t, { bang, ms: { ...ms, total: performance.now() } });
    });
  };
  try {
    const start = performance.now();
    const r = await fetch("bangs.json");
    const bangs = await r.json();
    const loaded = performance.now();
    const def = (p.get("d") || s.default || "ddg")
      .replace(/^!/, "")
      .toLowerCase();
    const url = resolve(p.get("q"), bangs, def);
    const ms = { list: loaded - start, resolve: performance.now() - loaded };
    // NOTE: same fallback as resolve(): an unknown default uses ddg
    const bang =
      parse(p.get("q"), bangs)?.bang ??
      (Object.hasOwn(bangs, def) ? def : "ddg");
    record(bang, ms, r.headers);
    location.replace(url);
  } catch {
    record("(error)");
    document.documentElement.hidden = false;
    document.getElementById("err").hidden = false;
    dispatchEvent(new Event("tinysearch:home"));
  }
}
