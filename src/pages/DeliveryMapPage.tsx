import React, { useState } from 'react';
import { 
  Truck, 
  MapPin, 
  Clock, 
  CheckCircle2, 
  ArrowRight, 
  Navigation, 
  Phone, 
  Package, 
  Check,
  AlertCircle
} from 'lucide-react';
import { store } from '../lib/store';
import { LeafletMap } from '../components/common/LeafletMap';
import { DeliveryAssignment } from '../types';

export const DeliveryMapPage: React.FC = () => {
  const deliveries = store.getDeliveries();
  const donations = store.getDonations();
  const requests = store.getRequests();
  const [selectedDeliveryId, setSelectedDeliveryId] = useState<string | null>(
    deliveries.length > 0 ? deliveries[0].id : null
  );

  const selectedDelivery = deliveries.find(d => d.id === selectedDeliveryId) || deliveries[0];

  // Map markers: combine donors, receivers, and active delivery partners
  const markers = [
    ...donations.map(d => ({
      id: d.id,
      lat: d.pickupLocation.lat,
      lng: d.pickupLocation.lng,
      title: d.donorName,
      type: 'donor' as const,
      details: {
        foodName: d.foodName,
        quantity: d.remainingQuantity,
        unit: d.unit,
        address: d.pickupLocation.address,
        contact: d.contactPhone
      }
    })),
    ...requests.map(r => ({
      id: r.id,
      lat: r.deliveryLocation.lat,
      lng: r.deliveryLocation.lng,
      title: r.receiverName,
      type: 'receiver' as const,
      details: {
        foodName: `${r.requiredQuantity} ${r.unit} required`,
        urgency: r.urgencyLevel,
        address: r.deliveryLocation.address,
        contact: r.contactPhone
      }
    }))
  ];

  const handleUpdateStatus = (delivId: string, nextStatus: DeliveryAssignment['status']) => {
    store.updateDeliveryStatus(delivId, nextStatus);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="pb-4 border-b border-navy-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-950 tracking-tight">
              Delivery Logistics & Road Corridors
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-100 text-purple-800 border border-purple-200">
              Dijkstra Route Engine
            </span>
          </div>
          <p className="text-xs sm:text-sm text-navy-600 mt-0.5">
            Real-time geospatial tracking over OpenStreetMap and Chennai road network graph.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs font-semibold text-navy-600">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            {donations.length} Donors
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
            {requests.length} Receivers
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-500"></span>
            {deliveries.length} Deliveries
          </span>
        </div>
      </div>

      {/* Main Grid: Interactive Map + Delivery Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Leaflet Interactive Map */}
        <div className="lg:col-span-7 space-y-3">
          <LeafletMap
            markers={markers}
            activeRoute={selectedDelivery ? selectedDelivery.route : null}
            height="540px"
          />

          <div className="p-3 bg-white rounded-xl border border-navy-100 shadow-soft text-xs text-navy-500 flex items-center justify-between">
            <span>🗺️ Powered by Leaflet & OpenStreetMap tiles.</span>
            <span className="font-medium text-emerald-700">Calculated via Dijkstra's shortest path graph.</span>
          </div>
        </div>

        {/* Right: Active Delivery Assignments */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-base text-navy-950">Active Delivery Tasks</h3>
            <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded-full border border-purple-200">
              {deliveries.length} Dispatched
            </span>
          </div>

          {deliveries.length === 0 ? (
            <div className="bg-white rounded-2xl border border-navy-100 p-8 text-center shadow-soft text-navy-500 space-y-3">
              <Truck className="w-10 h-10 text-navy-300 mx-auto" />
              <p className="text-xs">No active delivery assignments.</p>
              <p className="text-[11px] text-navy-400">
                Go to the <strong>Smart DAA Matching</strong> page and click "Accept & Dispatch" to generate an optimized delivery route.
              </p>
            </div>
          ) : (
            <div className="space-y-4 max-h-[540px] overflow-y-auto pr-1">
              {deliveries.map(deliv => {
                const isSelected = selectedDelivery?.id === deliv.id;

                return (
                  <div
                    key={deliv.id}
                    onClick={() => setSelectedDeliveryId(deliv.id)}
                    className={`bg-white rounded-2xl p-5 border transition-all cursor-pointer shadow-soft hover:shadow-soft-lg space-y-4 ${
                      isSelected ? 'border-purple-500 ring-2 ring-purple-100' : 'border-navy-100'
                    }`}
                  >
                    {/* Status Pill and Distance */}
                    <div className="flex items-center justify-between">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        deliv.status === 'Delivered' ? 'bg-emerald-100 text-emerald-800' :
                        deliv.status === 'Collected' ? 'bg-amber-100 text-amber-800' :
                        'bg-purple-100 text-purple-800'
                      }`}>
                        🚚 {deliv.status}
                      </span>

                      <div className="flex items-center gap-2 text-xs font-mono font-bold text-navy-900">
                        <span>{deliv.route.totalDistanceKm} km</span>
                        <span>•</span>
                        <span>~{deliv.route.estimatedMinutes} mins</span>
                      </div>
                    </div>

                    {/* Food and Courier info */}
                    <div>
                      <h4 className="font-bold text-navy-950 text-sm">
                        {deliv.quantity} {deliv.unit} of {deliv.foodName}
                      </h4>
                      <p className="text-xs text-navy-500 mt-0.5">
                        Courier: <strong>{deliv.partnerName}</strong> ({deliv.partnerPhone})
                      </p>
                    </div>

                    {/* Route Corridor Endpoints */}
                    <div className="space-y-2 text-xs">
                      <div className="flex items-start gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 mt-1 shrink-0"></span>
                        <div>
                          <p className="font-bold text-navy-900">Pickup: {deliv.pickupName}</p>
                          <p className="text-navy-500 text-[11px] leading-tight">{deliv.pickupLocation.address}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-2">
                        <span className="w-2 h-2 rounded-full bg-blue-500 mt-1 shrink-0"></span>
                        <div>
                          <p className="font-bold text-navy-900">Drop-off: {deliv.deliveryName}</p>
                          <p className="text-navy-500 text-[11px] leading-tight">{deliv.deliveryLocation.address}</p>
                        </div>
                      </div>
                    </div>

                    {/* Interactive Delivery Lifecycle Progression Buttons */}
                    <div className="pt-3 border-t border-navy-100 flex items-center justify-between gap-2">
                      {deliv.status === 'Assigned' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleUpdateStatus(deliv.id, 'En Route to Pickup');
                          }}
                          className="w-full py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-sm transition-colors"
                        >
                          Start Pickup Transit
                        </button>
                      )}

                      {deliv.status === 'En Route to Pickup' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleUpdateStatus(deliv.id, 'Collected');
                          }}
                          className="w-full py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-sm transition-colors"
                        >
                          Confirm Food Collected
                        </button>
                      )}

                      {deliv.status === 'Collected' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleUpdateStatus(deliv.id, 'Delivered');
                          }}
                          className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-colors"
                        >
                          Confirm Safe Delivery to Shelter
                        </button>
                      )}

                      {deliv.status === 'Delivered' && (
                        <div className="w-full py-2 rounded-xl bg-emerald-50 text-emerald-800 font-bold text-xs text-center border border-emerald-200 flex items-center justify-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>Delivery Completed & Verified</span>
                        </div>
                      )}
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
