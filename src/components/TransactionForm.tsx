import { useState, type FormEvent } from 'react';
import type { Category, Transaction, TransactionInput, TransactionType } from '../api/types';
import { toMessage } from '../hooks/useAsync';
import { ErrorMessage } from './ErrorMessage';

interface Props {
  categories: Category[];
  defaultDate: string;
  /** The transaction to edit; omit to create a new one. */
  transaction?: Transaction;
  onSubmit: (input: TransactionInput) => Promise<void>;
  onCancel: () => void;
}

export function TransactionForm({
  categories,
  defaultDate,
  transaction,
  onSubmit,
  onCancel,
}: Props) {
  const [type, setType] = useState<TransactionType>(transaction?.type ?? 'expense');
  const [amount, setAmount] = useState(transaction ? String(transaction.amount) : '');
  const [categoryId, setCategoryId] = useState(transaction?.categoryId ?? '');
  const [date, setDate] = useState(transaction?.date ?? defaultDate);
  const [description, setDescription] = useState(transaction?.description ?? '');
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);

  function changeType(newType: TransactionType) {
    setType(newType);
    setCategoryId(''); // Categories belong to a single type.
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(undefined);
    setSaving(true);
    try {
      await onSubmit({ type, amount: Number(amount), categoryId, date, description });
    } catch (cause) {
      setError(toMessage(cause));
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-4">
      <h2 className="font-semibold">{transaction ? 'Edit transaction' : 'New transaction'}</h2>
      {error && <ErrorMessage message={error} />}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="space-y-1 text-sm">
          <span>Type</span>
          <select
            className="field"
            value={type}
            onChange={(event) => changeType(event.target.value as TransactionType)}
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </label>
        <label className="space-y-1 text-sm">
          <span>Amount</span>
          <input
            className="field"
            type="number"
            inputMode="decimal"
            min="0.01"
            step="0.01"
            required
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
          />
        </label>
        <label className="space-y-1 text-sm">
          <span>Category</span>
          <select
            className="field"
            required
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
          >
            <option value="">Choose…</option>
            {categories
              .filter((category) => category.type === type)
              .map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
          </select>
        </label>
        <label className="space-y-1 text-sm">
          <span>Date</span>
          <input
            className="field"
            type="date"
            required
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        </label>
      </div>
      <label className="block space-y-1 text-sm">
        <span>Description (optional)</span>
        <input
          className="field"
          maxLength={200}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
      </label>
      <div className="flex gap-2">
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? 'Saving…' : 'Save'}
        </button>
        <button type="button" className="btn" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
