import React, { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Star } from 'lucide-react';

const createCustomIcon = (category = '', isFocused = false) => {
  let color = '#10b981';
  const c = category.toLowerCase();
  if (c.includes('food') || c.includes('cafe') || c.includes('restaurant')) color = '#f59e0b';
  if (c.includes('accommodation') || c.includes('hotel')) color = '#3b82f6';
  if (c.includes('center')) color = '#ffffff';

  const size = isFocused ? 24 : 18;
  const half = size / 2;

  return L.divIcon({
    className: 'voyara-map-pin',
    html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${color};border:3px solid ${isFocused ? '#ffffff' : '#18181b'};box-shadow:0 2px 10px rgba(0,0,0,0.75);"></div>`,
    iconSize: [size, size],
    iconAnchor: [half, half],
    popupAnchor: [0, -half - 4]
  });
};

const MapController = ({ center, focusedSpot }) => {
  const map = useMap();

  useEffect(() => {
    const t1 = setTimeout(() => map.invalidateSize(), 100);
    const t2 = setTimeout(() => map.invalidateSize(), 400);
    const onResize = () => map.invalidateSize();
    window.addEventListener('resize', onResize);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener('resize', onResize);
    };
  }, [map]);

  useEffect(() => {
    if (focusedSpot && typeof focusedSpot.lat === 'number' && typeof focusedSpot.lon === 'number') {
      map.flyTo([focusedSpot.lat, focusedSpot.lon], 15, { duration: 0.85 });
      return;
    }
    if (center && typeof center[0] === 'number' && typeof center[1] === 'number') {
      map.flyTo(center, 12, { duration: 0.8 });
    }
  }, [center, focusedSpot, map]);

  return null;
};

const MapView = ({ coordinates, nearbyPlaces = [], focusedSpot = null }) => {
  const [categoryFilter, setCategoryFilter] = useState('All');
  const markerRefs = useRef({});

  const lat = coordinates?.lat ?? 32.2432;
  const lon = coordinates?.lon ?? coordinates?.lng ?? 77.1892;
  const centerPos = [Number(lat), Number(lon)];

  const filteredPlaces = nearbyPlaces.filter((p) => {
    if (categoryFilter === 'All') return true;
    const cat = (p.category || '').toLowerCase();
    if (categoryFilter === 'Food') return cat.includes('food') || cat.includes('cafe') || cat.includes('restaurant');
    if (categoryFilter === 'Stay') return cat.includes('hotel') || cat.includes('accommodation');
    return !cat.includes('food') && !cat.includes('cafe') && !cat.includes('hotel') && !cat.includes('accommodation');
  });

  // Open popup automatically when a spot is clicked from Featured Local Spots
  useEffect(() => {
    if (focusedSpot?.name && markerRefs.current[focusedSpot.name]) {
      setTimeout(() => {
        markerRefs.current[focusedSpot.name]?.openPopup();
      }, 450);
    }
  }, [focusedSpot]);

  return (
    <div className="relative w-full h-[440px] rounded-2xl overflow-hidden border border-white/15 bg-[#111114]">
      <div className="absolute top-3 right-3 z-[400] glass-pill p-1 rounded-full flex items-center space-x-1">
        {['All', 'Sights', 'Food', 'Stay'].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`px-3 py-1 rounded-full text-[11px] font-medium transition-colors ${
              categoryFilter === cat ? 'bg-white text-zinc-950' : 'text-zinc-300 hover:bg-white/10'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="w-full h-full voyara-osm-dark">
        <MapContainer center={centerPos} zoom={12} scrollWheelZoom={true} style={{ width: '100%', height: '100%' }}>
          <MapController center={centerPos} focusedSpot={focusedSpot} />
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <Marker position={centerPos} icon={createCustomIcon('center')}>
            <Popup>
              <div className="p-1 text-xs">
                <p className="font-semibold">Destination Center</p>
                <p className="text-[11px] opacity-75 font-mono">{centerPos[0].toFixed(3)}, {centerPos[1].toFixed(3)}</p>
              </div>
            </Popup>
          </Marker>

          {filteredPlaces.map((place, idx) => {
            const pLat = place.coordinates?.lat ?? place.lat;
            const pLon = place.coordinates?.lon ?? place.lng;
            if (typeof pLat !== 'number' || typeof pLon !== 'number') return null;
            const isFocused = focusedSpot?.name === place.name;
            return (
              <Marker
                key={`${place.name}-${idx}`}
                position={[pLat, pLon]}
                icon={createCustomIcon(place.category, isFocused)}
                ref={(el) => {
                  if (el) markerRefs.current[place.name] = el;
                }}
              >
                <Popup>
                  <div className="p-1 min-w-[160px] text-xs space-y-1">
                    <p className="font-semibold text-sm">{place.name}</p>
                    <div className="flex items-center justify-between text-[11px] opacity-80">
                      <span>{place.category}</span>
                      <span className="flex items-center text-amber-400 font-medium">
                        <Star className="w-3 h-3 fill-amber-400 mr-0.5" aria-hidden="true" />
                        {place.rating || 4.7}
                      </span>
                    </div>
                    {place.address && <p className="text-[11px] opacity-75">{place.address}</p>}
                    {place.distance && <p className="text-[11px] font-mono text-amber-400">{place.distance} from center</p>}
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>

      <div className="absolute bottom-3 left-3 z-[400] glass-pill px-3 py-1.5 rounded-full flex items-center space-x-3 text-[11px]">
        <span className="flex items-center space-x-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /><span className="text-zinc-200">Attraction</span></span>
        <span className="flex items-center space-x-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" /><span className="text-zinc-200">Food &amp; Café</span></span>
        <span className="flex items-center space-x-1.5"><span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block" /><span className="text-zinc-200">Stay</span></span>
      </div>
    </div>
  );
};

export default MapView;
