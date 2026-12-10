import type { UsageReport } from '../types';
import { formatNumber } from '../utils/formatReport';
import { HorizontalBarChart } from './HorizontalBarChart';

export type LaboratoryShareChartProps = { report: UsageReport };

/** Ce procent din orele rezervate revine fiecărui laborator. */
export function LaboratoryShareChart({ report }: LaboratoryShareChartProps) {
  return (
    <HorizontalBarChart
      title="Distribuția pe laboratoare"
      columns={['Laborator', 'Procent din ore']}
      data={(report.distributieLaboratoare ?? []).map((item) => ({
        label: item.laborator ?? '—',
        value: item.procent ?? 0,
      }))}
      formatValue={(value) => `${formatNumber(value)} %`}
      maxValue={100}
    />
  );
}
