import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { authApi } from '../api';
import { useAuth } from '../auth/AuthContext';
import { ErrorMessage } from '../components/ErrorMessage';
import { toMessage } from '../hooks/useAsync';

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { signIn } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const registering = mode === 'register';

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(undefined);
    setSubmitting(true);
    try {
      signIn(
        registering
          ? await authApi.register({ name, email, password })
          : await authApi.login({ email, password }),
      );
    } catch (cause) {
      setError(toMessage(cause));
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-sm px-4 py-16">
      <p className="mb-6 text-center font-semibold">Expense Tracker</p>
      <form onSubmit={handleSubmit} className="card space-y-4">
        <h1 className="text-xl font-semibold">{registering ? 'Create an account' : 'Log in'}</h1>
        {error && <ErrorMessage message={error} />}
        {registering && (
          <label className="block space-y-1 text-sm">
            <span>Name</span>
            <input
              className="field"
              autoComplete="name"
              required
              maxLength={100}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>
        )}
        <label className="block space-y-1 text-sm">
          <span>Email</span>
          <input
            className="field"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>
        <div className="space-y-1 text-sm">
          <label className="block space-y-1">
            <span>Password</span>
            <input
              className="field"
              type="password"
              autoComplete={registering ? 'new-password' : 'current-password'}
              aria-describedby={registering ? 'password-hint' : undefined}
              required
              minLength={registering ? 8 : undefined}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          {registering && (
            <p id="password-hint" className="text-muted">
              At least 8 characters.
            </p>
          )}
        </div>
        <button type="submit" className="btn-primary w-full" disabled={submitting}>
          {registering ? 'Create account' : 'Log in'}
        </button>
      </form>
      <p className="mt-4 text-center text-sm text-muted">
        {registering ? 'Already have an account?' : 'New here?'}{' '}
        <Link className="text-ink underline" to={registering ? '/login' : '/register'}>
          {registering ? 'Log in' : 'Create an account'}
        </Link>
      </p>
    </main>
  );
}
