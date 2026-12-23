import { useState } from 'react';
import { categoriesApi, transactionsApi } from '../api';
import type { Transaction, TransactionInput, TransactionType } from '../api/types';
import { ErrorMessage } from '../components/ErrorMessage';
import { MonthPicker } from '../components/MonthPicker';
import { TransactionForm } from '../components/TransactionForm';
import { toMessage, useAsync } from '../hooks/useAsync';
import { currentMonth, today } from '../utils/dates';
import { formatDate, formatMoney } from '../utils/format';

interface Filters {
  month: string;
  type: TransactionType | '';
  categoryId: string;
  page: number;
}

export function TransactionsPage() {
  const [filters, setFilters] = useState<Filters>(() => ({
    month: currentMonth(),
    type: '',
    categoryId: '',
    page: 1,
  }));
  // 'new' shows an empty form; a transaction shows the form filled in.
  const [editing, setEditing] = useState<Transaction | 'new' | null>(null);
  const [actionError, setActionError] = useState<string>();

  const categories = useAsync(() => categoriesApi.list(), []);
  const transactions = useAsync(() => transactionsApi.list(filters), [filters]);

  const categoryList = categories.data ?? [];
  const categoryNames = new Map(categoryList.map(({ id, name }) => [id, name]));
  const items = transactions.data?.data ?? [];
  const totalPages = transactions.data?.pagination.totalPages ?? 0;

  // Changing a filter always returns to the first page.
  const applyFilter = (change: Partial<Filters>) =>
    setFilters((previous) => ({ ...previous, page: 1, ...change }));

  async function save(input: TransactionInput) {
    if (editing && editing !== 'new') await transactionsApi.update(editing.id, input);
    else await transactionsApi.create(input);
    setEditing(null);
    transactions.reload();
  }

  async function remove(transaction: Transaction) {
    if (!window.confirm('Delete this transaction?')) return;
    setActionError(undefined);
    try {
      await transactionsApi.remove(transaction.id);
      if (editing !== 'new' && editing?.id === transaction.id) setEditing(null);
      // Step back when the last row of the last page was removed.
      if (items.length === 1 && filters.page > 1) applyFilter({ page: filters.page - 1 });
      else transactions.reload();
    } catch (cause) {
      setActionError(toMessage(cause));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Transactions</h1>
        <button
          type="button"
          className="btn-primary"
          disabled={!categories.data}
          onClick={() => setEditing('new')}
        >
          Add transaction
        </button>
      </div>

      {categories.error && <ErrorMessage message={categories.error} onRetry={categories.reload} />}
      {editing && (
        <TransactionForm
          key={editing === 'new' ? 'new' : editing.id}
          categories={categoryList}
          defaultDate={filters.month === currentMonth() ? today() : `${filters.month}-01`}
          transaction={editing === 'new' ? undefined : editing}
          onSubmit={save}
          onCancel={() => setEditing(null)}
        />
      )}

      <div className="flex flex-wrap items-center gap-3">
        <MonthPicker month={filters.month} onChange={(month) => applyFilter({ month })} />
        <select
          className="field sm:w-40"
          aria-label="Filter by type"
          value={filters.type}
          onChange={(event) =>
            applyFilter({ type: event.target.value as Filters['type'], categoryId: '' })
          }
        >
          <option value="">All types</option>
          <option value="expense">Expenses</option>
          <option value="income">Income</option>
        </select>
        <select
          className="field sm:w-48"
          aria-label="Filter by category"
          value={filters.categoryId}
          onChange={(event) => applyFilter({ categoryId: event.target.value })}
        >
          <option value="">All categories</option>
          {categoryList
            .filter((category) => !filters.type || category.type === filters.type)
            .map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
        </select>
      </div>

      {actionError && <ErrorMessage message={actionError} />}
      {transactions.error && (
        <ErrorMessage message={transactions.error} onRetry={transactions.reload} />
      )}
      {!transactions.data && transactions.loading && <p className="text-muted">Loading…</p>}

      {transactions.data && (
        <div className={`card ${transactions.loading ? 'opacity-60' : ''}`}>
          {items.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted">No transactions found.</p>
          ) : (
            <ul className="divide-y divide-line">
              {items.map((transaction) => {
                const category = categoryNames.get(transaction.categoryId) ?? '…';
                const label = transaction.description || category;
                return (
                  <li
                    key={transaction.id}
                    className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0 flex-1 basis-40">
                      <p className="truncate font-medium">{label}</p>
                      <p className="text-sm text-muted">
                        {formatDate(transaction.date)} · {category}
                      </p>
                    </div>
                    <span className="font-medium tabular-nums">
                      {transaction.type === 'income' ? '+' : '−'}
                      {formatMoney(transaction.amount)}
                    </span>
                    <span>
                      <button
                        type="button"
                        className="btn-link"
                        aria-label={`Edit ${label}`}
                        onClick={() => {
                          setEditing(transaction);
                          window.scrollTo({ top: 0 });
                        }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn-link text-danger"
                        aria-label={`Delete ${label}`}
                        onClick={() => remove(transaction)}
                      >
                        Delete
                      </button>
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 text-sm">
          <button
            type="button"
            className="btn"
            disabled={filters.page <= 1}
            onClick={() => applyFilter({ page: filters.page - 1 })}
          >
            Previous
          </button>
          <span>
            Page {filters.page} of {totalPages}
          </span>
          <button
            type="button"
            className="btn"
            disabled={filters.page >= totalPages}
            onClick={() => applyFilter({ page: filters.page + 1 })}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
