import { formatMoney } from '../utils/format';

export function StatTile({ label, amount }: { label: string; amount: number }) {
  return (
    <div className="card">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-2xl font-semibold wrap-anywhere">{formatMoney(amount)}</p>
    </div>
  );
}
