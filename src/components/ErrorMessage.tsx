interface Props {
  message: string;
  onRetry?: () => void;
}

export function ErrorMessage({ message, onRetry }: Props) {
  return (
    <div role="alert" className="rounded-md border border-danger px-3 py-2 text-sm text-danger">
      {message}
      {onRetry && (
        <button type="button" className="btn-link ml-2" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}
