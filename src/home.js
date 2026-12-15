import { formatTime, CLOCK_PRESETS } from "./clock.js";
import { find } from "./bang.js";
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

  // NOTE: the bang list (900 KB) and its names are only loaded when needed
  const loaded = {};
  const load = (file) =>
    (loaded[file] ??= fetch(file)
      .then((r) => r.json())
      .catch(() => null));
  // names only label the finder's rows, so the finder works without them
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
  if (!s.shareSearches) forgetSearches(); // also clears counts from before opt-in covered times

  // NOTE: Faro events, at most every three hours; searches are kept until a send succeeds
  // shortcut: a redirect in another tab during the send is lost when the list resets;
  // fine for rough usage numbers.
  const SYNC_GAP = 3e5; // Five minutes
  async function flush(gap = 108e5) {
    let t = null;
    try {
      t = JSON.parse(localStorage.getItem("telemetry"));
    } catch {}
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
      body: JSON.stringify({
        meta: { app: { name: "tinysearch", version } },
        events: [
          ...t.events.map(({ bang, at }) => ({
            name: "redirect",
            domain: "tinysearch",
            timestamp: at,
            attributes: { bang, searchTime: at },
          })),
          ...(t.dropped
            ? [
                {
                  name: "redirects_dropped",
                  domain: "tinysearch",
                  timestamp: new Date().toISOString(),
                  attributes: { count: String(t.dropped) },
                },
              ]
            : []),
        ],
      }),
    }).catch(() => null);
    if (!r?.ok) return;
    // history of sends, newest first, capped at 1000 searches in total;
    // older searches fall off and are only counted in `forgotten`
    const history = [
      { sent: Date.now(), events: t.events, dropped: t.dropped || 0 },
      ...(t.history ?? []),
    ];
    let forgotten = t.forgotten || 0;
    let room = 1000;
    for (let i = 0; i < history.length; i++) {
      const h = history[i];
      if (h.events.length > room) {
        const cut = h.events.length - room;
        h.events = h.events.slice(cut); // keep the newest of that send
        h.dropped += cut;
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
        JSON.stringify({ sent: Date.now(), events: [], history, forgotten }),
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

  const renderShared = () => {
    let t = null;
    try {
      t = JSON.parse(localStorage.getItem("telemetry"));
    } catch {}
    const when = (t) => formatTime(new Date(t), "YYYY-MM-DDTHH:mm:ss");
    const list = (events, dropped) =>
      [
        ...(events ?? [])
          .map(({ bang, at }) => `${when(at)}  ${bang}`)
          .reverse(),
        ...(dropped ? [`+ ${dropped} older searches (count only)`] : []),
      ].join("\n");
    $("pending").textContent = s.shareSearches
      ? list(t?.events, t?.dropped) || "Nothing yet."
      : "Nothing: sharing is off.";
    $("previous").textContent =
      [
        ...(t?.history ?? []).map(
          (h) =>
            `Sent ${when(h.sent)}\n${list(h.events, h.dropped)}`,
        ),
        ...(t?.forgotten
          ? [`+ ${t.forgotten} earlier sent searches no longer kept`]
          : []),
      ].join("\n\n") || "Nothing recorded.";
    // shortcut: the wait doesn't count down while open; reopening refreshes it
    const wait = Math.ceil((SYNC_GAP - Date.now() + (t?.sent || 0)) / 6e4);
    $("sync").disabled = !s.shareSearches || !t?.events?.length || wait > 0;
    $("sync").textContent = wait > 0 ? `Send now (in ${wait} min)` : "Send now";
  };
  $("shared").ontoggle = (e) => e.newState === "open" && renderShared();
  $("sync").onclick = async () => {
    $("sync").disabled = true;
    await flush(SYNC_GAP);
    renderShared();
  };

  // the "!word" just before the caret in the search box, if one is being typed
  const typedBang = () =>
    $("search")
      .value.slice(0, $("search").selectionStart)
      .match(/(?:^|\s)!(\S*)$/);
  // swaps the bang being typed for "!t ", or puts "!t " in front of the query
  const pickBang = (t) => {
    const q = $("search"),
      at = q.selectionStart,
      m = typedBang();
    q.value = m
      ? q.value.slice(0, at - m[1].length) +
        t +
        " " +
        q.value.slice(at).trimStart()
      : `!${t} ${q.value}`;
    $("bangs").hidePopover();
    $("suggest").replaceChildren();
    q.focus();
  };
  const span = (text) =>
    Object.assign(document.createElement("span"), { textContent: text });
  const bangRows = (hits) =>
    hits.map(([t, host]) => {
      const b = Object.assign(document.createElement("button"), {
        type: "button",
        onclick: () => pickBang(t),
      });
      b.append(span("!" + t), " ", span(host));
      return b;
    });

  // bang finder (the ! button)
  const renderBangs = async () => {
    const [known, names] = await loadFinder();
    if (!known)
      return void ($("bang-list").textContent = "Couldn't load the bang list.");
    $("bang-list").replaceChildren(
      ...bangRows(find($("bang-filter").value, known, names)),
    );
  };
  $("bang-filter").oninput = renderBangs;
  // braces matter: a handler property returning false cancels the keypress
  $("bang-filter").onkeydown = (e) => {
    if (e.key === "Enter") $("bang-list").querySelector("button")?.click();
  };
  $("bangs").ontoggle = (e) => {
    if (e.newState !== "open") return;
    $("bang-filter").focus();
    renderBangs();
  };
  // suggestions under the search box while a bang is typed: an exact match comes first
  $("search").oninput = async () => {
    const [known, names] = typedBang()?.[1] ? await loadFinder() : [];
    const q = typedBang()?.[1]; // read again: the box may have changed while the list loaded
    $("suggest").replaceChildren(
      ...(known && q ? bangRows(find(q, known, names, 8)) : []),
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

  // instead of `autofocus`, which makes Firefox lay out before the CSS arrives
  // (unstyled flash on a cold load); `load` waits for the stylesheet
  const focus = () => $("search").focus();
  if (document.readyState === "complete") focus();
  else addEventListener("load", focus, { once: true });
};
if (!document.documentElement.hidden) home();
else addEventListener("tinysearch:home", home, { once: true });
