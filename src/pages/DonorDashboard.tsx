import React, { useState } from 'react';
import { 
  Plus, 
  Utensils, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  MapPin, 
  Package, 
  Sparkles, 
  ShieldCheck, 
  ArrowRight,
  Filter,
  Flame
} from 'lucide-react';
import { store } from '../lib/store';
import { MetricCard } from '../components/common/MetricCard';
import { ExpiryCountdown } from '../components/common/ExpiryCountdown';
import { FoodCategory, StorageCondition, DietaryType } from '../types';

export const DonorDashboard: React.FC = () => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  
  // Form state
  const [foodName, setFoodName] = useState('');
  const [category, setCategory] = useState<FoodCategory>('cooked_meals');
  const [quantity, setQuantity] = useState(60);
  const [unit, setUnit] = useState<'meals' | 'packets' | 'kg'>('meals');
  const [dietaryType, setDietaryType] = useState<DietaryType>('vegetarian');
  const [prepTime, setPrepTime] = useState(new Date(Date.now() - 3600000).toISOString().slice(0, 16));
  const [availableFrom, setAvailableFrom] = useState(new Date().toISOString().slice(0, 16));
  const [safeDeadline, setSafeDeadline] = useState(new Date(Date.now() + 3600000 * 4).toISOString().slice(0, 16));
  const [storageRequirement, setStorageRequirement] = useState<StorageCondition>('warm_insulated');
  const [storageTemperature, setStorageTemperature] = useState('Above 60°C insulated');
  const [description, setDescription] = useState('');
  const [pickupAddress, setPickupAddress] = useState('Panagal Park, T. Nagar, Chennai');
  const [contactName, setContactName] = useState('Ramanathan K.');
  const [contactPhone, setContactPhone] = useState('+91 98401 23456');
  const [formError, setFormError] = useState<string | null>(null);

  const currentUser = store.getCurrentUser();
  const allDonations = store.getDonations();
  const matches = store.getMatches();

  // Filter donations belonging to current donor
  const donorDonations = currentUser?.organizationId 
    ? allDonations.filter(d => d.donorId === currentUser.organizationId)
    : allDonations;

  const filteredDonations = filterStatus === 'all'
    ? donorDonations
    : donorDonations.filter(d => d.status.toLowerCase() === filterStatus.toLowerCase());

  const availableCount = donorDonations.filter(d => d.status === 'Available').length;
  const assignedCount = donorDonations.filter(d => d.status === 'Assigned' || d.status === 'Matching').length;
  const deliveredCount = donorDonations.filter(d => d.status === 'Delivered').length;
  const totalQuantityDonated = donorDonations.reduce((sum, d) => sum + d.quantity, 0);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const donorId = currentUser?.organizationId || 'donor-1';
    const result = store.addDonation({
      donorId,
      foodName,
      category,
      description: description || `${foodName} prepared for redistribution`,
      quantity: Number(quantity),
      unit,
      dietaryType,
      preparationTime: new Date(prepTime).toISOString(),
      availableFromTime: new Date(availableFrom).toISOString(),
      safeConsumptionDeadline: new Date(safeDeadline).toISOString(),
      storageRequirement,
      storageTemperature,
      pickupAddress,
      lat: 13.0418,
      lng: 80.2341,
      contactName,
      contactPhone
    });

    if (!result.success) {
      setFormError(result.message);
      return;
    }

    setShowAddModal(false);
    // Reset form
    setFoodName('');
    setDescription('');
  };

  return (
    <div className="space-y-8">
      
      {/* Header with Title and Add Button */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-navy-100">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-950 tracking-tight">
              Food Donor Management
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
              FSSAI Verified
            </span>
          </div>
          <p className="text-xs sm:text-sm text-navy-600 mt-1">
            List surplus edible food, monitor safe-consumption countdowns, and track direct NGO pickups.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-md shadow-brand-600/20 hover:shadow-brand-600/30 transition-all flex items-center gap-2 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Food Donation</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Meals Listed"
          value={totalQuantityDonated}
          subtitle="Redistributed to NGOs"
          icon={Utensils}
          accentColor="green"
        />
        <MetricCard
          title="Active & Available"
          value={availableCount}
          subtitle="Currently open for matching"
          icon={Package}
          accentColor="blue"
        />
        <MetricCard
          title="Matched / In Transit"
          value={assignedCount}
          subtitle="Dispatched for collection"
          icon={Clock}
          accentColor="amber"
        />
        <MetricCard
          title="Zero Waste Delivered"
          value={deliveredCount}
          subtitle="Safely received by shelters"
          icon={CheckCircle2}
          accentColor="purple"
        />
      </div>

      {/* Donations List Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <h3 className="font-extrabold text-lg text-navy-950">Donation Inventory</h3>
            <span className="text-xs font-bold text-navy-600 bg-navy-100 px-2 py-0.5 rounded-full">
              {donorDonations.length} records
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-navy-400" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="text-xs font-semibold bg-white border border-navy-200 rounded-lg px-2.5 py-1.5 text-navy-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="all">All Statuses</option>
              <option value="Available">Available</option>
              <option value="Assigned">Assigned</option>
              <option value="Delivered">Delivered</option>
            </select>
          </div>
        </div>

        {/* Donation Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredDonations.map(donation => {
            const relatedMatches = matches.filter(m => m.donationId === donation.id);

            return (
              <div 
                key={donation.id}
                className="bg-white rounded-2xl border border-navy-100 shadow-soft hover:shadow-soft-lg transition-all overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {/* Food Image with Status Badge */}
                  <div className="relative h-44 w-full bg-navy-100 overflow-hidden">
                    <img 
                      src={donation.imageUrl || 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=500&auto=format&fit=crop&q=60'} 
                      alt={donation.foodName}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold shadow-sm ${
                        donation.status === 'Available' ? 'bg-emerald-500 text-white' :
                        donation.status === 'Delivered' ? 'bg-purple-600 text-white' :
                        'bg-amber-500 text-white'
                      }`}>
                        {donation.status}
                      </span>
                      <span className="px-2 py-1 rounded-full text-[10px] font-bold bg-white/95 text-navy-800 shadow-sm capitalize">
                        {donation.category.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="absolute bottom-3 right-3">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold shadow-sm ${
                        donation.dietaryType === 'vegetarian' ? 'bg-emerald-700 text-white' : 'bg-red-700 text-white'
                      }`}>
                        {donation.dietaryType === 'vegetarian' ? '🌱 Pure Veg' : '🍗 Non-Veg'}
                      </span>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-5 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-extrabold text-base text-navy-950 leading-tight">
                          {donation.foodName}
                        </h4>
                        <p className="text-xs text-navy-500 mt-0.5">{donation.donorName}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-lg font-black text-brand-600">
                          {donation.remainingQuantity}
                        </span>
                        <span className="text-xs text-navy-500 ml-1">/ {donation.quantity} {donation.unit}</span>
                      </div>
                    </div>

                    <p className="text-xs text-navy-600 line-clamp-2 leading-relaxed">
                      {donation.description}
                    </p>

                    {/* Expiry Countdown */}
                    <div className="pt-2 border-t border-navy-50">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-navy-400 mb-1">
                        Safe-Consumption Deadline
                      </p>
                      <ExpiryCountdown deadline={donation.safeConsumptionDeadline} />
                    </div>

                    {/* Storage info */}
                    <div className="text-xs text-navy-500 flex items-center justify-between pt-1">
                      <span>Storage: <strong className="text-navy-800 capitalize">{donation.storageRequirement.replace('_', ' ')}</strong></span>
                      <span className="text-[11px] text-navy-400">📍 {donation.pickupLocation.city}</span>
                    </div>
                  </div>
                </div>

                {/* Card Footer: Matching Receivers */}
                <div className="p-4 bg-navy-50/60 border-t border-navy-100 text-xs">
                  {relatedMatches.length > 0 ? (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-navy-700 font-semibold">
                        <span>Matched Receiver:</span>
                        <span className="text-brand-600 font-bold">{relatedMatches[0].receiverName}</span>
                      </div>
                      <div className="flex items-center justify-between text-navy-500 text-[11px]">
                        <span>Quantity: {relatedMatches[0].allocatedQuantity} {relatedMatches[0].unit}</span>
                        <span>Distance: {relatedMatches[0].distanceKm} km</span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between text-navy-500">
                      <span>Available for DAA matching</span>
                      <span className="text-brand-600 font-bold">In Pool</span>
                    </div>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      </div>

      {/* Add Food Donation Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/50 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-soft-xl border border-navy-100 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between pb-4 border-b border-navy-100">
              <div>
                <h3 className="text-xl font-extrabold text-navy-950">Add Surplus Food Donation</h3>
                <p className="text-xs text-navy-500 mt-0.5">Mandatory safety validation compliant with FSSAI regulations</p>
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

            <form onSubmit={handleAddSubmit} className="mt-6 space-y-4 text-xs font-medium text-navy-700">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-navy-900 font-bold mb-1">Food Item Name *</label>
                  <input
                    type="text"
                    required
                    value={foodName}
                    onChange={(e) => setFoodName(e.target.value)}
                    placeholder="e.g. Vegetable Biryani with Gravy"
                    className="w-full px-3 py-2 rounded-xl border border-navy-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>

                <div>
                  <label className="block text-navy-900 font-bold mb-1">Food Category *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as FoodCategory)}
                    className="w-full px-3 py-2 rounded-xl border border-navy-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  >
                    <option value="cooked_meals">Cooked Meals (Warm/Insulated)</option>
                    <option value="bread_bakery">Bread & Bakery Items</option>
                    <option value="packaged_food">Packaged Sealed Groceries</option>
                    <option value="raw_produce">Fresh Fruits & Vegetables</option>
                    <option value="dairy_beverages">Dairy & Beverages</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-navy-900 font-bold mb-1">Quantity *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-navy-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>

                <div>
                  <label className="block text-navy-900 font-bold mb-1">Unit *</label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-navy-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  >
                    <option value="meals">Meals</option>
                    <option value="packets">Packets</option>
                    <option value="kg">Kilograms (kg)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-navy-900 font-bold mb-1">Dietary Type *</label>
                  <select
                    value={dietaryType}
                    onChange={(e) => setDietaryType(e.target.value as DietaryType)}
                    className="w-full px-3 py-2 rounded-xl border border-navy-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  >
                    <option value="vegetarian">Vegetarian</option>
                    <option value="non_vegetarian">Non-Vegetarian</option>
                    <option value="vegan">Vegan</option>
                  </select>
                </div>
              </div>

              {/* Time Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 bg-amber-50/50 rounded-2xl border border-amber-100">
                <div>
                  <label className="block text-navy-900 font-bold mb-1">Preparation Time *</label>
                  <input
                    type="datetime-local"
                    required
                    value={prepTime}
                    onChange={(e) => setPrepTime(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-navy-200 text-xs focus:ring-2 focus:ring-brand-500"
                  />
                </div>

                <div>
                  <label className="block text-navy-900 font-bold mb-1">Available From *</label>
                  <input
                    type="datetime-local"
                    required
                    value={availableFrom}
                    onChange={(e) => setAvailableFrom(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-navy-200 text-xs focus:ring-2 focus:ring-brand-500"
                  />
                </div>

                <div>
                  <label className="block text-navy-900 font-bold mb-1 text-red-700">Safe-Consumption Deadline *</label>
                  <input
                    type="datetime-local"
                    required
                    value={safeDeadline}
                    onChange={(e) => setSafeDeadline(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-red-300 text-xs focus:ring-2 focus:ring-red-500 bg-red-50/30"
                  />
                </div>
              </div>

              {/* Storage Requirements */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-navy-900 font-bold mb-1">Storage Condition *</label>
                  <select
                    value={storageRequirement}
                    onChange={(e) => setStorageRequirement(e.target.value as StorageCondition)}
                    className="w-full px-3 py-2 rounded-xl border border-navy-200 focus:ring-2 focus:ring-brand-500"
                  >
                    <option value="warm_insulated">Warm Insulated (&gt; 60°C)</option>
                    <option value="refrigerated">Refrigerated (2°C - 5°C)</option>
                    <option value="ambient">Ambient Room Temperature</option>
                    <option value="frozen">Deep Frozen (&lt; -18°C)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-navy-900 font-bold mb-1">Temperature / Handling Notes</label>
                  <input
                    type="text"
                    value={storageTemperature}
                    onChange={(e) => setStorageTemperature(e.target.value)}
                    placeholder="e.g. Packed in food-grade thermal containers"
                    className="w-full px-3 py-2 rounded-xl border border-navy-200 focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-navy-900 font-bold mb-1">Pickup Address (Chennai) *</label>
                <input
                  type="text"
                  required
                  value={pickupAddress}
                  onChange={(e) => setPickupAddress(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-navy-200 focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-navy-900 font-bold mb-1">Contact Person *</label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-navy-200 focus:ring-2 focus:ring-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-navy-900 font-bold mb-1">Phone Number *</label>
                  <input
                    type="text"
                    required
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-navy-200 focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-navy-900 font-bold mb-1">Food Notes / Ingredients</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Detail any allergens, packaging type, or dietary characteristics..."
                  className="w-full px-3 py-2 rounded-xl border border-navy-200 focus:ring-2 focus:ring-brand-500"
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
                  className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-md shadow-brand-600/20"
                >
                  Confirm & List Donation
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
