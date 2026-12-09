import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { RoomListing, CityName } from '../types';
import { formatINR } from '../utils/upi';
import { Navigation, Train, ShieldCheck, MapPin } from 'lucide-react';

interface Props {
  rooms: RoomListing[];
  selectedRoom: RoomListing | null;
  onSelectRoom: (room: RoomListing) => void;
  activeCity: 'All' | CityName;
  onCityChange: (city: 'All' | CityName) => void;
}

export const RoomMapGuide: React.FC<Props> = ({
  rooms,
  selectedRoom,
  onSelectRoom,
  activeCity,
  onCityChange
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersGroupRef = useRef<L.LayerGroup | null>(null);

  // Initialize map
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return;

    // Default center for India overview
    const map = L.map(mapContainerRef.current, {
      center: [28.45, 77.15],
      zoom: 11,
      zoomControl: false
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 18
    }).addTo(map);

    const markersGroup = L.layerGroup().addTo(map);
    markersGroupRef.current = markersGroup;
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Sync markers and view when rooms, activeCity, or selectedRoom changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersGroup = markersGroupRef.current;
    if (!map || !markersGroup) return;

    markersGroup.clearLayers();

    const filteredRooms =
      activeCity === 'All' ? rooms : rooms.filter((r) => r.city === activeCity);

    if (filteredRooms.length === 0) return;

    const bounds = L.latLngBounds([]);

    filteredRooms.forEach((room) => {
      bounds.extend(room.coordinates);

      const isSelected = selectedRoom?.id === room.id;
      const isNCR = room.city === 'Gurugram' || room.city === 'Faridabad' || room.city === 'Delhi';

      const pinColor = isSelected ? '#ea580c' : isNCR ? '#0d9488' : '#2563eb';
      const badgeText = formatINR(room.price).replace('.00', '');

      const customIcon = L.divIcon({
        className: 'custom-map-pin',
        html: `
          <div style="
            background: ${pinColor};
            color: #ffffff;
            font-size: 11px;
            font-weight: 700;
            padding: 4px 8px;
            border-radius: 12px;
            display: inline-flex;
            align-items: center;
            gap: 4px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.25);
            border: 2px solid #ffffff;
            white-space: nowrap;
            transform: translate(-50%, -100%);
            cursor: pointer;
            transition: transform 0.2s ease;
          ">
            <span>${badgeText}</span>
          </div>
        `,
        iconSize: [60, 30],
        iconAnchor: [30, 0]
      });

      const marker = L.marker(room.coordinates, { icon: customIcon });

      const popupContent = `
        <div style="font-family: 'Plus Jakarta Sans', sans-serif; min-width: 210px; padding: 2px;">
          <div style="font-size: 10px; text-transform: uppercase; letter-spacing: 0.5px; color: #0d9488; font-weight: 800; margin-bottom: 2px;">
            ${room.city} · ${room.locality}
          </div>
          <div style="font-weight: 700; font-size: 13px; color: #1c1917; line-height: 1.3; margin-bottom: 4px;">
            ${room.title}
          </div>
          <div style="font-size: 11px; color: #44403c; margin-bottom: 6px; display: flex; align-items: center; gap: 4px;">
            <span>🚇 ${room.nearestMetro} (${room.walkingTimeToMetroMin}m walk)</span>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #e7e5e4; padding-top: 6px;">
            <div style="font-size: 14px; font-weight: 800; color: #0d9488;">
              ${formatINR(room.price)}<span style="font-size: 10px; color: #78716c; font-weight: normal;">/mo</span>
            </div>
            <span style="font-size: 10px; color: #ea580c; font-weight: 700; text-decoration: underline;">
              Select room
            </span>
          </div>
        </div>
      `;

      marker.bindPopup(popupContent);

      marker.on('click', () => {
        onSelectRoom(room);
      });

      markersGroup.addLayer(marker);
    });

    if (selectedRoom) {
      map.setView(selectedRoom.coordinates, 14, { animate: true });
    } else if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 13 });
    }
  }, [rooms, activeCity, selectedRoom, onSelectRoom]);

  const majorCities: { label: string; city: 'All' | CityName }[] = [
    { label: 'All India', city: 'All' },
    { label: 'Gurugram', city: 'Gurugram' },
    { label: 'Faridabad', city: 'Faridabad' },
    { label: 'Delhi', city: 'Delhi' },
    { label: 'Bengaluru', city: 'Bengaluru' },
    { label: 'Pune', city: 'Pune' },
    { label: 'Mumbai', city: 'Mumbai' },
    { label: 'Hyderabad', city: 'Hyderabad' },
    { label: 'Kota', city: 'Kota' }
  ];

  return (
    <div className="relative w-full h-[420px] lg:h-[480px] bg-stone-100 rounded-3xl overflow-hidden border border-stone-200 shadow-xs">
      {/* City Switcher Overlay */}
      <div className="absolute top-3 left-3 z-[1000] flex items-center gap-1 p-1 bg-white/95 backdrop-blur-md rounded-2xl shadow-md border border-stone-200 overflow-x-auto max-w-[calc(100%-1.5rem)]">
        {majorCities.map((item) => (
          <button
            key={item.label}
            onClick={() => onCityChange(item.city)}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all whitespace-nowrap shrink-0 ${
              activeCity === item.city
                ? 'bg-stone-900 text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Legend Badge */}
      <div className="absolute bottom-3 left-3 z-[1000] hidden sm:flex items-center gap-3 px-3.5 py-2 bg-white/95 backdrop-blur-md rounded-xl border border-stone-200 shadow-xs text-xs text-stone-600">
        <div className="flex items-center gap-1.5 font-medium text-teal-800">
          <Train className="w-3.5 h-3.5 text-teal-600" />
          <span>Metro & Transit Mapped</span>
        </div>
        <span className="text-stone-300">·</span>
        <div className="flex items-center gap-1.5 font-medium text-amber-800">
          <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
          <span>Harsh & Vansh Shield</span>
        </div>
      </div>

      {/* Selected Room Floating Card */}
      {selectedRoom && (
        <div className="absolute top-16 right-3 z-[1000] max-w-xs bg-white rounded-2xl shadow-xl border border-stone-200 p-3.5 animate-in fade-in zoom-in-95 duration-150">
          <div className="flex items-center justify-between text-[11px] text-stone-500 mb-1">
            <span className="font-bold text-teal-800">{selectedRoom.city} · {selectedRoom.locality}</span>
            <span className="text-[10px] bg-teal-50 text-teal-700 px-1.5 py-0.5 rounded font-semibold">
              {selectedRoom.roomType}
            </span>
          </div>
          <h4 className="text-xs font-bold text-stone-900 line-clamp-1">{selectedRoom.title}</h4>
          <p className="text-[11px] text-stone-600 mt-1 flex items-center gap-1">
            <Train className="w-3 h-3 text-stone-400" />
            <span>{selectedRoom.nearestMetro} ({selectedRoom.walkingTimeToMetroMin} min)</span>
          </p>
          <div className="mt-2.5 flex items-center justify-between pt-2 border-t border-stone-100">
            <span className="text-sm font-extrabold text-teal-700 font-mono">
              {formatINR(selectedRoom.price)}/mo
            </span>
            <span className="text-[10px] bg-amber-50 text-amber-800 font-bold px-2 py-0.5 rounded-lg border border-amber-200/60">
              Ready to Negotiate
            </span>
          </div>
        </div>
      )}

      {/* Map Element */}
      <div ref={mapContainerRef} className="w-full h-full" />
    </div>
  );
};
