import { useCallback, useEffect, useState, type DependencyList } from 'react';

interface AsyncState<T> {
  data?: T;
  error?: string;
  loading: boolean;
}

export const toMessage = (error: unknown): string =>
  error instanceof Error ? error.message : 'Something went wrong.';

/**
 * Loads data on mount and whenever `deps` change. Previous data stays available
 * while reloading, and responses that arrive out of order are ignored.
 */
export function useAsync<T>(load: () => Promise<T>, deps: DependencyList) {
  const [state, setState] = useState<AsyncState<T>>({ loading: true });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    setState((previous) => ({ data: previous.data, loading: true }));
    load().then(
      (data) => active && setState({ data, loading: false }),
      (error) => active && setState({ error: toMessage(error), loading: false }),
    );
    return () => {
      active = false;
    };
    // `load` is a new function on every render; callers list what it uses in `deps`.
  }, [...deps, version]);

  const reload = useCallback(() => setVersion((value) => value + 1), []);
  return { ...state, reload };
}
