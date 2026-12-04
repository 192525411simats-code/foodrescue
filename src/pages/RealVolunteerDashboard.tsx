import React, { useEffect, useState } from 'react';
import { AlertTriangle, Bike, MapPin, RefreshCw } from 'lucide-react';
import { api, getStoredUser } from '../lib/api';

interface Assignment {
  id: number;
  allocation_id: number;
  volunteer_id: number;
  status: string;
  pickup_address: string;
  delivery_address: string;
  qr_token?: string;
}

export const RealVolunteerDashboard: React.FC = () => {
  const user = getStoredUser();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [showProfile, setShowProfile] = useState(false);
  const [address, setAddress] = useState('');
  const [latitude, setLatitude] = useState('13.0827');
  const [longitude, setLongitude] = useState('80.2707');
  const [available, setAvailable] = useState(true);
  const [profileReady, setProfileReady] = useState(false);
  const [qrTokens, setQrTokens] = useState<Record<number, string>>({});
  const [locationAccuracy, setLocationAccuracy] = useState('');

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      await api.myVolunteerProfile();
      setProfileReady(true);
      const loadedAssignments = await api.myDeliveries() as unknown as Assignment[];
      setAssignments(loadedAssignments);
      setQrTokens(previous => {
        const next = { ...previous };
        loadedAssignments.forEach(item => {
          if (item.qr_token) next[item.id] = item.qr_token;
        });
        return next;
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : '';
      if (message.toLowerCase().includes('not found')) setProfileReady(false);
      else setError(message || 'Unable to load volunteer assignments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const createProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    try {
      await api.createVolunteerProfile({
        address,
        latitude: Number(latitude),
        longitude: Number(longitude),
        is_available: available,
      });
      setShowProfile(false);
      setSuccess('Volunteer profile created.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create volunteer profile');
    }
  };

  const updateAction = async (assignmentId: number, status: 'accepted' | 'rejected' | 'picked_up' | 'in_transit' | 'delivered' | 'failed') => {
    setError(null);
    setSuccess(null);
    try {
      await api.deliveryAction(assignmentId, status);
      setSuccess(`Delivery status updated to ${status.replace('_', ' ')}.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update delivery');
    }
  };

  const verifyQr = async (assignmentId: number) => {
    setError(null);
    setSuccess(null);
    try {
      await api.verifyDeliveryQr(assignmentId, qrTokens[assignmentId] || '');
      setSuccess('QR handover verified successfully.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to verify QR handover');
    }
  };

  const captureVolunteerLocation = () => {
    if (!navigator.geolocation) {
      setError('GPS location is not supported by this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      position => {
        setLatitude(position.coords.latitude.toFixed(6));
        setLongitude(position.coords.longitude.toFixed(6));
        setLocationAccuracy(`${Math.round(position.coords.accuracy)} m`);
        setSuccess('Volunteer GPS location captured.');
        setError(null);
      },
      positionError => setError(positionError.message || 'Unable to access GPS location.'),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 },
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-navy-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div><h1 className="text-2xl font-extrabold text-navy-950">Volunteer Dashboard</h1><p className="text-sm text-navy-500">Welcome, {user?.full_name || 'Volunteer'}.</p></div>
        <button onClick={load} className="flex items-center gap-2 self-start rounded-xl border border-navy-200 bg-white px-3 py-2.5 text-xs font-bold text-navy-700"><RefreshCw className="h-4 w-4" />Refresh</button>
      </div>

      {error && <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"><AlertTriangle className="h-4 w-4" />{error}</div>}
      {success && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">{success}</div>}

      {loading ? (
        <div className="rounded-2xl border border-navy-100 bg-white p-8 text-center text-sm text-navy-500">Loading assignments...</div>
      ) : !profileReady ? (
        <div className="rounded-2xl border border-navy-100 bg-white p-8 text-center"><Bike className="mx-auto h-8 w-8 text-brand-600" /><h2 className="mt-3 font-extrabold text-navy-950">Volunteer profile required</h2><p className="mt-1 text-sm text-navy-500">Set your location and availability before accepting deliveries.</p><button onClick={() => setShowProfile(true)} className="mt-4 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white">Create Volunteer Profile</button></div>
      ) : (
        <div className="rounded-2xl border border-navy-100 bg-white shadow-soft">
          <div className="border-b border-navy-100 px-5 py-4"><h2 className="font-extrabold text-navy-950">Assigned deliveries</h2></div>
          {assignments.length === 0 ? (
            <div className="p-8 text-center text-sm text-navy-500">No deliveries assigned yet.</div>
          ) : (
            <div className="divide-y divide-navy-50">
              {assignments.map(item => (
                <div key={item.id} className="p-5">
                  <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                    <div>
                      <p className="font-bold text-navy-950">Delivery #{item.id}</p>
                      <div className="mt-2 space-y-1 text-xs text-navy-600">
                        <p className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-brand-600" />Pickup: {item.pickup_address}</p>
                        <p className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-emerald-600" />Delivery: {item.delivery_address}</p>
                      </div>
                    </div>
                    <span className="w-fit rounded-full bg-navy-100 px-3 py-1 text-xs font-bold capitalize text-navy-800">{item.status.replace('_', ' ')}</span>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {item.status === 'assigned' && <button onClick={() => updateAction(item.id, 'accepted')} className="rounded-lg bg-brand-600 px-3 py-2 text-xs font-bold text-white">Accept</button>}
                    {item.status === 'assigned' && <button onClick={() => updateAction(item.id, 'rejected')} className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700">Reject</button>}
                    {item.status === 'accepted' && <button onClick={() => updateAction(item.id, 'picked_up')} className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white">Confirm Pickup</button>}
                    {item.status === 'picked_up' && <button onClick={() => updateAction(item.id, 'in_transit')} className="rounded-lg bg-amber-600 px-3 py-2 text-xs font-bold text-white">Start Transit</button>}
                    {(item.status === 'picked_up' || item.status === 'in_transit') && <button onClick={() => updateAction(item.id, 'delivered')} className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white">Mark Delivered</button>}
                    {item.status !== 'delivered' && item.status !== 'rejected' && <button onClick={() => updateAction(item.id, 'failed')} className="rounded-lg border border-navy-200 px-3 py-2 text-xs font-bold text-navy-700">Report Failed</button>}
                  </div>

                  {item.status === 'in_transit' || item.status === 'delivered' ? (
                    <div className="mt-4 max-w-xl rounded-xl border border-navy-100 bg-navy-50 p-3">
                      {item.qr_token && <div className="mb-2 text-xs text-navy-600">Handover QR token: <strong className="break-all font-mono text-navy-950">{item.qr_token}</strong></div>}
                      <div className="flex flex-col gap-2 sm:flex-row">
                        <input
                          value={qrTokens[item.id] || item.qr_token || ''}
                          onChange={event => setQrTokens(previous => ({ ...previous, [item.id]: event.target.value }))}
                          placeholder="Enter QR handover token"
                          className="flex-1 rounded-xl border border-navy-200 px-3 py-2 text-xs"
                        />
                        <button onClick={() => verifyQr(item.id)} className="rounded-xl bg-navy-900 px-4 py-2 text-xs font-bold text-white">Verify QR</button>
                      </div>
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {showProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/50 p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6">
            <div className="mb-5 flex justify-between border-b border-navy-100 pb-4"><h2 className="text-xl font-extrabold text-navy-950">Volunteer profile</h2><button onClick={() => setShowProfile(false)} className="text-xs font-bold text-navy-400">Close</button></div>
            <form onSubmit={createProfile} className="grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-bold text-navy-700 sm:col-span-2">Address<input required value={address} onChange={e => setAddress(e.target.value)} className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm" /></label>
              <label className="text-xs font-bold text-navy-700">Latitude<input required type="number" step="any" value={latitude} onChange={e => setLatitude(e.target.value)} className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm" /></label>
              <label className="text-xs font-bold text-navy-700">Longitude<input required type="number" step="any" value={longitude} onChange={e => setLongitude(e.target.value)} className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm" /></label>
              <div className="sm:col-span-2">
                <button type="button" onClick={captureVolunteerLocation} className="flex items-center gap-2 rounded-xl border border-brand-200 bg-brand-50 px-3 py-2 text-xs font-bold text-brand-700">Use current GPS location</button>
                {locationAccuracy && <p className="mt-2 text-xs text-navy-500">Current accuracy: {locationAccuracy}</p>}
              </div>
              <label className="text-xs font-bold text-navy-700 sm:col-span-2"><input type="checkbox" checked={available} onChange={e => setAvailable(e.target.checked)} className="mr-2" />Available for assignments</label>
              <div className="sm:col-span-2 flex justify-end"><button type="submit" className="rounded-xl bg-brand-600 px-5 py-2 text-xs font-bold text-white">Create profile</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
