import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatHours } from '../../reservations/utils/formatHours';
import { useChartStyle } from '../hooks/useChartStyle';
import type { UsageReport } from '../types';
import { formatWeek } from '../utils/formatReport';
import { ChartCard } from './ChartCard';

/** Înălțimea graficului, în pixeli. */
const CHART_HEIGHT = 260;

export type WeeklyHoursChartProps = { report: UsageReport };

/** Orele rezervate în fiecare săptămână ISO din perioadă (bare verticale, cu tooltip). */
export function WeeklyHoursChart({ report }: WeeklyHoursChartProps) {
  const style = useChartStyle();
  const data = (report.orePeSaptamana ?? []).map((week) => ({
    label: formatWeek(week.saptamana ?? ''),
    ore: week.ore ?? 0,
  }));

  return (
    <ChartCard
      title="Ore rezervate pe săptămână"
      table={{
        columns: ['Săptămâna', 'Ore rezervate'],
        rows: data.map((week) => [week.label, formatHours(week.ore)]),
      }}
    >
      <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke={style.grid} />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={{ stroke: style.grid }}
            tick={style.tick}
          />
          <YAxis width={40} tickLine={false} axisLine={false} tick={style.tick} />
          <Tooltip
            cursor={style.cursor}
            formatter={(value) => [formatHours(Number(value)), 'Ore rezervate']}
            labelFormatter={(label) => `Săptămâna ${String(label)}`}
          />
          <Bar dataKey="ore" fill={style.bar} radius={[4, 4, 0, 0]} maxBarSize={32} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
