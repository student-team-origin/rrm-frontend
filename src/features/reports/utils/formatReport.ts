const PERCENT_FORMAT = new Intl.NumberFormat('ro-RO', {
  style: 'percent',
  maximumFractionDigits: 0,
});
const NUMBER_FORMAT = new Intl.NumberFormat('ro-RO', { maximumFractionDigits: 1 });

/** O rată între 0 și 1, ca procent: `0.68` → „68 %”. */
export function formatRate(rate: number): string {
  return PERCENT_FORMAT.format(rate);
}

/** Un număr (ore, procent) cu cel mult o zecimală, în formatul românesc: `32.5` → „32,5”. */
export function formatNumber(value: number): string {
  return NUMBER_FORMAT.format(value);
}

/** Săptămâna ISO din API, scurtă pentru axă: `2026-W44` → „S44”. */
export function formatWeek(week: string): string {
  const match = /^\d{4}-W(\d{2})$/.exec(week);
  return match ? `S${Number(match[1])}` : week;
}
