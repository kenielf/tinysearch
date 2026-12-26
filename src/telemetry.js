const MAX = 1000;
const round = (n) => Math.round(n * 10) / 10;

export function read() {
  try {
    return JSON.parse(localStorage.getItem("telemetry"));
  } catch {
    return null;
  }
}

export function update(fn) {
  try {
    const t = { events: [], ...read() };
    fn(t);
    localStorage.setItem("telemetry", JSON.stringify(t));
  } catch {}
}

export function trim(events, max = MAX) {
  const cut = Math.max(0, events.length - max);
  return {
    events: events.slice(cut),
    dropped: events.slice(0, cut).filter((e) => e.bang).length,
  };
}

export function add(t, { ms, ...entry }) {
  const rounded = Object.entries(ms).map(([k, v]) => [k, round(v)]);
  t.events.push({
    at: new Date().toISOString(),
    ...entry,
    ms: Object.fromEntries(rounded),
  });
  const { events, dropped } = trim(t.events);
  t.events = events;
  if (dropped) t.dropped = (t.dropped || 0) + dropped;
}

// NOTE: the first stamp is only a baseline: that refresh may predate the opt-in
export function addRefresh(t, headers) {
  const fetched = Number(headers.get("sw-fetched"));
  if (!fetched || fetched === t.refreshed) return;
  const took = headers.get("sw-took");
  if (t.refreshed)
    add(t, {
      type: "refresh",
      at: new Date(fetched).toISOString(),
      ms: {
        ...(took != null && { took: Number(took) }),
        gap: fetched - t.refreshed,
      },
    });
  t.refreshed = fetched;
}

export function payload(t, version) {
  const event = (name, timestamp, attributes) => ({
    name,
    domain: "tinysearch",
    timestamp,
    attributes,
  });
  return {
    meta: { app: { name: "tinysearch", version } },
    events: [
      ...t.events
        .filter((e) => e.bang)
        .map(({ bang, at }) => event("redirect", at, { bang, searchTime: at })),
      ...(t.dropped
        ? [
            event("redirects_dropped", new Date().toISOString(), {
              count: String(t.dropped),
            }),
          ]
        : []),
    ],
    measurements: t.events
      .filter((e) => e.ms)
      .map(({ type, at, ms }) => ({
        type: type ?? "resolve",
        timestamp: at,
        values: ms,
      })),
  };
}

export function describe({ bang, type, ms }) {
  const span = (v) => (v >= 36e5 ? `${round(v / 36e5)} h` : `${v} ms`);
  const times = Object.entries(ms ?? {}).map(([k, v]) => `${k} ${span(v)}`);
  return [bang ?? `[${type}]`, times.join(", ")].filter(Boolean).join("  ");
}
