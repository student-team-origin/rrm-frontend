import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useChartStyle } from '../hooks/useChartStyle';
import { ChartCard } from './ChartCard';

/** Înălțimea unui rând, în pixeli. */
const ROW_HEIGHT = 40;

export type HorizontalBarChartProps = {
  title: string;
  /** Numele coloanelor din tabelul accesibil: categoria și valoarea. */
  columns: [string, string];
  data: { label: string; value: number }[];
  formatValue: (value: number) => string;
  /** Limita axei valorilor (ex. 100 pentru procente); implicit, cea mai mare valoare. */
  maxValue?: number;
};

/**
 * Bare orizontale cu valoarea la capăt, pentru puține categorii cu nume lungi (laboratoare,
 * resurse), cu tooltip la hover.
 */
export function HorizontalBarChart({
  title,
  columns,
  data,
  formatValue,
  maxValue,
}: HorizontalBarChartProps) {
  const style = useChartStyle();
  return (
    <ChartCard
      title={title}
      table={{ columns, rows: data.map((item) => [item.label, formatValue(item.value)]) }}
    >
      <ResponsiveContainer width="100%" height={Math.max(data.length, 1) * ROW_HEIGHT + 8}>
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 56, bottom: 0, left: 0 }}>
          <XAxis type="number" hide domain={[0, maxValue ?? 'dataMax']} />
          <YAxis
            type="category"
            dataKey="label"
            width={150}
            tickLine={false}
            axisLine={false}
            tick={style.label}
          />
          <Tooltip
            cursor={style.cursor}
            formatter={(value) => [formatValue(Number(value)), columns[1]]}
          />
          <Bar dataKey="value" fill={style.bar} radius={[0, 4, 4, 0]} barSize={20}>
            <LabelList
              dataKey="value"
              position="right"
              formatter={(value: number) => formatValue(value)}
              style={style.tick}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
