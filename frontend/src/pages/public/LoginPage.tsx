import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, Lock, User, ShieldAlert, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, demoLogin } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const user = await login(identifier, password);
      navigate(user.role === 'authority' ? '/authority' : '/household');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Sign in failed');
    } finally {
      setBusy(false);
    }
  };

  const handleDemo = async (role: 'household' | 'authority') => {
    setError('');
    setBusy(true);
    try {
      const user = await demoLogin(role);
      navigate(user.role === 'authority' ? '/authority' : '/household');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Demo sign in failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full mx-auto">
        <Link to="/" className="flex items-center justify-center gap-2.5 mb-8">
          <div className="w-10 h-10 rounded-xl bg-navy-900 flex items-center justify-center">
            <Shield className="w-6 h-6 text-teal-bright" />
          </div>
          <span className="font-bold text-2xl text-navy-900 tracking-tight">KAVAL</span>
        </Link>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
          <h1 className="text-xl font-bold text-navy-900">Sign in to your account</h1>
          <p className="text-sm text-slate-600 mt-1">
            Access your household safety dashboard or the authority emergency console.
          </p>

          {error && (
            <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Email or Mobile Number
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="resident@kaval.demo or +919840112233"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              <Lock className="w-4 h-4" />
              <span>{busy ? 'Signing in...' : 'Sign In'}</span>
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-200">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
              Instant Prototype Demo Access
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={busy}
                onClick={() => handleDemo('household')}
                className="p-3 rounded-xl border border-slate-200 hover:border-teal-deep hover:bg-teal-light/40 text-left transition-colors"
              >
                <User className="w-4 h-4 text-teal-deep mb-1" />
                <div className="text-xs font-bold text-navy-900">Demo Resident</div>
                <div className="text-[11px] text-slate-500">Velachery Family</div>
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleDemo('authority')}
                className="p-3 rounded-xl border border-slate-200 hover:border-amber-warning hover:bg-amber-light/50 text-left transition-colors"
              >
                <ShieldAlert className="w-4 h-4 text-amber-600 mb-1" />
                <div className="text-xs font-bold text-navy-900">Demo Authority</div>
                <div className="text-[11px] text-slate-500">Command Center</div>
              </button>
            </div>
          </div>

          <div className="mt-6 text-center text-sm text-slate-600">
            New household?{' '}
            <Link to="/register" className="font-semibold text-teal-deep hover:underline inline-flex items-center gap-1">
              <span>Register your home</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
