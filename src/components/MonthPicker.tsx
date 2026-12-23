import { shiftMonth } from '../utils/dates';
import { formatMonth } from '../utils/format';

interface Props {
  month: string;
  onChange: (month: string) => void;
}

export function MonthPicker({ month, onChange }: Props) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        className="btn"
        aria-label="Previous month"
        onClick={() => onChange(shiftMonth(month, -1))}
      >
        ‹
      </button>
      <span aria-live="polite" className="min-w-36 text-center text-sm font-medium">
        {formatMonth(month)}
      </span>
      <button
        type="button"
        className="btn"
        aria-label="Next month"
        onClick={() => onChange(shiftMonth(month, 1))}
      >
        ›
      </button>
    </div>
  );
}
