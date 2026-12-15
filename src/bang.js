export function parse(q, bangs) {
  const m = q.match(/(?:^|\s)!(\S+)/);
  const bang = m && m[1].toLowerCase();
  return bang && bangs[bang]
    ? { bang, rest: q.replace(m[0], "").trim() }
    : null;
}

export function resolve(q, bangs, def = "ddg") {
  const fill = (tpl, s) => tpl.replaceAll("{{{s}}}", encodeURIComponent(s));
  const b = parse(q, bangs);
  // NOTE: a bare bang ("!gh") goes to the site's homepage
  if (b)
    return b.rest ? fill(bangs[b.bang], b.rest) : new URL(bangs[b.bang]).origin;
  return fill(
    bangs[def.replace(/^!/, "").toLowerCase()] ?? bangs.ddg,
    q.trim(),
  );
}

export function find(q, bangs, names, max = 50) {
  q = q.trim().replace(/^!/, "").toLowerCase();
  const rank = (t) => (t === q ? 0 : t.startsWith(q) ? 1 : 2);
  return Object.entries(bangs)
    .map(([t, u]) => {
      const host = u.split("/")[2];
      const name = names?.[t]?.toLowerCase() ?? "";
      // NOTE: some names are just the site's URL or domain
      return [
        t,
        !name || name.includes(host) || host.includes(name)
          ? host
          : `${names[t]} · ${host}`,
      ];
    })
    .filter(([t, label]) => t.includes(q) || label.toLowerCase().includes(q))
    .sort((a, b) => rank(a[0]) - rank(b[0]) || a[0].length - b[0].length)
    .slice(0, max);
}

// NOTE: the "!word" right before the caret, if one is being typed
export const typedBang = (q, at) =>
  q.slice(0, at).match(/(?:^|\s)!(\S*)$/)?.[1];

// NOTE: !t replaces the bang being typed, else the query's bang, else goes in front
export function withBang(q, at, t) {
  const w = typedBang(q, at);
  if (w != null)
    return q.slice(0, at - w.length) + t + " " + q.slice(at).trimStart();
  return /(?:^|\s)!\S/.test(q)
    ? q.replace(/(^|\s)!\S+/, (_, pre) => `${pre}!${t}`)
    : `!${t} ${q}`;
}
