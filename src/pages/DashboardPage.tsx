import { useState } from 'react';
import { summaryApi } from '../api';
import { CategoryChart } from '../components/CategoryChart';
import { ErrorMessage } from '../components/ErrorMessage';
import { MonthPicker } from '../components/MonthPicker';
import { StatTile } from '../components/StatTile';
import { TrendChart } from '../components/TrendChart';
import { useAsync } from '../hooks/useAsync';
import { currentMonth } from '../utils/dates';

export function DashboardPage() {
  const [month, setMonth] = useState(currentMonth);
  const { data, error, loading, reload } = useAsync(
    () => Promise.all([summaryApi.monthly(month), summaryApi.trend(month)]),
    [month],
  );
  const [summary, trend] = data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Dashboard</h1>
        <MonthPicker month={month} onChange={setMonth} />
      </div>

      {error && <ErrorMessage message={error} onRetry={reload} />}
      {!data && loading && <p className="text-muted">Loading…</p>}

      {summary && trend && (
        <div className={`space-y-6 ${loading ? 'opacity-60' : ''}`} aria-busy={loading}>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatTile label="Income" amount={summary.income} />
            <StatTile label="Expenses" amount={summary.expenses} />
            <StatTile label="Balance" amount={summary.balance} />
          </div>
          <div className="grid items-start gap-4 lg:grid-cols-2">
            <section className="card min-w-0">
              <h2 className="mb-4 font-semibold">Expenses by category</h2>
              <CategoryChart
                categories={summary.byCategory.filter(({ type }) => type === 'expense')}
              />
            </section>
            <section className="card min-w-0">
              <h2 className="mb-4 font-semibold">Last 6 months</h2>
              <TrendChart points={trend} />
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
