// NOTE: writes src/bangs.json, src/bang-names.json, src/version.js and src/config.json
const src = await fetch("https://duckduckgo.com/bang.js").then((r) => {
  if (!r.ok) throw new Error(`bang.js: HTTP ${r.status}`);
  return r.json();
});
const out = {};
const names = {};
// NOTE: some templates are DDG-relative ("/?q=..."), so resolve against duckduckgo.com
for (const b of src) {
  out[b.t.toLowerCase()] ??= new URL(
    b.u,
    "https://duckduckgo.com",
  ).href.replaceAll("%7B%7B%7Bs%7D%7D%7D", "{{{s}}}");
  names[b.t.toLowerCase()] ??= b.s;
}
const fs = await import("node:fs/promises");
await fs.writeFile(
  new URL("../src/bangs.json", import.meta.url),
  JSON.stringify(out),
);
await fs.writeFile(
  new URL("../src/bang-names.json", import.meta.url),
  JSON.stringify(names),
);
console.log(`bangs.json: ${Object.keys(out).length} bangs`);

// NOTE: Version = commit day + git commit (e.g. 2026-12-13.0b4e0f9)
const { execSync } = await import("node:child_process");
const git = (args) => {
  try {
    return execSync(`git ${args}`).toString().trim();
  } catch {}
};
const sha =
  process.env.GITHUB_SHA?.slice(0, 7) ?? git("rev-parse --short HEAD");
const day = git("log -1 --format=%cs") ?? new Date().toISOString().slice(0, 10);
const version = sha ? `${day}.${sha}` : "dev";
const { writeFile } = await import("node:fs/promises");
await writeFile(
  new URL("../src/version.js", import.meta.url),
  `self.VERSION = ${JSON.stringify(version)};\n`,
);
// NOTE: faroApiKey is optional and enables telemetry
await writeFile(
  new URL("../src/config.json", import.meta.url),
  JSON.stringify({ version, faroApiKey: process.env.FARO_API_KEY }),
);
console.log(`version: ${version}`);
