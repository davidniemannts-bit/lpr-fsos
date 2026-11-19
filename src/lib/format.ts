const TZ = "Europe/Berlin";

function fmt(iso: string, opts: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("de-DE", { timeZone: TZ, ...opts }).format(new Date(iso));
}

export const formatDayNumber = (iso: string) => fmt(iso, { day: "2-digit" });
export const formatMonthShort = (iso: string) =>
  fmt(iso, { month: "short" }).replace(".", "");
export const formatWeekdayTime = (iso: string) =>
  `${fmt(iso, { weekday: "short" })} · ${fmt(iso, { hour: "2-digit", minute: "2-digit" })} Uhr`;
export const formatDate = (iso: string) => fmt(iso, { day: "numeric", month: "long" });
export const formatDateTime = (iso: string) =>
  fmt(iso, { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
