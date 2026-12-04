import React, { useEffect, useState } from 'react';
import { AlertTriangle, Building2, ClipboardList, Plus, RefreshCw, MapPin } from 'lucide-react';
import { api, getStoredUser } from '../lib/api';

interface NgoProfile {
  id: number;
  organization_name: string;
  registration_number: string;
  address: string;
  latitude: number;
  longitude: number;
  storage_capacity: number;
  verification_status: 'pending' | 'verified' | 'rejected';
}

interface NgoRequest {
  id: number;
  category: string;
  quantity_requested: number;
  quantity_unit: string;
  urgency: string;
  needed_by: string;
  status: string;
}

export const RealNgoDashboard: React.FC = () => {
  const user = getStoredUser();
  const [profile, setProfile] = useState<NgoProfile | null>(null);
  const [requests, setRequests] = useState<NgoRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [showProfile, setShowProfile] = useState(false);
  const [showRequest, setShowRequest] = useState(false);
  const [organizationName, setOrganizationName] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [address, setAddress] = useState('');
  const [latitude, setLatitude] = useState('13.0827');
  const [longitude, setLongitude] = useState('80.2707');
  const [storageCapacity, setStorageCapacity] = useState(500);
  const [locationAccuracy, setLocationAccuracy] = useState('');

  const [category, setCategory] = useState('Cooked Meals');
  const [quantity, setQuantity] = useState(50);
  const [unit, setUnit] = useState('meals');
  const [urgency, setUrgency] = useState('high');
  const [neededBy, setNeededBy] = useState('');

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const ngoProfile = await api.myNgoProfile() as unknown as NgoProfile;
      setProfile(ngoProfile);
      setRequests(await api.myRequests() as unknown as NgoRequest[]);
    } catch (err) {
      const message = err instanceof Error ? err.message : '';
      if (message.toLowerCase().includes('not found')) setProfile(null);
      else setError(message || 'Unable to load NGO data');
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
      const created = await api.createNgoProfile({
        organization_name: organizationName,
        registration_number: registrationNumber,
        address,
        latitude: Number(latitude),
        longitude: Number(longitude),
        storage_capacity: storageCapacity,
      }) as unknown as NgoProfile;
      setProfile(created);
      setShowProfile(false);
      setSuccess('NGO profile submitted. Administrator verification is required.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create NGO profile');
    }
  };

  const createRequest = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    try {
      await api.createRequest({
        category,
        quantity_requested: quantity,
        quantity_unit: unit,
        urgency,
        needed_by: new Date(neededBy).toISOString(),
      });
      setShowRequest(false);
      setSuccess('Food request submitted.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit food request');
    }
  };

  const handleLocateClick = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        position => {
          setLatitude(position.coords.latitude.toString());
          setLongitude(position.coords.longitude.toFixed(6));
          setLocationAccuracy(`${Math.round(position.coords.accuracy)} m`);
          setSuccess('NGO GPS location captured.');
          setError(null);
        },
        err => {
          setError('Unable to retrieve your location. Please enter it manually.');
          console.error(err);
        }
      );
    } else {
      setError('Geolocation is not supported by this browser.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-navy-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div><h1 className="text-2xl font-extrabold text-navy-950">NGO Dashboard</h1><p className="text-sm text-navy-500">Welcome, {user?.full_name || 'NGO user'}.</p></div>
        <button onClick={load} className="flex items-center gap-2 self-start rounded-xl border border-navy-200 bg-white px-3 py-2.5 text-xs font-bold text-navy-700"><RefreshCw className="h-4 w-4" />Refresh</button>
      </div>

      {error && <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"><AlertTriangle className="h-4 w-4" />{error}</div>}
      {success && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">{success}</div>}

      {loading ? (
        <div className="rounded-2xl border border-navy-100 bg-white p-8 text-center text-sm text-navy-500">Loading NGO workspace...</div>
      ) : !profile ? (
        <div className="rounded-2xl border border-navy-100 bg-white p-8 text-center shadow-soft"><Building2 className="mx-auto h-8 w-8 text-brand-600" /><h2 className="mt-3 font-extrabold text-navy-950">Organization profile required</h2><p className="mt-1 text-sm text-navy-500">Submit your NGO details before requesting food.</p><button onClick={() => setShowProfile(true)} className="mt-4 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white">Create NGO Profile</button></div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-soft"><Building2 className="h-5 w-5 text-brand-600" /><p className="mt-3 font-black text-navy-950">{profile.organization_name}</p><p className="text-xs text-navy-400">{profile.registration_number}</p></div>
            <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-soft"><ClipboardList className="h-5 w-5 text-blue-600" /><p className="mt-3 text-2xl font-black text-navy-950">{profile.storage_capacity}</p><p className="text-xs font-bold uppercase text-navy-400">Storage capacity</p></div>
            <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-soft"><p className="text-xs font-bold uppercase text-navy-400">Verification</p><p className="mt-3 inline-block rounded-full bg-navy-100 px-3 py-1 text-xs font-bold capitalize text-navy-800">{profile.verification_status}</p></div>
          </div>

          {profile.verification_status === 'verified' && (
            <button onClick={() => setShowRequest(true)} className="flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white"><Plus className="h-4 w-4" />Submit food request</button>
          )}

          <div className="rounded-2xl border border-navy-100 bg-white shadow-soft">
            <div className="border-b border-navy-100 px-5 py-4"><h2 className="font-extrabold text-navy-950">Food requests</h2></div>
            {requests.length === 0 ? <div className="p-8 text-center text-sm text-navy-500">No requests submitted yet.</div> : <div className="divide-y divide-navy-50">{requests.map(request => <div key={request.id} className="grid gap-3 px-5 py-4 md:grid-cols-4"><p className="font-bold text-navy-950">{request.category}</p><p className="text-xs text-navy-600">{request.quantity_requested} {request.quantity_unit}</p><p className="text-xs capitalize text-navy-600">Urgency: {request.urgency}</p><p className="text-xs font-bold capitalize text-navy-800">{request.status}</p></div>)}</div>}
          </div>
        </>
      )}

      {showProfile && <Modal title="Create NGO profile" onClose={() => setShowProfile(false)}>
        <form onSubmit={createProfile} className="grid gap-4 sm:grid-cols-2">
          <Field label="Organization name"><input required value={organizationName} onChange={e => setOrganizationName(e.target.value)} /></Field>
          <Field label="Registration number"><input required value={registrationNumber} onChange={e => setRegistrationNumber(e.target.value)} /></Field>
          <Field label="Address"><input required value={address} onChange={e => setAddress(e.target.value)} /></Field>
          <Field label="Storage capacity"><input required type="number" min="1" value={storageCapacity} onChange={e => setStorageCapacity(Number(e.target.value))} /></Field>
          <Field label="Latitude"><input required type="number" step="any" value={latitude} onChange={e => setLatitude(e.target.value)} /></Field>
          <Field label="Longitude"><input required type="number" step="any" value={longitude} onChange={e => setLongitude(e.target.value)} /></Field>
          <div className="sm:col-span-2">
            <button type="button" onClick={handleLocateClick} className="flex items-center gap-2 rounded-xl border border-brand-200 bg-brand-50 px-3 py-2 text-xs font-bold text-brand-700">Use current GPS location</button>
            {locationAccuracy && <p className="mt-2 text-xs text-navy-500">Current accuracy: {locationAccuracy}</p>}
          </div>
          <div className="sm:col-span-2 flex justify-end"><button type="submit" className="rounded-xl bg-brand-600 px-5 py-2 text-xs font-bold text-white">Submit profile</button></div>
        </form>
      </Modal>}

      {showRequest && <Modal title="Submit food request" onClose={() => setShowRequest(false)}><form onSubmit={createRequest} className="grid gap-4 sm:grid-cols-2"><Field label="Category"><select value={category} onChange={e => setCategory(e.target.value)}><option>Cooked Meals</option><option>Bread & Bakery</option><option>Packaged Food</option><option>Raw Produce</option><option>Dairy & Beverages</option></select></Field><Field label="Quantity"><input required type="number" min="1" value={quantity} onChange={e => setQuantity(Number(e.target.value))} /></Field><Field label="Unit"><select value={unit} onChange={e => setUnit(e.target.value)}><option value="meals">Meals</option><option value="packets">Packets</option><option value="kg">kg</option></select></Field><Field label="Urgency"><select value={urgency} onChange={e => setUrgency(e.target.value)}><option value="critical">Critical</option><option value="high">High</option><option value="medium">Medium</option><option value="normal">Normal</option></select></Field><Field label="Needed by"><input required type="datetime-local" value={neededBy} onChange={e => setNeededBy(e.target.value)} /></Field><div className="sm:col-span-2 flex justify-end"><button type="submit" className="rounded-xl bg-brand-600 px-5 py-2 text-xs font-bold text-white">Submit request</button></div></form></Modal>}
    </div>
  );
};

const Modal: React.FC<{ title: string; onClose: () => void; children: React.ReactNode }> = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/50 p-4"><div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6"><div className="mb-5 flex justify-between border-b border-navy-100 pb-4"><h2 className="text-xl font-extrabold text-navy-950">{title}</h2><button onClick={onClose} className="text-xs font-bold text-navy-400">Close</button></div>{children}</div></div>
);

const Field: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <label className="text-xs font-bold text-navy-700">{label}<div className="mt-1 [&>input]:w-full [&>input]:rounded-xl [&>input]:border [&>input]:border-navy-200 [&>input]:px-3 [&>input]:py-2 [&>input]:text-sm [&>select]:w-full [&>select]:rounded-xl [&>select]:border [&>select]:border-navy-200 [&>select]:px-3 [&>select]:py-2 [&>select]:text-sm">{children}</div></label>
);

const GpsButton: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <button type="button" onClick={onClick} className="mt-2 flex items-center gap-1.5 rounded-lg border border-brand-200 bg-brand-50 px-3 py-2 text-xs font-bold text-brand-700"><MapPin className="h-3.5 w-3.5" />Use current GPS location</button>
);
