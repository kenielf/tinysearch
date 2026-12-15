export function parse(q, bangs) {
  const m = q.match(/(?:^|\s)!(\S+)/);
  const bang = m && m[1].toLowerCase();
  return bang && bangs[bang]
    ? { bang, rest: q.replace(m[0], "").trim() }
    : null;
}

// Turns a query into a redirect URL.
export function resolve(q, bangs, def = "ddg") {
  const fill = (tpl, s) => tpl.replaceAll("{{{s}}}", encodeURIComponent(s));
  const b = parse(q, bangs);
  if (b)
    return b.rest ? fill(bangs[b.bang], b.rest) : new URL(bangs[b.bang]).origin; // bare "!gh" -> site homepage
  return fill(
    bangs[def.replace(/^!/, "").toLowerCase()] ?? bangs.ddg,
    q.trim(),
  );
}

// Bangs whose trigger or site matches q, as [trigger, host]: exact trigger first, then prefixes.
export function find(q, bangs, max = 50) {
  q = q.trim().replace(/^!/, "").toLowerCase();
  const rank = (t) => (t === q ? 0 : t.startsWith(q) ? 1 : 2);
  return Object.entries(bangs)
    .map(([t, u]) => [t, u.split("/")[2]])
    .filter(([t, host]) => t.includes(q) || host.includes(q))
    .sort((a, b) => rank(a[0]) - rank(b[0]) || a[0].length - b[0].length)
    .slice(0, max);
}
