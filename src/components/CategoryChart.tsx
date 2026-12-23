import type { CategoryTotal } from '../api/types';
import { formatMoney } from '../utils/format';

/** Horizontal bars, largest first. Every value is labelled, so no axis is needed. */
export function CategoryChart({ categories }: { categories: CategoryTotal[] }) {
  if (categories.length === 0) {
    return <p className="py-8 text-center text-sm text-muted">No expenses this month.</p>;
  }

  const largest = Math.max(...categories.map((category) => category.total));
  const sum = categories.reduce((total, category) => total + category.total, 0);

  return (
    <ul className="space-y-3">
      {categories.map(({ categoryId, name, total, count }) => (
        <li
          key={categoryId}
          title={`${Math.round((total / sum) * 100)}% of expenses, ${count} transaction${count === 1 ? '' : 's'}`}
        >
          <div className="flex justify-between gap-4 text-sm">
            <span className="min-w-0 truncate">{name}</span>
            <span className="tabular-nums">{formatMoney(total)}</span>
          </div>
          <div
            className="mt-1 h-2.5 min-w-0.5 rounded-r bg-expense"
            style={{ width: `${(total / largest) * 100}%` }}
          />
        </li>
      ))}
    </ul>
  );
}
