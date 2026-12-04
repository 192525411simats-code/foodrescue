import React, { useEffect, useState } from 'react';
import { AlertTriangle, Package, Plus, RefreshCw, Utensils } from 'lucide-react';
import { api, getStoredUser } from '../lib/api';

interface DonationRecord {
  id: number;
  food_name: string;
  category: string;
  quantity: number;
  quantity_unit: string;
  food_type: string;
  preparation_time: string;
  safe_consumption_deadline: string;
  pickup_address: string;
  storage_details: string;
  condition_description: string;
  status: string;
}

export const RealDonorDashboard: React.FC = () => {
  const user = getStoredUser();
  const [donations, setDonations] = useState<DonationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [foodName, setFoodName] = useState('');
  const [category, setCategory] = useState('Cooked Meals');
  const [quantity, setQuantity] = useState(20);
  const [unit, setUnit] = useState('meals');
  const [foodType, setFoodType] = useState('veg');
  const [preparationTime, setPreparationTime] = useState('');
  const [deadline, setDeadline] = useState('');
  const [pickupAddress, setPickupAddress] = useState('');
  const [storageDetails, setStorageDetails] = useState('');
  const [conditionDescription, setConditionDescription] = useState('');
  const [pickupLatitude, setPickupLatitude] = useState('');
  const [pickupLongitude, setPickupLongitude] = useState('');
  const [pickupAccuracy, setPickupAccuracy] = useState('');

  const loadDonations = async () => {
    setLoading(true);
    setError(null);
    try {
      setDonations(await api.myDonations() as unknown as DonationRecord[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load donations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadDonations(); }, []);

  const submitDonation = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      await api.createDonation({
        food_name: foodName,
        category,
        quantity,
        quantity_unit: unit,
        food_type: foodType,
        preparation_time: new Date(preparationTime).toISOString(),
        safe_consumption_deadline: new Date(deadline).toISOString(),
        pickup_address: pickupAddress,
        storage_details: storageDetails,
        condition_description: conditionDescription,
        pickup_latitude: pickupLatitude ? Number(pickupLatitude) : null,
        pickup_longitude: pickupLongitude ? Number(pickupLongitude) : null,
      });
      setSuccess('Donation submitted and checked by the safety validation module.');
      setShowForm(false);
      setFoodName('');
      setPickupAddress('');
      setStorageDetails('');
      setConditionDescription('');
      await loadDonations();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit donation');
    } finally {
      setSaving(false);
    }
  };

  const capturePickupLocation = () => {
    if (!navigator.geolocation) {
      setError('GPS location is not supported by this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      position => {
        setPickupLatitude(position.coords.latitude.toFixed(6));
        setPickupLongitude(position.coords.longitude.toFixed(6));
        setPickupAccuracy(`${Math.round(position.coords.accuracy)} m`);
        setSuccess('Current pickup GPS location captured.');
        setError(null);
      },
      positionError => setError(positionError.message || 'Unable to access current GPS location.'),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 },
    );
  };

  const totalQuantity = donations.reduce((sum, item) => sum + item.quantity, 0);
  const deliveredCount = donations.filter(item => item.status === 'delivered').length;
  const availableCount = donations.filter(item => item.status === 'available').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-navy-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-950">Donor Dashboard</h1>
          <p className="text-sm text-navy-500">Welcome, {user?.full_name || 'Donor'}. Manage real surplus food records.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={loadDonations} className="flex items-center gap-2 rounded-xl border border-navy-200 bg-white px-3 py-2.5 text-xs font-bold text-navy-700 hover:bg-navy-50">
            <RefreshCw className="h-4 w-4" /> Refresh
          </button>
          <button onClick={() => setShowForm(true)} className="flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-700">
            <Plus className="h-4 w-4" /> Add Donation
          </button>
        </div>
      </div>

      {error && <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"><AlertTriangle className="h-4 w-4" />{error}</div>}
      {success && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">{success}</div>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-soft"><Utensils className="h-5 w-5 text-brand-600" /><p className="mt-3 text-2xl font-black text-navy-950">{totalQuantity}</p><p className="text-xs font-bold uppercase text-navy-400">Total quantity listed</p></div>
        <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-soft"><Package className="h-5 w-5 text-blue-600" /><p className="mt-3 text-2xl font-black text-navy-950">{availableCount}</p><p className="text-xs font-bold uppercase text-navy-400">Available donations</p></div>
        <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-soft"><Package className="h-5 w-5 text-emerald-600" /><p className="mt-3 text-2xl font-black text-navy-950">{deliveredCount}</p><p className="text-xs font-bold uppercase text-navy-400">Delivered donations</p></div>
      </div>

      <div className="rounded-2xl border border-navy-100 bg-white shadow-soft">
        <div className="border-b border-navy-100 px-5 py-4"><h2 className="font-extrabold text-navy-950">My donation history</h2></div>
        {loading ? (
          <div className="p-8 text-center text-sm text-navy-500">Loading donations...</div>
        ) : donations.length === 0 ? (
          <div className="p-8 text-center text-sm text-navy-500">No donations have been created yet.</div>
        ) : (
          <div className="divide-y divide-navy-50">
            {donations.map(item => (
              <div key={item.id} className="grid gap-3 px-5 py-4 md:grid-cols-[1fr_180px_180px] md:items-center">
                <div><p className="font-bold text-navy-950">{item.food_name}</p><p className="mt-1 text-xs text-navy-500">{item.category} • {item.quantity} {item.quantity_unit}</p></div>
                <div className="text-xs text-navy-600"><span className="block font-bold text-navy-400">Deadline</span>{new Date(item.safe_consumption_deadline).toLocaleString()}</div>
                <div><span className="rounded-full bg-navy-100 px-2.5 py-1 text-xs font-bold capitalize text-navy-800">{item.status.replace('_', ' ')}</span></div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-soft-xl">
            <div className="flex items-center justify-between border-b border-navy-100 pb-4"><div><h2 className="text-xl font-extrabold text-navy-950">Add surplus food</h2><p className="text-xs text-navy-500">Required fields are validated before storage</p></div><button onClick={() => setShowForm(false)} className="text-navy-400">Close</button></div>
            <form onSubmit={submitDonation} className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-bold text-navy-700">Food name<input required value={foodName} onChange={e => setFoodName(e.target.value)} className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm" /></label>
              <label className="text-xs font-bold text-navy-700">Category<select value={category} onChange={e => setCategory(e.target.value)} className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm"><option>Cooked Meals</option><option>Bread & Bakery</option><option>Packaged Food</option><option>Raw Produce</option><option>Dairy & Beverages</option></select></label>
              <label className="text-xs font-bold text-navy-700">Quantity<input required type="number" min="1" value={quantity} onChange={e => setQuantity(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm" /></label>
              <label className="text-xs font-bold text-navy-700">Unit<select value={unit} onChange={e => setUnit(e.target.value)} className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm"><option value="meals">Meals</option><option value="packets">Packets</option><option value="kg">kg</option></select></label>
              <label className="text-xs font-bold text-navy-700">Food type<select value={foodType} onChange={e => setFoodType(e.target.value)} className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm"><option value="veg">Vegetarian</option><option value="non_veg">Non-vegetarian</option><option value="vegan">Vegan</option></select></label>
              <label className="text-xs font-bold text-navy-700">Preparation time<input required type="datetime-local" value={preparationTime} onChange={e => setPreparationTime(e.target.value)} className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm" /></label>
              <label className="text-xs font-bold text-navy-700 sm:col-span-2">Safe consumption deadline<input required type="datetime-local" value={deadline} onChange={e => setDeadline(e.target.value)} className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm" /></label>
              <label className="text-xs font-bold text-navy-700 sm:col-span-2">Pickup address<input required value={pickupAddress} onChange={e => setPickupAddress(e.target.value)} className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm" /></label>
              <label className="text-xs font-bold text-navy-700 sm:col-span-2">Storage details<input required value={storageDetails} onChange={e => setStorageDetails(e.target.value)} className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm" /></label>
              <label className="text-xs font-bold text-navy-700 sm:col-span-2">Food condition description<textarea required rows={3} value={conditionDescription} onChange={e => setConditionDescription(e.target.value)} className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm" /></label>
              <div className="sm:col-span-2">
                <button type="button" onClick={capturePickupLocation} className="flex items-center gap-2 rounded-xl border border-brand-200 bg-brand-50 px-3 py-2 text-xs font-bold text-brand-700">Use current GPS location</button>
                {pickupLatitude && pickupLongitude && <p className="mt-2 text-xs text-navy-500">Latitude {pickupLatitude} • Longitude {pickupLongitude}{pickupAccuracy ? ` • Accuracy ${pickupAccuracy}` : ''}</p>}
              </div>
              <div className="sm:col-span-2 flex justify-end gap-3 border-t border-navy-100 pt-4"><button type="button" onClick={() => setShowForm(false)} className="rounded-xl border border-navy-200 px-4 py-2 text-xs font-bold">Cancel</button><button disabled={saving} type="submit" className="rounded-xl bg-brand-600 px-5 py-2 text-xs font-bold text-white disabled:opacity-60">{saving ? 'Submitting...' : 'Submit donation'}</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
