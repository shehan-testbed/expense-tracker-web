import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { authApi } from '../api';
import { ApiError, setUnauthorizedHandler, tokenStore } from '../api/client';
import type { Session, User } from '../api/types';
import { ErrorMessage } from '../components/ErrorMessage';
import { toMessage } from '../hooks/useAsync';

interface AuthContextValue {
  user: User | null;
  signIn: (session: Session) => void;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [restoring, setRestoring] = useState(() => tokenStore.get() !== null);
  const [error, setError] = useState<string>();

  const signIn = useCallback((session: Session) => {
    tokenStore.set(session.token);
    setUser(session.user);
  }, []);

  const signOut = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  const restore = useCallback(async () => {
    setError(undefined);
    try {
      setUser(await authApi.me());
      setRestoring(false);
    } catch (cause) {
      // A rejected token means "log in again"; any other failure can be retried.
      if (cause instanceof ApiError && cause.status === 401) setRestoring(false);
      else setError(toMessage(cause));
    }
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(signOut);
    if (tokenStore.get()) void restore();
  }, [signOut, restore]);

  const value = useMemo(() => ({ user, signIn, signOut }), [user, signIn, signOut]);

  if (restoring) {
    return (
      <main className="mx-auto max-w-md p-6">
        {error ? <ErrorMessage message={error} onRetry={restore} /> : <p>Loading…</p>}
      </main>
    );
  }
  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
