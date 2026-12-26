import { formatTime, CLOCK_PRESETS } from "./clock.js";
import { find, parse, typedBang, withBang } from "./bang.js";
import { add, describe, payload, read, trim, update } from "./telemetry.js";
const home = () => {
  const $ = (id) => document.getElementById(id);

  const VARS = {
    bg: "Base",
    fg: "Text",
    muted: "Muted",
    line: "Border",
    accent: "Accent",
  };
  // NOTE: Catppuccin base, text, subtext0, surface1, mauve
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
    // Source: https://github.com/catppuccin/palette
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
    // Source: https://github.com/sainnhe/everforest (medium: bg0, fg, grey2, bg4, green)
    // NOTE: muted and accent are darkened from the official grey2 and green for contrast
    "everforest-light": {
      bg: "#fdf6e3",
      fg: "#5c6a72",
      muted: "#687467",
      line: "#e0dcc7",
      accent: "#859701",
    },
    "everforest-dark": {
      bg: "#2d353b",
      fg: "#d3c6aa",
      muted: "#9da9a0",
      line: "#4f585e",
      accent: "#a7c080",
    },
    // Source: https://github.com/primer/primitives (default bg, fg, muted, border, accent)
    "github-light": {
      bg: "#ffffff",
      fg: "#1f2328",
      muted: "#59636e",
      line: "#d1d9e0",
      accent: "#0969da",
    },
    "github-dimmed": {
      bg: "#212830",
      fg: "#d1d7e0",
      muted: "#9198a1",
      line: "#3d444d",
      accent: "#478be6",
    },
    "github-dark": {
      bg: "#0d1117",
      fg: "#f0f6fc",
      muted: "#9198a1",
      line: "#3d444d",
      accent: "#4493f8",
    },
    // Source: https://github.com/morhetz/gruvbox (dark0/light0 bg, faded/bright orange)
    "gruvbox-light": {
      bg: "#fbf1c7",
      fg: "#3c3836",
      muted: "#665c54",
      line: "#d5c4a1",
      accent: "#af3a03",
    },
    "gruvbox-dark": {
      bg: "#282828",
      fg: "#ebdbb2",
      muted: "#a89984",
      line: "#504945",
      accent: "#fe8019",
    },
    // Source: https://github.com/rebelot/kanagawa.nvim (lotus: lotusWhite3, lotusInk1, lotusGray2, lotusWhite0, lotusBlue4;
    // wave: sumiInk3, fujiWhite, springViolet1, sumiInk6, crystalBlue;
    // dragon: dragonBlack3, dragonWhite, dragonGray2, dragonBlack5, dragonBlue2)
    // NOTE: muted is darkened from the official lotusGray2 color for contrast
    "kanagawa-lotus": {
      bg: "#f2ecbc",
      fg: "#545464",
      muted: "#6c6a5d",
      line: "#d5cea3",
      accent: "#4d699b",
    },
    "kanagawa-wave": {
      bg: "#1f1f28",
      fg: "#dcd7ba",
      muted: "#938aa9",
      line: "#54546d",
      accent: "#7e9cd8",
    },
    "kanagawa-dragon": {
      bg: "#181616",
      fg: "#c5c9c5",
      muted: "#9e9b93",
      line: "#393836",
      accent: "#8ba4b0",
    },
    // Source: https://github.com/rose-pine/palette (base, text, subtle, highlight med, iris)
    // NOTE: muted is darkened from the official subtle color for contrast
    "rose-pine-dawn": {
      bg: "#faf4ed",
      fg: "#464261",
      muted: "#716d89",
      line: "#dfdad9",
      accent: "#907aa9",
    },
    "rose-pine-moon": {
      bg: "#232136",
      fg: "#e0def4",
      muted: "#908caa",
      line: "#44415a",
      accent: "#c4a7e7",
    },
    "rose-pine": {
      bg: "#191724",
      fg: "#e0def4",
      muted: "#908caa",
      line: "#403d52",
      accent: "#c4a7e7",
    },
    // Source: https://github.com/folke/tokyonight.nvim (bg, fg, fg_dark, fg_gutter, blue)
    // NOTE: muted is darkened from the official fg_dark color for contrast
    "tokyo-night-day": {
      bg: "#e1e2e7",
      fg: "#3760bf",
      muted: "#536297",
      line: "#a8aecb",
      accent: "#2e7de9",
    },
    "tokyo-night-storm": {
      bg: "#24283b",
      fg: "#c0caf5",
      muted: "#a9b1d6",
      line: "#3b4261",
      accent: "#7aa2f7",
    },
    "tokyo-night-moon": {
      bg: "#222436",
      fg: "#c8d3f5",
      muted: "#828bb8",
      line: "#3b4261",
      accent: "#82aaff",
    },
    "tokyo-night": {
      bg: "#1a1b26",
      fg: "#c0caf5",
      muted: "#a9b1d6",
      line: "#3b4261",
      accent: "#7aa2f7",
    },
    // Source: https://github.com/dracula/dracula-theme (background, foreground, comment, selection, purple)
    // NOTE: muted is lightened from Dracula's comment color, which is too dim for text
    dracula: {
      bg: "#282a36",
      fg: "#f8f8f2",
      muted: "#a4add0",
      line: "#44475a",
      accent: "#bd93f9",
    },
    // Source: https://github.com/microsoft/vscode/tree/main/extensions/theme-monokai (background, foreground, line number, panel border, keyword)
    monokai: {
      bg: "#272822",
      fg: "#f8f8f2",
      muted: "#90908a",
      line: "#414339",
      accent: "#f92672",
    },
    // Source: https://github.com/nordtheme/nord (nord0, nord6, nord9, nord3, nord8)
    nord: {
      bg: "#2e3440",
      fg: "#eceff4",
      muted: "#81a1c1",
      line: "#4c566a",
      accent: "#88c0d0",
    },
    // Source: https://github.com/atom/atom/tree/master/packages/one-dark-syntax (syntax-bg, mono-1, mono-2, selection, hue-2)
    // NOTE: muted is lightened from the official mono-2 color for contrast
    "one-dark": {
      bg: "#282c34",
      fg: "#abb2bf",
      muted: "#8d94a0",
      line: "#3e4451",
      accent: "#61afef",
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

  // NOTE: the bang list (900 KB) and its names are only loaded when needed
  const loaded = {};
  const load = (file) =>
    (loaded[file] ??= fetch(file)
      .then((r) => r.json())
      .catch(() => null));
  // NOTE: names are optional; rows fall back to the host
  const loadFinder = () =>
    Promise.all([load("bangs.json"), load("bang-names.json")]);
  async function render() {
    const d = s.default || "ddg";
    $("url").textContent =
      `${location.origin}${location.pathname}?q=%s&d=${encodeURIComponent(d)}`;
    if (d === "ddg") return void ($("warn").hidden = true);
    const known = await load("bangs.json");
    $("warn").hidden = !known || d in known;
  }
  $("default").value = s.default;
  $("default").oninput = () => {
    s.default = $("default").value.trim().replace(/^!/, "").toLowerCase();
    save();
    render();
  };
  render();

  const forgetSearches = () => {
    try {
      localStorage.removeItem("telemetry");
    } catch {}
  };
  $("telemetry").checked = !!s.shareSearches;
  $("telemetry").onchange = () => {
    s.shareSearches = $("telemetry").checked;
    save();
    if (!s.shareSearches) forgetSearches();
  };
  // NOTE: also clears counts from before opt-in covered times
  if (!s.shareSearches) forgetSearches();

  // NOTE: shared by every button that goes to the network ("Send now", "Check for updates")
  const MANUAL_GAP = 5 * 60e3;
  const minutesLeft = (last) =>
    Math.ceil((MANUAL_GAP - Date.now() + (last || 0)) / 6e4);

  // NOTE: Faro events, at most every three hours; searches are kept until a send succeeds
  async function flush(gap = 108e5) {
    const t = read();
    if (
      !s.shareSearches ||
      !t ||
      !t.events?.length ||
      Date.now() - (t.sent || 0) < gap
    )
      return;
    const { faroApiKey, version } = await fetch("config.json")
      .then((r) => (r.ok ? r.json() : {}))
      .catch(() => ({}));
    if (!faroApiKey) return;
    const r = await fetch("https://telemetry.kenielf.dev/collect", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": faroApiKey,
      },
      body: JSON.stringify(payload(t, version)),
    }).catch(() => null);
    if (!r?.ok) return;
    // NOTE: gone if sharing was turned off during the send
    const now = read();
    if (!now) return;
    const sent = new Set(t.events.map((e) => e.at));
    // NOTE: sends newest first, 1000 entries max; older ones only count in `forgotten`
    const history = [
      { sent: Date.now(), events: t.events, dropped: t.dropped || 0 },
      ...(t.history ?? []),
    ];
    let forgotten = t.forgotten || 0;
    let room = 1000;
    for (let i = 0; i < history.length; i++) {
      const h = history[i];
      if (h.events.length > room) {
        const kept = trim(h.events, room);
        h.events = kept.events;
        h.dropped += kept.dropped;
      }
      room -= h.events.length;
      if (!h.events.length && i > 0) {
        forgotten += h.dropped;
        history.splice(i--, 1);
      }
    }
    try {
      localStorage.setItem(
        "telemetry",
        JSON.stringify({
          sent: Date.now(),
          events: now.events.filter((e) => !sent.has(e.at)),
          refreshed: now.refreshed,
          history,
          forgotten,
        }),
      );
    } catch {}
  }
  if (!new URLSearchParams(location.search).has("q")) flush();
  fetch("config.json")
    .then((r) => (r.ok ? r.json() : {}))
    .catch(() => ({}))
    .then(
      ({ version }) => ($("version").textContent = `build ${version ?? "dev"}`),
    );

  const sw = navigator.serviceWorker;
  let checking = false;
  let updated = false;
  const renderUpdate = () => {
    if (checking) return;
    const wait = updated ? 0 : minutesLeft(s.updateChecked);
    $("update").disabled = wait > 0;
    $("update").textContent = updated
      ? "Reload to update"
      : wait > 0
        ? `Check for updates (in ${wait} min)`
        : "Check for updates";
  };
  const checkForUpdates = async () => {
    const reg = await sw.getRegistration();
    await reg.update();
    const worker = reg.installing ?? reg.waiting;
    if (!worker) return;
    await new Promise((resolve, reject) => {
      const settle = () => {
        if (worker.state === "activated") resolve();
        if (worker.state === "redundant") reject(new Error("install failed"));
      };
      worker.addEventListener("statechange", settle);
      settle();
    });
    updated = true;
  };
  $("update").hidden = !sw;
  // NOTE: updates also install in the background; the first install isn't one
  if (sw?.controller)
    sw.addEventListener("controllerchange", () => {
      updated = true;
      renderUpdate();
    });
  $("update").onclick = async () => {
    if (updated) return location.reload();
    checking = true;
    $("update").disabled = true;
    $("update").textContent = "Checking…";
    let failed = false;
    try {
      await checkForUpdates();
      s.updateChecked = Date.now();
      save();
    } catch {
      failed = true;
    }
    checking = false;
    renderUpdate();
    if (!updated)
      $("update").textContent = failed ? "Couldn't check, retry" : "Up to date";
  };
  renderUpdate();

  const renderShared = () => {
    const t = read();
    const when = (t) => formatTime(new Date(t), "YYYY-MM-DDTHH:mm:ss");
    const list = (events, dropped) =>
      [
        ...(events ?? [])
          .map((e) => `${when(e.at)}  ${describe(e)}`)
          .reverse(),
        ...(dropped ? [`+ ${dropped} older searches (count only)`] : []),
      ].join("\n");
    $("pending").textContent = s.shareSearches
      ? list(t?.events, t?.dropped) || "Nothing yet."
      : "Nothing: sharing is off.";
    $("previous").textContent =
      [
        ...(t?.history ?? []).map(
          (h) => `Sent ${when(h.sent)}\n${list(h.events, h.dropped)}`,
        ),
        ...(t?.forgotten
          ? [`+ ${t.forgotten} earlier sent searches no longer kept`]
          : []),
      ].join("\n\n") || "Nothing recorded.";
    // shortcut: the wait doesn't count down while open; reopening refreshes it
    const wait = minutesLeft(t?.sent);
    $("sync").disabled = !s.shareSearches || !t?.events?.length || wait > 0;
    $("sync").textContent = wait > 0 ? `Send now (in ${wait} min)` : "Send now";
  };
  $("shared").ontoggle = (e) => e.newState === "open" && renderShared();
  $("sync").onclick = async () => {
    $("sync").disabled = true;
    await flush(MANUAL_GAP);
    renderShared();
  };

  const pickBang = (t) => {
    const q = $("search");
    q.value = withBang(q.value, q.selectionStart, t);
    $("bangs").hidePopover();
    $("suggest").replaceChildren();
    q.focus();
  };
  const span = (text) =>
    Object.assign(document.createElement("span"), { textContent: text });
  const bangRows = (hits) =>
    hits.map(([t, label]) => {
      const b = Object.assign(document.createElement("button"), {
        type: "button",
        onclick: () => pickBang(t),
      });
      b.append(span("!" + t), " ", span(label));
      return b;
    });

  const renderBangs = async () => {
    const [known, names] = await loadFinder();
    if (!known)
      return void ($("bang-list").textContent = "Couldn't load the bang list.");
    $("bang-list").replaceChildren(
      ...bangRows(find($("bang-filter").value, known, names)),
    );
  };
  $("bang-filter").oninput = renderBangs;
  // NOTE: braces matter: a handler property returning false cancels the keypress
  $("bang-filter").onkeydown = (e) => {
    if (e.key === "Enter") $("bang-list").querySelector("button")?.click();
  };
  $("bangs").ontoggle = (e) => {
    if (e.newState !== "open") return;
    $("bang-filter").focus();
    renderBangs();
  };
  // NOTE: matches for the bang being typed, else the one row the query will use
  $("search").oninput = async () => {
    const [known, names] = $("search").value.includes("!")
      ? await loadFinder()
      : [];
    // NOTE: read again: the box may have changed while the list loaded
    const v = $("search").value;
    const typing = typedBang(v, $("search").selectionStart);
    const word = typing || (known && parse(v, known)?.bang);
    $("suggest").replaceChildren(
      ...(known && word
        ? bangRows(find(word, known, names, typing ? 8 : 1))
        : []),
    );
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
  cog.ontoggle = () => cog.open && renderUpdate();
  document.addEventListener("click", (e) => {
    if (!cog.contains(e.target)) cog.open = false;
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      cog.open = false;
      $("suggest").replaceChildren();
    }
    if (e.key === "/" && !e.target.matches("input, select, textarea")) {
      e.preventDefault();
      cog.open = false;
      $("search").focus();
      $("search").select();
    }
  });

  // NOTE: not `autofocus`, which lays out before the CSS in Firefox; `load` waits for it
  const focus = () => $("search").focus();
  if (document.readyState === "complete") focus();
  else addEventListener("load", focus, { once: true });

  // NOTE: a page opened in a background tab only paints once it is looked at
  if (
    s.shareSearches &&
    !new URLSearchParams(location.search).has("q") &&
    document.visibilityState === "visible"
  ) {
    const ready = performance.now();
    new PerformanceObserver((list, observer) => {
      const paint = list.getEntriesByName("first-contentful-paint")[0];
      if (!paint) return;
      observer.disconnect();
      if (s.shareSearches)
        update((t) =>
          add(t, { type: "render", ms: { ready, paint: paint.startTime } }),
        );
    }).observe({ type: "paint", buffered: true });
  }
};
if (!document.documentElement.hidden) home();
else addEventListener("tinysearch:home", home, { once: true });
