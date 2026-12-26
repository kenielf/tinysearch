import { test } from "node:test";
import assert from "node:assert/strict";
import {
  add,
  addRefresh,
  describe,
  payload,
  trim,
} from "./src/telemetry.js";

const at = "2026-12-26T10:00:00.000Z";
const stamp = (fetched, took) =>
  new Headers({ "sw-fetched": fetched, ...(took && { "sw-took": took }) });

test("add rounds timings", () => {
  const t = { events: [] };
  add(t, { bang: "gh", at, ms: { total: 41.2678 } });
  assert.deepEqual(t.events, [{ bang: "gh", at, ms: { total: 41.3 } }]);
});
test("trim keeps the newest and only counts searches as dropped", () => {
  const events = [{ bang: "a" }, { type: "render" }, { bang: "b" }];
  assert.deepEqual(trim(events, 1), { events: [{ bang: "b" }], dropped: 1 });
  assert.deepEqual(trim(events, 3), { events, dropped: 0 });
});
test("addRefresh records each refresh once, after a baseline", () => {
  const t = { events: [] };
  addRefresh(t, new Headers());
  addRefresh(t, stamp(1000, 5));
  assert.equal(t.events.length, 0);
  addRefresh(t, stamp(7201000, 80));
  addRefresh(t, stamp(7201000, 80));
  assert.deepEqual(t.events, [
    {
      type: "refresh",
      at: new Date(7201000).toISOString(),
      ms: { took: 80, gap: 7200000 },
    },
  ]);
  assert.equal(describe(t.events[0]), "[refresh]  took 80 ms, gap 2 h");
});
test("payload splits searches from timings", () => {
  const p = payload(
    {
      events: [
        { bang: "old", at },
        { bang: "gh", at, ms: { total: 40 } },
        { type: "render", at, ms: { paint: 90 } },
      ],
      dropped: 2,
    },
    "v",
  );
  assert.deepEqual(
    p.events.map((e) => e.attributes.bang ?? e.attributes.count),
    ["old", "gh", "2"],
  );
  assert.deepEqual(p.measurements, [
    { type: "resolve", timestamp: at, values: { total: 40 } },
    { type: "render", timestamp: at, values: { paint: 90 } },
  ]);
});
