// Fetches DuckDuckGo's bang list and writes a compact { trigger: urlTemplate } map.
const src = await fetch("https://duckduckgo.com/bang.js").then((r) => {
  if (!r.ok) throw new Error(`bang.js: HTTP ${r.status}`);
  return r.json();
});
const out = {};
// some templates are DDG-relative ("/?q=..."), so resolve against duckduckgo.com
for (const b of src)
  out[b.t.toLowerCase()] ??= new URL(
    b.u,
    "https://duckduckgo.com",
  ).href.replaceAll("%7B%7B%7Bs%7D%7D%7D", "{{{s}}}");
await (
  await import("node:fs/promises")
).writeFile(new URL("../src/bangs.json", import.meta.url), JSON.stringify(out));
console.log(`bangs.json: ${Object.keys(out).length} bangs`);

// Version = git commit, so every deploy busts the service worker cache on its own
let version = process.env.GITHUB_SHA?.slice(0, 7);
try {
  version ??= (await import("node:child_process"))
    .execSync("git rev-parse --short HEAD")
    .toString()
    .trim();
} catch {}
version ??= "dev";
const { writeFile } = await import("node:fs/promises");
await writeFile(
  new URL("../src/version.js", import.meta.url),
  `self.VERSION = ${JSON.stringify(version)};\n`,
);
// faroApiKey is optional and enables telemetry
await writeFile(
  new URL("../src/config.json", import.meta.url),
  JSON.stringify({ version, faroApiKey: process.env.FARO_API_KEY }),
);
console.log(`version: ${version}`);
