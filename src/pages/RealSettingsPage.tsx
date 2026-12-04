import React, { useEffect, useState } from 'react';
import { AlertTriangle, Database, LogOut, RefreshCw, Settings, ShieldCheck, User } from 'lucide-react';
import { api, clearAuth, getStoredUser } from '../lib/api';

export const RealSettingsPage: React.FC<{ onLogout: () => void }> = ({ onLogout }) => {
  const storedUser = getStoredUser();
  const [health, setHealth] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      await api.me();
      const response = await fetch('http://127.0.0.1:8000/health');
      if (!response.ok) throw new Error('Backend health check failed');
      setHealth(await response.json());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to verify account');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const logout = () => {
    clearAuth();
    onLogout();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-navy-100 pb-5">
        <div><h1 className="text-2xl font-extrabold text-navy-950">Profile & Settings</h1><p className="mt-1 text-sm text-navy-500">Authenticated account and local system status</p></div>
        <button onClick={load} className="flex items-center gap-2 rounded-xl border border-navy-200 bg-white px-3 py-2.5 text-xs font-bold text-navy-700"><RefreshCw className="h-4 w-4" />Refresh</button>
      </div>

      {error && <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"><AlertTriangle className="h-4 w-4" />{error}</div>}

      {loading ? <div className="rounded-2xl border border-navy-100 bg-white p-8 text-center text-sm text-navy-500">Loading account settings...</div> : (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-soft">
            <div className="flex items-center gap-3 border-b border-navy-100 pb-4"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-900 text-lg font-bold text-white">{storedUser?.full_name?.[0]?.toUpperCase() || 'U'}</div><div><h2 className="font-extrabold text-navy-950">{storedUser?.full_name || 'Unknown user'}</h2><p className="text-xs text-navy-500">{storedUser?.email}</p></div></div>
            <div className="mt-4 space-y-3 text-sm text-navy-700">
              <SettingRow icon={<User className="h-4 w-4" />} label="Role" value={storedUser?.role || 'Unknown'} />
              <SettingRow icon={<ShieldCheck className="h-4 w-4" />} label="Account state" value={storedUser?.is_active ? 'Active' : 'Inactive'} />
              <SettingRow icon={<Settings className="h-4 w-4" />} label="Phone" value={storedUser?.phone || 'Not provided'} />
            </div>
            <button onClick={logout} className="mt-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-700"><LogOut className="h-4 w-4" />Logout</button>
          </div>

          <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-soft">
            <div className="flex items-center gap-3 border-b border-navy-100 pb-4"><div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700"><Database className="h-6 w-6" /></div><div><h2 className="font-extrabold text-navy-950">Local system</h2><p className="text-xs text-navy-500">FastAPI + SQLite development configuration</p></div></div>
            <div className="mt-4 space-y-3 text-sm text-navy-700">
              <SettingRow icon={<Database className="h-4 w-4" />} label="Database" value="SQLite" />
              <SettingRow icon={<ShieldCheck className="h-4 w-4" />} label="Backend status" value={String(health?.status || 'Unavailable')} />
              <SettingRow icon={<Settings className="h-4 w-4" />} label="Environment" value={String(health?.environment || 'Unknown')} />
              <SettingRow icon={<Database className="h-4 w-4" />} label="API base URL" value="http://127.0.0.1:8000" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const SettingRow: React.FC<{ icon: React.ReactNode; label: string; value: string }> = ({ icon, label, value }) => (
  <div className="flex items-center justify-between gap-4 rounded-xl bg-navy-50 px-3 py-2.5"><div className="flex items-center gap-2 text-navy-500">{icon}<span>{label}</span></div><strong className="text-right text-navy-900">{value}</strong></div>
);
