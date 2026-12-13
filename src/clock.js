export function formatTime(d, fmt, locale) {
  const name = (opts) => d.toLocaleString(locale, opts);
  const pad = (n) => String(n).padStart(2, "0");
  const h = d.getHours(),
    h12 = h % 12 || 12;
  const t = {
    YYYY: d.getFullYear(),
    MMMM: name({ month: "long" }),
    MMM: name({ month: "short" }),
    MM: pad(d.getMonth() + 1),
    DD: pad(d.getDate()),
    D: d.getDate(),
    dddd: name({ weekday: "long" }),
    ddd: name({ weekday: "short" }),
    HH: pad(h),
    H: h,
    hh: pad(h12),
    h: h12,
    mm: pad(d.getMinutes()),
    ss: pad(d.getSeconds()),
    A: h < 12 ? "AM" : "PM",
    a: h < 12 ? "am" : "pm",
  };
  return fmt.replace(
    /\[([^\]]*)]|YYYY|MMMM|MMM|MM|DD|D|dddd|ddd|HH|H|hh|h|mm|ss|A|a/g,
    (m, lit) => lit ?? t[m],
  );
}

export const CLOCK_PRESETS = { "24h": "HH:mm", "12h": "h:mm A" };
