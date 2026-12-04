import React, { useEffect, useState } from 'react';
import { AlertTriangle, Building2, Package, RefreshCw, Users } from 'lucide-react';
import { api, getStoredUser } from '../lib/api';

interface NgoRecord {
  id: number;
  organization_name: string;
  registration_number: string;
  address: string;
  storage_capacity: number;
  verification_status: 'pending' | 'verified' | 'rejected';
}

export const RealAdminDashboard: React.FC = () => {
  const user = getStoredUser();
  const [analytics, setAnalytics] = useState<Record<string, unknown> | null>(null);
  const [ngos, setNgos] = useState<NgoRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      setAnalytics(await api.adminAnalytics());
      setNgos(await api.ngoProfiles() as unknown as NgoRecord[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load admin data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const updateVerification = async (ngoId: number, status: 'pending' | 'verified' | 'rejected') => {
    setError(null);
    setSuccess(null);
    try {
      await api.verifyNgo(ngoId, status);
      setSuccess(`NGO status updated to ${status}.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update NGO status');
    }
  };

  const totalDonations = Number(analytics?.total_donations || 0);
  const totalQuantity = Number(analytics?.total_quantity_donated || 0);
  const completedDeliveries = Number(analytics?.completed_deliveries || 0);
  const activeDonors = Number(analytics?.active_donors || 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-navy-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div><h1 className="text-2xl font-extrabold text-navy-950">Admin Dashboard</h1><p className="text-sm text-navy-500">Welcome, {user?.full_name || 'Administrator'}.</p></div>
        <button onClick={load} className="flex items-center gap-2 self-start rounded-xl border border-navy-200 bg-white px-3 py-2.5 text-xs font-bold text-navy-700"><RefreshCw className="h-4 w-4" />Refresh</button>
      </div>

      {error && <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"><AlertTriangle className="h-4 w-4" />{error}</div>}
      {success && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">{success}</div>}

      {loading ? <div className="rounded-2xl border border-navy-100 bg-white p-8 text-center text-sm text-navy-500">Loading admin analytics...</div> : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Metric icon={<Package className="h-5 w-5 text-brand-600" />} label="Total donations" value={totalDonations} />
            <Metric icon={<Package className="h-5 w-5 text-blue-600" />} label="Total quantity" value={totalQuantity} />
            <Metric icon={<Users className="h-5 w-5 text-emerald-600" />} label="Active donors" value={activeDonors} />
            <Metric icon={<Building2 className="h-5 w-5 text-purple-600" />} label="Completed deliveries" value={completedDeliveries} />
          </div>

          <div className="rounded-2xl border border-navy-100 bg-white shadow-soft">
            <div className="border-b border-navy-100 px-5 py-4"><h2 className="font-extrabold text-navy-950">NGO verification</h2></div>
            {ngos.length === 0 ? <div className="p-8 text-center text-sm text-navy-500">No NGO profiles have been submitted.</div> : <div className="divide-y divide-navy-50">{ngos.map(ngo => (
              <div key={ngo.id} className="grid gap-3 px-5 py-4 md:grid-cols-[1fr_150px_220px] md:items-center">
                <div><p className="font-bold text-navy-950">{ngo.organization_name}</p><p className="mt-1 text-xs text-navy-500">{ngo.registration_number} • Capacity {ngo.storage_capacity}</p></div>
                <span className="w-fit rounded-full bg-navy-100 px-3 py-1 text-xs font-bold capitalize text-navy-800">{ngo.verification_status}</span>
                <div className="flex gap-2 md:justify-end"><button onClick={() => updateVerification(ngo.id, 'verified')} className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white">Verify</button><button onClick={() => updateVerification(ngo.id, 'rejected')} className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700">Reject</button></div>
              </div>
            ))}</div>}
          </div>

          {typeof analytics?.impact_method === 'string' && <div className="rounded-2xl border border-navy-100 bg-navy-50 p-4 text-xs text-navy-600"><strong className="text-navy-800">Impact method:</strong> {String(analytics.impact_method)}</div>}
        </>
      )}
    </div>
  );
};

const Metric: React.FC<{ icon: React.ReactNode; label: string; value: number }> = ({ icon, label, value }) => (
  <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-soft">{icon}<p className="mt-3 text-2xl font-black text-navy-950">{value}</p><p className="text-xs font-bold uppercase text-navy-400">{label}</p></div>
);
