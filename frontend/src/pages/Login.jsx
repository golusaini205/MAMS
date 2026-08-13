import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Shield, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('admin_user');
  const [password, setPassword] = useState('AdminPass123!');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(username, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Check credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(104,130,76,0.25),transparent_35%),radial-gradient(circle_at_80%_70%,rgba(62,69,78,0.2),transparent_40%)]" />
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-60" />

      <div className="panel relative z-10 w-full max-w-md overflow-hidden">
        <div className="bg-olive-950 px-6 py-8 text-olive-50">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded bg-olive-600">
            <Shield className="h-6 w-6" />
          </div>
          <h1 className="font-display text-4xl font-bold tracking-wide">MAMS</h1>
          <p className="mt-1 text-sm text-olive-300">Military Asset Management System</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div>
            <label className="label" htmlFor="username">Username</label>
            <input
              id="username"
              className="field"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button type="submit" className="btn-primary w-full" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign In'}
          </button>

          <div className="rounded-md border border-olive-200 bg-olive-50/80 p-3 text-xs text-steel-600">
            <p className="mb-1 font-semibold text-olive-800">Sample accounts</p>
            <p><span className="font-mono">admin_user</span> / AdminPass123!</p>
            <p><span className="font-mono">commander_alpha</span> / CommandPass123!</p>
            <p><span className="font-mono">logistics_officer</span> / LogisticsPass123!</p>
          </div>
        </form>
      </div>
    </div>
  );
}
