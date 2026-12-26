import { test } from "node:test";
import assert from "node:assert/strict";
import { resolve, parse, find, typedBang, withBang } from "./src/bang.js";

const bangs = {
  g: "https://www.google.com/search?q={{{s}}}",
  ddg: "https://duckduckgo.com/?q={{{s}}}",
  gh: "https://github.com/search?q={{{s}}}",
};

test("bang at start, end, any case", () => {
  assert.equal(
    resolve("!g foo bar", bangs),
    "https://www.google.com/search?q=foo%20bar",
  );
  assert.equal(
    resolve("foo bar !G", bangs),
    "https://www.google.com/search?q=foo%20bar",
  );
});
test("bare bang goes to homepage", () =>
  assert.equal(resolve("!gh", bangs), "https://github.com"));
test("bare maps bang goes to the maps homepage", () => {
  const b = {
    ...bangs,
    maps: "https://www.google.com/maps?q={{{s}}}",
    gm: "https://google.com/maps/place/{{{s}}}",
  };
  assert.equal(resolve("!maps", b), "https://www.google.com/maps");
  assert.equal(resolve("!gm", b), "https://google.com/maps");
  assert.equal(
    resolve("!maps berlin", b),
    "https://www.google.com/maps?q=berlin",
  );
});
test("bare bang for a service on a search engine's domain", () => {
  const home = (x) => resolve("!x", { x });
  const g = "https://www.google.com";
  assert.equal(home(`${g}/search?q={{{s}}}&tbs=imgo:1&udm=2`), `${g}/imghp`);
  assert.equal(home(`${g}/search?tbm=isch&q={{{s}}}`), `${g}/imghp`);
  assert.equal(home(`${g}/flights/#search;t={{{s}}}`), `${g}/flights`);
  assert.equal(home(`${g}/search?udm=28&q={{{s}}}`), `${g}/shopping`);
  assert.equal(
    home(`${g}/search?tbm=nws&q={{{s}}}`),
    "https://news.google.com",
  );
  assert.equal(home(`${g}/search?q={{{s}}}&udm=14`), g);
  assert.equal(
    home("https://www.bing.com/images/search?q={{{s}}}"),
    "https://www.bing.com/images",
  );
  assert.equal(
    home("https://example.com/news?q={{{s}}}"),
    "https://example.com",
  );
});
test("bare bang with the query as a subdomain", () =>
  assert.equal(
    resolve("!rtfd", { rtfd: "http://{{{s}}}.rtfd.io/" }),
    "http://rtfd.io",
  ));
test("built-in object keys are not bangs", () => {
  assert.equal(
    resolve("!constructor x", bangs),
    "https://duckduckgo.com/?q=!constructor%20x",
  );
  assert.equal(
    resolve("x", bangs, "constructor"),
    "https://duckduckgo.com/?q=x",
  );
});
test("no / unknown bang uses default", () => {
  assert.equal(
    resolve("a&b", bangs, "g"),
    "https://www.google.com/search?q=a%26b",
  );
  assert.equal(
    resolve("!nope x", bangs, "!gh"),
    "https://github.com/search?q=!nope%20x",
  );
  assert.equal(resolve("x", bangs, "missing"), "https://duckduckgo.com/?q=x");
});
test("mid-word ! is not a bang", () =>
  assert.equal(resolve("hi!g", bangs), "https://duckduckgo.com/?q=hi!g"));
test("parse only reports known bangs", () => {
  assert.deepEqual(parse("foo !GH bar", bangs), {
    bang: "gh",
    rest: "foo bar",
  });
  assert.equal(parse("!nope x", bangs), null);
});
test("find ranks exact trigger, then prefix, then site", () => {
  const b = {
    ...bangs,
    github: "https://github.com/?q={{{s}}}",
    gl: "https://gitlab.com/?q={{{s}}}",
  };
  assert.deepEqual(find("!GH", b), [["gh", "github.com"]]);
  assert.deepEqual(
    find("git", b).map(([t]) => t),
    ["github", "gh", "gl"],
  );
  assert.equal(find("", b, undefined, 2).length, 2);
});
test("find labels and matches bang names", () => {
  const names = { gi: "Google Images", g: "www.google.com" };
  const b = { ...bangs, gi: "https://www.google.com/search?q={{{s}}}&udm=2" };
  assert.deepEqual(find("images", b, names), [
    ["gi", "Google Images · www.google.com"],
  ]);
  assert.deepEqual(find("!g", b, names)[0], ["g", "www.google.com"]);
  assert.deepEqual(find("gh", b, null), [["gh", "github.com"]]);
});
test("typedBang only sees the bang right before the caret", () => {
  assert.equal(typedBang("cats !gen", 9), "gen");
  assert.equal(typedBang("!", 1), "");
  assert.equal(typedBang("!g cats", 7), undefined);
});
test("withBang swaps the typed bang, else the query's, else prepends", () => {
  assert.equal(withBang("!gen linux", 4, "gentoo"), "!gentoo linux");
  assert.equal(withBang("!", 1, "gi"), "!gi ");
  assert.equal(withBang("!g cats", 7, "gi"), "!gi cats");
  assert.equal(withBang("!g cats", 7, "g"), "!g cats");
  assert.equal(withBang("cats", 4, "gi"), "!gi cats");
});
