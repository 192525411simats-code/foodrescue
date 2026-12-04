import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { LocationCoordinates, DeliveryRoute } from '../../types';

interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  title: string;
  type: 'donor' | 'receiver' | 'delivery' | 'hub';
  details?: {
    foodName?: string;
    quantity?: number;
    unit?: string;
    urgency?: string;
    address: string;
    contact?: string;
  };
}

interface LeafletMapProps {
  markers?: MapMarker[];
  activeRoute?: DeliveryRoute | null;
  center?: [number, number];
  zoom?: number;
  height?: string;
  onMarkerClick?: (marker: MapMarker) => void;
}

export const LeafletMap: React.FC<LeafletMapProps> = ({
  markers = [],
  activeRoute = null,
  center = [13.04, 80.22], // Chennai central coordinates
  zoom = 12,
  height = '480px',
  onMarkerClick
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const routeLayerRef = useRef<L.Polyline | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        zoomControl: true,
        attributionControl: true
      }).setView(center, zoom);

      // OpenStreetMap standard tile layer
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors | FoodRescue Engine',
        maxZoom: 19
      }).addTo(map);

      const markersGroup = L.layerGroup().addTo(map);
      markersLayerRef.current = markersGroup;
      mapInstanceRef.current = map;
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update center & zoom if changed
  useEffect(() => {
    if (mapInstanceRef.current && center) {
      mapInstanceRef.current.setView(center, zoom);
    }
  }, [center[0], center[1], zoom]);

  // Update Markers
  useEffect(() => {
    if (!mapInstanceRef.current || !markersLayerRef.current) return;

    markersLayerRef.current.clearLayers();

    markers.forEach(m => {
      // Create distinct styled HTML icon
      let bgClass = 'bg-emerald-600 text-white';
      let iconSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`;

      if (m.type === 'receiver') {
        bgClass = 'bg-blue-600 text-white';
        iconSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>`;
      } else if (m.type === 'delivery') {
        bgClass = 'bg-purple-600 text-white animate-bounce';
        iconSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>`;
      } else if (m.type === 'hub') {
        bgClass = 'bg-navy-800 text-amber-300';
        iconSvg = `<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10"/></svg>`;
      }

      const customIcon = L.divIcon({
        className: 'custom-foodrescue-pin',
        html: `
          <div class="relative flex items-center justify-center">
            <div class="w-8 h-8 rounded-full ${bgClass} shadow-lg border-2 border-white flex items-center justify-center transform transition-transform hover:scale-110">
              ${iconSvg}
            </div>
            <div class="absolute -bottom-1 w-2 h-2 bg-inherit transform rotate-45"></div>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 32],
        popupAnchor: [0, -32]
      });

      const marker = L.marker([m.lat, m.lng], { icon: customIcon });

      const popupHtml = `
        <div class="p-1 font-sans text-navy-900 max-w-[220px]">
          <div class="flex items-center gap-1.5 mb-1">
            <span class="inline-block w-2 h-2 rounded-full ${m.type === 'donor' ? 'bg-emerald-500' : m.type === 'receiver' ? 'bg-blue-500' : 'bg-purple-500'}"></span>
            <span class="text-[10px] uppercase font-bold tracking-wider text-navy-500">${m.type}</span>
          </div>
          <h4 class="font-bold text-sm text-navy-950 mb-1 leading-tight">${m.title}</h4>
          ${m.details?.foodName ? `<p class="text-xs text-emerald-700 font-semibold mb-0.5">📦 ${m.details.foodName} (${m.details.quantity} ${m.details.unit})</p>` : ''}
          ${m.details?.urgency ? `<p class="text-[11px] text-amber-700 font-semibold mb-0.5">⚡ Urgency: ${m.details.urgency}</p>` : ''}
          <p class="text-xs text-navy-600 mb-1 leading-snug">📍 ${m.details?.address || ''}</p>
          ${m.details?.contact ? `<p class="text-[11px] text-navy-500">📞 ${m.details.contact}</p>` : ''}
        </div>
      `;

      marker.bindPopup(popupHtml);

      if (onMarkerClick) {
        marker.on('click', () => onMarkerClick(m));
      }

      markersLayerRef.current?.addLayer(marker);
    });
  }, [markers, onMarkerClick]);

  // Update Route Polyline
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    if (routeLayerRef.current) {
      mapInstanceRef.current.removeLayer(routeLayerRef.current);
      routeLayerRef.current = null;
    }

    if (activeRoute && activeRoute.pathCoordinates && activeRoute.pathCoordinates.length > 1) {
      const polyline = L.polyline(activeRoute.pathCoordinates, {
        color: '#059669', // Emerald green route
        weight: 5,
        opacity: 0.85,
        dashArray: '8, 8',
        lineCap: 'round',
        lineJoin: 'round'
      }).addTo(mapInstanceRef.current);

      routeLayerRef.current = polyline;

      // Fit bounds to show entire route with padding
      mapInstanceRef.current.fitBounds(polyline.getBounds(), { padding: [40, 40] });
    }
  }, [activeRoute]);

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-navy-200 shadow-soft bg-navy-100">
      <div ref={mapContainerRef} style={{ height }} className="w-full z-0" />
      
      {/* Map Legend Overlay */}
      <div className="absolute top-3 right-3 z-[1000] bg-white/95 backdrop-blur-sm p-3 rounded-xl border border-navy-100 shadow-soft text-xs space-y-1.5">
        <p className="font-bold text-navy-900 border-b border-navy-100 pb-1 mb-1.5">Chennai Network Map</p>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-emerald-600 border border-white inline-block"></span>
          <span className="text-navy-700 font-medium">Food Donors</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-blue-600 border border-white inline-block"></span>
          <span className="text-navy-700 font-medium">Food Receivers / NGOs</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-purple-600 border border-white inline-block"></span>
          <span className="text-navy-700 font-medium">Delivery Vehicles</span>
        </div>
        {activeRoute && (
          <div className="flex items-center gap-2 pt-1 border-t border-navy-100">
            <span className="w-4 h-1 bg-emerald-600 inline-block rounded-full"></span>
            <span className="text-emerald-700 font-bold">Dijkstra Shortest Route</span>
          </div>
        )}
      </div>
    </div>
  );
};
