import React, { useState } from 'react';
import { 
  Plus, 
  Users, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  MapPin, 
  Sparkles, 
  ShieldCheck, 
  ArrowRight,
  Truck,
  Heart
} from 'lucide-react';
import { store } from '../lib/store';
import { MetricCard } from '../components/common/MetricCard';
import { FoodCategory, UrgencyLevel, DietaryType } from '../types';

export const ReceiverDashboard: React.FC = () => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [beneficiaryCount, setBeneficiaryCount] = useState(70);
  const [foodCategory, setFoodCategory] = useState<FoodCategory>('cooked_meals');
  const [dietaryRequirement, setDietaryRequirement] = useState<DietaryType>('vegetarian');
  const [requiredQuantity, setRequiredQuantity] = useState(70);
  const [unit, setUnit] = useState<'meals' | 'packets' | 'kg'>('meals');
  const [urgencyLevel, setUrgencyLevel] = useState<UrgencyLevel>('Critical');
  const [preferredTime, setPreferredTime] = useState(new Date(Date.now() + 3600000 * 3).toISOString().slice(0, 16));
  const [deliveryAddress, setDeliveryAddress] = useState('Velachery Bypass Road, Chennai');
  const [storageCapacity, setStorageCapacity] = useState(150);
  const [contactName, setContactName] = useState('Sister Mary Teresa');
  const [contactPhone, setContactPhone] = useState('+91 94441 12345');
  const [specialInstructions, setSpecialInstructions] = useState('Dinner for children aged 5-16.');
  const [formError, setFormError] = useState<string | null>(null);

  const currentUser = store.getCurrentUser();
  const allRequests = store.getRequests();
  const matches = store.getMatches();
  const deliveries = store.getDeliveries();

  // Filter requests for current receiver
  const receiverRequests = currentUser?.organizationId 
    ? allRequests.filter(r => r.receiverId === currentUser.organizationId)
    : allRequests;

  const totalDemand = receiverRequests.reduce((sum, r) => sum + r.requiredQuantity, 0);
  const totalAllocated = receiverRequests.reduce((sum, r) => sum + r.allocatedQuantity, 0);
  const totalBeneficiaries = receiverRequests.reduce((sum, r) => sum + r.beneficiaryCount, 0);

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const receiverId = currentUser?.organizationId || 'receiver-1';
    const result = store.addRequest({
      receiverId,
      beneficiaryCount: Number(beneficiaryCount),
      foodCategory,
      dietaryRequirement,
      requiredQuantity: Number(requiredQuantity),
      unit,
      urgencyLevel,
      preferredDeliveryTime: new Date(preferredTime).toISOString(),
      deliveryAddress,
      lat: 12.9815,
      lng: 80.2180,
      storageCapacity: Number(storageCapacity),
      storageConditions: ['ambient', 'warm_insulated', 'refrigerated'],
      specialInstructions,
      contactName,
      contactPhone
    });

    if (!result.success) {
      setFormError(result.message);
      return;
    }

    setShowAddModal(false);
  };

  return (
    <div className="space-y-8">
      
      {/* Header with Title and Add Button */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-navy-100">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-950 tracking-tight">
              Food Receiver & NGO Operations
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200">
              Verified NGO Partner
            </span>
          </div>
          <p className="text-xs sm:text-sm text-navy-600 mt-1">
            Submit beneficiary food requirements, receive capacity-matched surplus food, and track live deliveries.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-600/20 hover:shadow-blue-600/30 transition-all flex items-center gap-2 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Post Food Requirement</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Beneficiaries Count"
          value={totalBeneficiaries}
          subtitle="Children, seniors & shelter residents"
          icon={Users}
          accentColor="blue"
        />
        <MetricCard
          title="Total Demand"
          value={`${totalDemand} meals`}
          subtitle="Required food volume"
          icon={Heart}
          accentColor="amber"
        />
        <MetricCard
          title="Allocated via DAA"
          value={`${totalAllocated} meals`}
          subtitle={`${totalDemand > 0 ? Math.round((totalAllocated / totalDemand) * 100) : 0}% demand satisfied`}
          icon={CheckCircle2}
          accentColor="green"
        />
        <MetricCard
          title="Active Requests"
          value={receiverRequests.length}
          subtitle="Logged in Chennai platform"
          icon={Clock}
          accentColor="purple"
        />
      </div>

      {/* Active Requests List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-lg text-navy-950">Active Food Demands</h3>
          <span className="text-xs font-bold text-navy-500 bg-navy-100 px-2 py-0.5 rounded-full">
            {receiverRequests.length} Active
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {receiverRequests.map(req => {
            const relatedMatches = matches.filter(m => m.requestId === req.id);
            const relatedDelivery = deliveries.find(d => relatedMatches.some(m => m.id === d.matchId));

            return (
              <div 
                key={req.id}
                className="bg-white rounded-2xl border border-navy-100 shadow-soft hover:shadow-soft-lg transition-all p-6 space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        req.urgencyLevel === 'Critical' ? 'bg-red-100 text-red-800 border border-red-200 animate-pulse' :
                        req.urgencyLevel === 'High' ? 'bg-orange-100 text-orange-800 border border-orange-200' :
                        'bg-blue-100 text-blue-800 border border-blue-200'
                      }`}>
                        ⚡ {req.urgencyLevel} Urgency
                      </span>
                      <span className="text-xs font-semibold text-navy-500 capitalize">
                        {req.foodCategory.replace('_', ' ')}
                      </span>
                    </div>
                    <h4 className="font-bold text-lg text-navy-950 mt-1">{req.receiverName}</h4>
                    <p className="text-xs text-navy-500">📍 {req.deliveryLocation.address}</p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs font-bold uppercase tracking-wider text-navy-400">Demand</p>
                    <p className="text-xl font-black text-navy-950">
                      {req.allocatedQuantity} <span className="text-xs font-normal text-navy-500">/ {req.requiredQuantity} {req.unit}</span>
                    </p>
                  </div>
                </div>

                {/* Progress bar of fulfillment */}
                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-navy-600 font-medium">DAA Capacity Fulfillment</span>
                    <span className="font-bold text-navy-900">
                      {Math.round((req.allocatedQuantity / req.requiredQuantity) * 100)}%
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-navy-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-brand-500 rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, (req.allocatedQuantity / req.requiredQuantity) * 100)}%` }}
                    />
                  </div>
                </div>

                {/* Beneficiary and Delivery timeline details */}
                <div className="p-3 bg-navy-50 rounded-xl grid grid-cols-2 gap-2 text-xs text-navy-700">
                  <div>
                    <span className="text-navy-400 block text-[10px] uppercase font-bold">Beneficiaries</span>
                    <span className="font-bold">{req.beneficiaryCount} People</span>
                  </div>
                  <div>
                    <span className="text-navy-400 block text-[10px] uppercase font-bold">Preferred Time</span>
                    <span className="font-bold">{new Date(req.preferredDeliveryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>

                {/* Match Status Card */}
                {relatedMatches.length > 0 ? (
                  <div className="pt-2 border-t border-navy-100">
                    <p className="text-xs font-bold text-emerald-800 mb-1 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-brand-600" />
                      Algorithmic Match Connected:
                    </p>
                    <div className="bg-emerald-50/60 p-3 rounded-xl border border-emerald-100 text-xs text-navy-800 space-y-1">
                      <div className="flex items-center justify-between font-bold">
                        <span>{relatedMatches[0].donorName}</span>
                        <span className="text-emerald-700">{relatedMatches[0].allocatedQuantity} {relatedMatches[0].unit}</span>
                      </div>
                      <p className="text-navy-600 text-[11px] leading-snug">
                        📦 {relatedMatches[0].foodName} • {relatedMatches[0].distanceKm} km away
                      </p>
                      {relatedDelivery && (
                        <div className="mt-2 pt-2 border-t border-emerald-200/60 flex items-center justify-between text-brand-800 font-bold">
                          <span className="flex items-center gap-1">
                            <Truck className="w-3.5 h-3.5" />
                            Status: {relatedDelivery.status}
                          </span>
                          <span>Courier: {relatedDelivery.partnerName.split(' ')[0]}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-xs text-navy-500 flex items-center justify-between pt-2 border-t border-navy-100">
                    <span>Awaiting next DAA matching cycle</span>
                    <span className="text-brand-600 font-bold">Pending Allocation</span>
                  </div>
                )}

              </div>
            );
          })}
        </div>
      </div>

      {/* Post Requirement Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/50 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-soft-xl border border-navy-100 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between pb-4 border-b border-navy-100">
              <div>
                <h3 className="text-xl font-extrabold text-navy-950">Post Food Requirement</h3>
                <p className="text-xs text-navy-500 mt-0.5">Submit immediate or recurring demand for your shelter</p>
              </div>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-navy-400 hover:text-navy-700 font-bold text-lg"
              >
                ✕
              </button>
            </div>

            {formError && (
              <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleRequestSubmit} className="mt-6 space-y-4 text-xs font-medium text-navy-700">
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-navy-900 font-bold mb-1">Number of Beneficiaries *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={beneficiaryCount}
                    onChange={(e) => setBeneficiaryCount(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-navy-200 focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-navy-900 font-bold mb-1">Required Quantity *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={requiredQuantity}
                    onChange={(e) => setRequiredQuantity(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-navy-200 focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-navy-900 font-bold mb-1">Food Category *</label>
                  <select
                    value={foodCategory}
                    onChange={(e) => setFoodCategory(e.target.value as FoodCategory)}
                    className="w-full px-2.5 py-2 rounded-xl border border-navy-200 focus:ring-2 focus:ring-blue-500 text-xs"
                  >
                    <option value="cooked_meals">Cooked Meals</option>
                    <option value="bread_bakery">Bread & Bakery</option>
                    <option value="packaged_food">Packaged Rations</option>
                    <option value="raw_produce">Raw Produce</option>
                    <option value="dairy_beverages">Dairy / Milk</option>
                  </select>
                </div>

                <div>
                  <label className="block text-navy-900 font-bold mb-1">Urgency Level *</label>
                  <select
                    value={urgencyLevel}
                    onChange={(e) => setUrgencyLevel(e.target.value as UrgencyLevel)}
                    className="w-full px-2.5 py-2 rounded-xl border border-navy-200 focus:ring-2 focus:ring-blue-500 text-xs font-bold"
                  >
                    <option value="Critical">Critical (Immediate)</option>
                    <option value="High">High (Within 3h)</option>
                    <option value="Medium">Medium (Within 6h)</option>
                    <option value="Normal">Normal</option>
                  </select>
                </div>

                <div>
                  <label className="block text-navy-900 font-bold mb-1">Dietary Requirement</label>
                  <select
                    value={dietaryRequirement}
                    onChange={(e) => setDietaryRequirement(e.target.value as DietaryType)}
                    className="w-full px-2.5 py-2 rounded-xl border border-navy-200 focus:ring-2 focus:ring-blue-500 text-xs"
                  >
                    <option value="vegetarian">Vegetarian</option>
                    <option value="non_vegetarian">Non-Vegetarian</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-navy-900 font-bold mb-1">Preferred Delivery Deadline *</label>
                <input
                  type="datetime-local"
                  required
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-navy-200 focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-navy-900 font-bold mb-1">Shelter Delivery Address *</label>
                <input
                  type="text"
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-navy-200 focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-navy-900 font-bold mb-1">Contact Coordinator *</label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-navy-200 focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-navy-900 font-bold mb-1">Contact Phone *</label>
                  <input
                    type="text"
                    required
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-navy-200 focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-navy-900 font-bold mb-1">Special Dietary Instructions</label>
                <textarea
                  rows={2}
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-navy-200 focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-navy-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-5 py-2.5 rounded-xl border border-navy-200 hover:bg-navy-50 text-navy-700 font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-600/20"
                >
                  Post Demand to Pool
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
