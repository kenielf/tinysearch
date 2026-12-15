function applyColors(c) {
  const st = document.documentElement.style;
  st.cssText = "";
  // NOTE: the favicon follows the palette; Catppuccin Mocha on the system theme
  const bg = c ? c.bg : "#1e1e2e",
    fg = c ? c.accent : "#cba6f7";
  document.getElementById("icon").href =
    "data:image/svg+xml," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="${bg}"/><rect x="13.5" y="6" width="5" height="14" rx="2.5" fill="${fg}"/><circle cx="16" cy="25" r="2.8" fill="${fg}"/></svg>`,
    );
  // NOTE: null follows the system light/dark CSS
  if (!c) return;
  for (const k in c) st.setProperty("--" + k, c[k]);
  const n = parseInt(c.bg.slice(1), 16);
  st.colorScheme =
    (n >> 16) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 128
      ? "dark"
      : "light";
}
let saved = null;
try {
  const s = JSON.parse(localStorage.getItem("settings"));
  if (s && s.theme !== "system") saved = s.colors;
} catch {}
applyColors(saved);
if (new URLSearchParams(location.search).has("q"))
  document.documentElement.hidden = true;
