import dayjs from 'dayjs';
import { useCallback, useMemo, useState } from 'react';
import type { ReportFilters } from '../types';

/** Perioada implicită: ultimele 12 săptămâni, inclusiv ziua de azi. */
export const DEFAULT_PERIOD_DAYS = 84;

/** Perioada maximă acceptată de backend (TO-48): un an. */
export const MAX_PERIOD_DAYS = 366;

const DATE_FORMAT = 'YYYY-MM-DD';

/** Filtrele implicite, calculate față de ziua de azi. */
export function defaultReportFilters(today = dayjs()): ReportFilters {
  return {
    from: today.subtract(DEFAULT_PERIOD_DAYS - 1, 'day').format(DATE_FORMAT),
    to: today.format(DATE_FORMAT),
  };
}

/** Mesajul pentru o perioadă pe care backend-ul ar refuza-o, sau `undefined` dacă e validă. */
export function periodError({ from, to }: ReportFilters): string | undefined {
  if (!from || !to) {
    return 'Alege începutul și sfârșitul perioadei.';
  }
  if (dayjs(to).isBefore(dayjs(from))) {
    return 'Sfârșitul perioadei nu poate fi înainte de început.';
  }
  if (dayjs(to).diff(dayjs(from), 'day') >= MAX_PERIOD_DAYS) {
    return 'Perioada poate avea cel mult un an.';
  }
  return undefined;
}

/**
 * Starea filtrelor din pagina Rapoarte. Fiecare schimbare produce imediat filtre noi, deci
 * graficele se actualizează fără buton de aplicare.
 */
export function useReportFilters() {
  const [filters, setFilters] = useState<ReportFilters>(() => defaultReportFilters());

  const setFilter = useCallback(
    <K extends keyof ReportFilters>(key: K, value: ReportFilters[K]) =>
      setFilters((current) => ({ ...current, [key]: value })),
    [],
  );
  const reset = useCallback(() => setFilters(defaultReportFilters()), []);
  const error = useMemo(() => periodError(filters), [filters]);
  const defaults = defaultReportFilters();
  const isDefault =
    filters.from === defaults.from &&
    filters.to === defaults.to &&
    filters.laboratorId === undefined &&
    filters.grantId === undefined;

  return { filters, error, isDefault, setFilter, reset };
}
