import { formatHours } from '../../reservations/utils/formatHours';
import type { UsageReport } from '../types';
import { HorizontalBarChart } from './HorizontalBarChart';

export type TopResourcesChartProps = { report: UsageReport };

/** Primele 5 resurse după orele rezervate. */
export function TopResourcesChart({ report }: TopResourcesChartProps) {
  return (
    <HorizontalBarChart
      title="Top resurse"
      columns={['Resursă', 'Ore rezervate']}
      data={(report.topResurse ?? []).map((item) => ({
        label: item.resursa ?? '—',
        value: item.ore ?? 0,
      }))}
      formatValue={formatHours}
    />
  );
}
