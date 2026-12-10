import { formatTime, CLOCK_PRESETS } from "./clock.js";
const home = () => {
  const $ = (id) => document.getElementById(id);

  const VARS = {
    bg: "Base",
    fg: "Text",
    muted: "Muted",
    line: "Border",
    accent: "Accent",
  };
  // Catppuccin: base, text, subtext0, surface1, mauve
  const PRESETS = {
    light: {
      bg: "#ffffff",
      fg: "#1a1a1a",
      muted: "#666666",
      line: "#dddddd",
      accent: "#3b82f6",
    },
    dark: {
      bg: "#111111",
      fg: "#eeeeee",
      muted: "#999999",
      line: "#333333",
      accent: "#60a5fa",
    },
    latte: {
      bg: "#eff1f5",
      fg: "#4c4f69",
      muted: "#6c6f85",
      line: "#bcc0cc",
      accent: "#8839ef",
    },
    frappe: {
      bg: "#303446",
      fg: "#c6d0f5",
      muted: "#a5adce",
      line: "#51576d",
      accent: "#ca9ee6",
    },
    macchiato: {
      bg: "#24273a",
      fg: "#cad3f5",
      muted: "#a5adcb",
      line: "#494d64",
      accent: "#c6a0f6",
    },
    mocha: {
      bg: "#1e1e2e",
      fg: "#cdd6f4",
      muted: "#a6adc8",
      line: "#45475a",
      accent: "#cba6f7",
    },
  };

  const s = {
    default: "",
    theme: "system",
    colors: null,
    clock: "auto",
    clockFormat: "",
  };
  try {
    Object.assign(s, JSON.parse(localStorage.getItem("settings")));
  } catch {}
  const save = () => {
    try {
      localStorage.setItem("settings", JSON.stringify(s));
    } catch {}
  };

  // editing any color switches the theme to Custom
  for (const [k, name] of Object.entries(VARS))
    $("swatches").insertAdjacentHTML(
      "beforeend",
      `<label>${name}<input type="color" data-var="${k}" aria-label="${name} color"></label>`,
    );
  const swatches = [...document.querySelectorAll("[data-var]")];
  const fillSwatches = () => {
    const cs = getComputedStyle(document.documentElement);
    for (const i of swatches)
      i.value = cs.getPropertyValue("--" + i.dataset.var).trim();
  };
  const setTheme = (t) => {
    s.theme = t;
    if (PRESETS[t]) s.colors = { ...PRESETS[t] };
    if (t === "custom")
      s.colors ??= Object.fromEntries(
        swatches.map((i) => [i.dataset.var, i.value]),
      );
    applyColors(t === "system" ? null : s.colors);
    $("theme").value = t;
    fillSwatches();
    save();
  };
  for (const i of swatches)
    i.oninput = () => {
      s.colors = Object.fromEntries(
        swatches.map((j) => [j.dataset.var, j.value]),
      );
      s.theme = "custom";
      $("theme").value = "custom";
      applyColors(s.colors);
      save();
    };
  $("theme").onchange = () => setTheme($("theme").value);
  $("theme").value = s.theme;
  fillSwatches();
  matchMedia("(prefers-color-scheme: dark)").onchange = fillSwatches;

  let bangs = null; // NOTE: the 900 KB list is only loaded to check a custom default
  async function render() {
    const d = s.default || "ddg";
    $("url").textContent =
      `${location.origin}${location.pathname}?q=%s&d=${encodeURIComponent(d)}`;
    if (d === "ddg") return void ($("warn").hidden = true);
    const known = await (bangs ??= fetch("bangs.json")
      .then((r) => r.json())
      .catch(() => null));
    $("warn").hidden = !known || d in known;
  }
  $("default").value = s.default;
  $("default").oninput = () => {
    s.default = $("default").value.trim().replace(/^!/, "").toLowerCase();
    save();
    render();
  };
  render();

  const forgetCounts = () => {
    try {
      localStorage.removeItem("telemetry");
    } catch {}
  };
  $("telemetry").checked = !!s.telemetry;
  $("telemetry").onchange = () => {
    s.telemetry = $("telemetry").checked;
    save();
    if (!s.telemetry) forgetCounts();
  };

  // NOTE: Faro events, at most once a day; counts are kept until a send succeeds
  // shortcut: a redirect in another tab during the send is lost when counts reset;
  // fine for rough usage numbers.
  async function flush() {
    let t = null;
    try {
      t = JSON.parse(localStorage.getItem("telemetry"));
    } catch {}
    if (
      !s.telemetry ||
      !t ||
      !Object.keys(t.counts).length ||
      Date.now() - (t.sent || 0) < 864e5
    )
      return;
    const { faroApiKey } = await fetch("config.json")
      .then((r) => (r.ok ? r.json() : {}))
      .catch(() => ({}));
    if (!faroApiKey) return;
    const timestamp = new Date().toISOString();
    const r = await fetch("https://telemetry.kenielf.dev/collect", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": faroApiKey,
      },
      body: JSON.stringify({
        meta: { app: { name: "tinysearch", version: "1" } },
        events: Object.entries(t.counts).map(([bang, n]) => ({
          name: "redirects",
          domain: "tinysearch",
          timestamp,
          attributes: { bang, count: String(n), since: t.since },
        })),
      }),
    }).catch(() => null);
    if (r?.ok)
      try {
        localStorage.setItem(
          "telemetry",
          JSON.stringify({
            since: timestamp,
            sent: Date.now(),
            counts: {},
          }),
        );
      } catch {}
  }
  if (!new URLSearchParams(location.search).has("q")) flush();

  $("shared").ontoggle = (e) => {
    if (e.newState !== "open") return;
    let t = null;
    try {
      t = JSON.parse(localStorage.getItem("telemetry"));
    } catch {}
    const entries = Object.entries(t?.counts ?? {}).sort((a, b) => b[1] - a[1]);
    $("pending").textContent = !s.telemetry
      ? "Nothing: sharing is off."
      : entries.length
        ? entries.map(([bang, n]) => `${bang} ×${n}`).join(", ")
        : "Nothing yet.";
  };

  const tick = () => {
    const fmt = s.clockFormat || CLOCK_PRESETS[s.clock];
    $("clock").textContent = fmt
      ? formatTime(new Date(), fmt)
      : new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });
  };
  $("clock-mode").value = s.clock;
  $("clock-format").value = s.clockFormat;
  $("clock-mode").onchange = () => {
    s.clock = $("clock-mode").value;
    save();
    tick();
  };
  $("clock-format").oninput = () => {
    s.clockFormat = $("clock-format").value;
    save();
    tick();
  };
  tick();
  setInterval(tick, 1000);
  const cog = document.querySelector("details");
  document.addEventListener("click", (e) => {
    if (!cog.contains(e.target)) cog.open = false;
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") cog.open = false;
    if (e.key === "/" && !e.target.matches("input, select, textarea")) {
      e.preventDefault();
      cog.open = false;
      $("search").focus();
      $("search").select();
    }
  });
};
if (!document.documentElement.hidden) home();
else addEventListener("tinysearch:home", home, { once: true });
