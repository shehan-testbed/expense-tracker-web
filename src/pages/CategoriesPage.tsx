import { useState, type FormEvent } from 'react';
import { categoriesApi } from '../api';
import type { Category, TransactionType } from '../api/types';
import { ErrorMessage } from '../components/ErrorMessage';
import { toMessage, useAsync } from '../hooks/useAsync';

const GROUPS: { type: TransactionType; title: string }[] = [
  { type: 'expense', title: 'Expense categories' },
  { type: 'income', title: 'Income categories' },
];

export function CategoriesPage() {
  const { data, error, loading, reload } = useAsync(() => categoriesApi.list(), []);
  const [name, setName] = useState('');
  const [type, setType] = useState<TransactionType>('expense');
  const [actionError, setActionError] = useState<string>();

  /** Runs a change, then refreshes the list. Returns whether it succeeded. */
  async function run(action: () => Promise<unknown>): Promise<boolean> {
    setActionError(undefined);
    try {
      await action();
      reload();
      return true;
    } catch (cause) {
      setActionError(toMessage(cause));
      return false;
    }
  }

  async function handleCreate(event: FormEvent) {
    event.preventDefault();
    if (await run(() => categoriesApi.create({ name, type }))) setName('');
  }

  function handleRename(category: Category) {
    const newName = window.prompt('New name', category.name)?.trim();
    if (newName && newName !== category.name) {
      void run(() => categoriesApi.rename(category.id, newName));
    }
  }

  function handleDelete(category: Category) {
    if (window.confirm(`Delete "${category.name}"?`)) {
      void run(() => categoriesApi.remove(category.id));
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Categories</h1>

      <form onSubmit={handleCreate} className="card flex flex-wrap items-end gap-3">
        <label className="min-w-0 flex-1 basis-48 space-y-1 text-sm">
          <span>Name</span>
          <input
            className="field"
            required
            maxLength={50}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <label className="space-y-1 text-sm">
          <span>Type</span>
          <select
            className="field"
            value={type}
            onChange={(event) => setType(event.target.value as TransactionType)}
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </label>
        <button type="submit" className="btn-primary">
          Add category
        </button>
      </form>

      {actionError && <ErrorMessage message={actionError} />}
      {error && <ErrorMessage message={error} onRetry={reload} />}
      {!data && loading && <p className="text-muted">Loading…</p>}

      {data && (
        <div className="grid items-start gap-4 sm:grid-cols-2">
          {GROUPS.map((group) => (
            <section key={group.type} className="card">
              <h2 className="mb-2 font-semibold">{group.title}</h2>
              <ul className="divide-y divide-line">
                {data
                  .filter((category) => category.type === group.type)
                  .map((category) => (
                    <li key={category.id} className="flex items-center gap-2 py-2">
                      <span className="min-w-0 flex-1 truncate">{category.name}</span>
                      <button
                        type="button"
                        className="btn-link"
                        aria-label={`Rename ${category.name}`}
                        onClick={() => handleRename(category)}
                      >
                        Rename
                      </button>
                      <button
                        type="button"
                        className="btn-link text-danger"
                        aria-label={`Delete ${category.name}`}
                        onClick={() => handleDelete(category)}
                      >
                        Delete
                      </button>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
