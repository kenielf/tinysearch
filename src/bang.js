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
