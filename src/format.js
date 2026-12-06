export const money = (n) =>
  `${n < 0 ? "-" : ""}$${Math.abs(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const signedMoney = (n) => `${n > 0 ? "+" : ""}${money(n)}`;

export const entryAmount = (t) => `${t.type === "income" ? "+" : "-"}${money(t.amount)}`;

const formatUTC = (date, options) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString(undefined, { ...options, timeZone: "UTC" });

export const dayParts = (date) => ({
  day: formatUTC(date, { day: "numeric" }),
  monthYear: `${formatUTC(date, { month: "short" })}, ${formatUTC(date, { year: "numeric" })}`,
  full: formatUTC(date, { weekday: "long", month: "long", day: "numeric", year: "numeric" }),
});

export const formatShort = (date) => formatUTC(date, { month: "short", day: "numeric" });
