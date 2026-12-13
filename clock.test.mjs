import { test } from "node:test";
import assert from "node:assert/strict";
import { formatTime } from "./src/clock.js";

const d = new Date(2026, 11, 9, 7, 5, 3); // Wed 9 Dec 2026, 07:05:03
const pm = new Date(2026, 0, 1, 0, 30, 0); // midnight edge

test("24h and 12h", () => {
  assert.equal(formatTime(d, "HH:mm:ss"), "07:05:03");
  assert.equal(formatTime(d, "H:mm"), "7:05");
  assert.equal(formatTime(d, "h:mm A"), "7:05 AM");
  assert.equal(formatTime(pm, "hh:mm a"), "12:30 am");
  assert.equal(formatTime(new Date(2026, 0, 1, 13, 0), "h A"), "1 PM");
});
test("dates and names", () => {
  assert.equal(formatTime(d, "YYYY/DD"), "2026/09");
  assert.equal(formatTime(d, "YYYY-MM-DDTHH:mm:ss"), "2026-12-09T07:05:03");
  assert.equal(formatTime(d, "ddd D MMM", "en-US"), "Wed 9 Dec");
  assert.equal(formatTime(d, "dddd, D MMMM", "en-US"), "Wednesday, 9 December");
});
test("bracketed text is literal", () =>
  assert.equal(formatTime(d, "[at] HH[h]"), "at 07h"));
