import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { TrendPoint } from '../api/types';
import { formatCompactMoney, formatMoney, formatMonth, formatShortMonth } from '../utils/format';

const SERIES = [
  { key: 'income', label: 'Income', color: 'var(--series-income)' },
  { key: 'expenses', label: 'Expenses', color: 'var(--series-expense)' },
] as const;

const tick = { fill: 'var(--muted)', fontSize: 12 };

export function TrendChart({ points }: { points: TrendPoint[] }) {
  return (
    <>
      <ul className="mb-3 flex gap-4 text-sm text-muted">
        {SERIES.map(({ key, label, color }) => (
          <li key={key} className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm" style={{ background: color }} />
            {label}
          </li>
        ))}
      </ul>

      <div className="h-64" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={points} barGap={2} accessibilityLayer={false} margin={{ top: 4, right: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--line)" />
            <XAxis
              dataKey="month"
              tickFormatter={formatShortMonth}
              tick={tick}
              tickLine={false}
              axisLine={{ stroke: 'var(--control)' }}
            />
            <YAxis
              tickFormatter={formatCompactMoney}
              tick={tick}
              tickLine={false}
              axisLine={false}
              width={56}
            />
            <Tooltip
              cursor={{ fill: 'var(--line)', opacity: 0.5 }}
              labelFormatter={(month) => formatMonth(String(month))}
              formatter={(value) => formatMoney(Number(value))}
              contentStyle={{
                background: 'var(--surface)',
                border: '1px solid var(--line)',
                borderRadius: 6,
                fontSize: 13,
              }}
              labelStyle={{ color: 'var(--ink)', fontWeight: 600 }}
              itemStyle={{ color: 'var(--ink)' }}
            />
            {SERIES.map(({ key, label, color }) => (
              <Bar
                key={key}
                dataKey={key}
                name={label}
                fill={color}
                maxBarSize={24}
                radius={[4, 4, 0, 0]}
                isAnimationActive={false}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>

      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-muted">View as table</summary>
        <table className="mt-2 w-full">
          <thead>
            <tr className="border-b border-line text-left text-muted">
              <th className="py-1 font-medium">Month</th>
              <th className="py-1 text-right font-medium">Income</th>
              <th className="py-1 text-right font-medium">Expenses</th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {points.map(({ month, income, expenses }) => (
              <tr key={month}>
                <td className="py-1">{formatMonth(month)}</td>
                <td className="py-1 text-right">{formatMoney(income)}</td>
                <td className="py-1 text-right">{formatMoney(expenses)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  );
}
