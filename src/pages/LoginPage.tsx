import React, { useEffect, useState } from 'react';
import { HeartHandshake, LogIn, UserPlus } from 'lucide-react';
import { api, AuthUser, storeAuth } from '../lib/api';

interface LoginPageProps {
  onAuthenticated: (user: AuthUser) => void;
  onBack: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onAuthenticated, onBack }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<AuthUser['role']>('donor');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;

  useEffect(() => {
    if (!googleClientId) return;

    const existing = document.querySelector<HTMLScriptElement>('script[data-google-identity]');
    const initialize = () => {
      const google = (window as unknown as { google?: { accounts?: { id?: { initialize: (options: Record<string, unknown>) => void; renderButton: (element: HTMLElement, options: Record<string, unknown>) => void } } } }).google;
      if (!google?.accounts?.id) return;
      google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async (credentialResponse: { credential?: string }) => {
          if (!credentialResponse.credential) return;
          setLoading(true);
          setError(null);
          try {
            const response = await api.googleLogin(credentialResponse.credential);
            storeAuth(response);
            onAuthenticated(response.user);
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Google authentication failed');
          } finally {
            setLoading(false);
          }
        },
      });
      const button = document.getElementById('google-signin-button');
      if (button) google.accounts.id.renderButton(button, { theme: 'outline', size: 'large', width: 320, text: 'continue_with', shape: 'pill' });
    };

    if (existing) {
      initialize();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.dataset.googleIdentity = 'true';
    script.onload = initialize;
    document.head.appendChild(script);
  }, [googleClientId, onAuthenticated]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = mode === 'login'
        ? await api.login({ email, password })
        : await api.register({ full_name: fullName, email, phone: phone || undefined, password, role });

      storeAuth(response);
      onAuthenticated(response.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-navy-100 bg-white p-7 shadow-soft-lg">
        <div className="mt-5 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-white">
            <HeartHandshake className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-navy-950">{mode === 'login' ? 'Welcome back' : 'Create account'}</h1>
            <p className="text-sm text-navy-500">FoodRescue secure account</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          {mode === 'register' && (
            <>
              <label className="block text-xs font-bold text-navy-700">Full name
                <input value={fullName} onChange={e => setFullName(e.target.value)} required minLength={2} className="mt-1.5 w-full rounded-xl border border-navy-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-500" />
              </label>
              <label className="block text-xs font-bold text-navy-700">Phone
                <input value={phone} onChange={e => setPhone(e.target.value)} className="mt-1.5 w-full rounded-xl border border-navy-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-500" />
              </label>
              <label className="block text-xs font-bold text-navy-700">Role
                <select value={role} onChange={e => setRole(e.target.value as AuthUser['role'])} className="mt-1.5 w-full rounded-xl border border-navy-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-500">
                  <option value="donor">Donor</option>
                  <option value="ngo">NGO</option>
                  <option value="volunteer">Volunteer</option>
                  <option value="admin">Admin</option>
                </select>
              </label>
            </>
          )}

          <label className="block text-xs font-bold text-navy-700">Email
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="mt-1.5 w-full rounded-xl border border-navy-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-500" />
          </label>

          <label className="block text-xs font-bold text-navy-700">Password
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={8} className="mt-1.5 w-full rounded-xl border border-navy-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-500" />
          </label>

          {error && <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-700">{error}</div>}

          <button disabled={loading} type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-3 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60">
            {mode === 'login' ? <LogIn className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
            {loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Register'}
          </button>
        </form>

        <div className="mt-6 space-y-3">
          {googleClientId ? (
            <div id="google-signin-button" className="flex min-h-10 justify-center" />
          ) : (
            <button type="button" disabled className="flex w-full items-center justify-center gap-2 rounded-xl border border-navy-200 bg-white px-4 py-3 text-sm font-bold text-navy-500 opacity-70">
              <span aria-hidden="true" className="flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-black text-white">G</span>
              Continue with Google
            </button>
          )}
          {!googleClientId && <p className="text-center text-xs text-navy-500">Google sign-in needs OAuth configuration before it can be used.</p>}
        </div>

        <button type="button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(null); }} className="mt-5 w-full text-xs font-bold text-navy-600 hover:text-brand-700">
          {mode === 'login' ? 'New to FoodRescue? Create account' : 'Already have an account? Login'}
        </button>
      </div>
    </div>
  );
};
