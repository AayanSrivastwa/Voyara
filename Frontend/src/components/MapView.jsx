import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { BookmarkPlus, Star, KeyRound, Check, X } from 'lucide-react';

const createCustomIcon = (category = '') => {
  let color = '#10b981';
  const c = category.toLowerCase();
  if (c.includes('food') || c.includes('cafe') || c.includes('restaurant')) color = '#f59e0b';
  if (c.includes('accommodation') || c.includes('hotel')) color = '#3b82f6';
  if (c.includes('center')) color = '#ffffff';

  return L.divIcon({
    className: 'voyara-map-pin',
    html: `<div style="width:18px;height:18px;border-radius:9999px;background:${color};border:3px solid #18181b;box-shadow:0 2px 8px rgba(0,0,0,0.6);"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    popupAnchor: [0, -12]
  });
};

const MapController = ({ center }) => {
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
    if (center && typeof center[0] === 'number' && typeof center[1] === 'number') {
      map.flyTo(center, 12, { duration: 0.8 });
      map.invalidateSize();
    }
  }, [center, map]);

  return null;
};

const getTileConfig = (provider, apiKey) => {
  const key = (apiKey || '').trim();
  if (provider === 'geoapify' && key) {
    return {
      url: `https://maps.geoapify.com/v1/tile/dark-matter-purple-roads/{z}/{x}/{y}.png?apiKey=${key}`,
      attribution: '&copy; Geoapify &copy; OpenStreetMap',
      darkFilter: false
    };
  }
  if (provider === 'mapbox' && key) {
    return {
      url: `https://api.mapbox.com/styles/v1/mapbox/dark-v11/tiles/{z}/{x}/{y}?access_token=${key}`,
      attribution: '&copy; Mapbox &copy; OpenStreetMap',
      darkFilter: false
    };
  }
  if (provider === 'esri') {
    return {
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      attribution: '&copy; Esri World Imagery',
      darkFilter: false
    };
  }
  if (provider === 'carto') {
    return {
      url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      darkFilter: false
    };
  }
  return {
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
    darkFilter: true
  };
};

const MapView = ({ coordinates, nearbyPlaces = [], onSavePlace }) => {
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [provider, setProvider] = useState(() => localStorage.getItem('voyara_map_provider') || 'osm');
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('voyara_map_api_key') || import.meta.env.VITE_MAP_API_KEY || '');
  const [draftProvider, setDraftProvider] = useState(provider);
  const [draftKey, setDraftKey] = useState(apiKey);

  const lat = coordinates?.lat ?? 32.2432;
  const lon = coordinates?.lon ?? coordinates?.lng ?? 77.1892;
  const centerPos = [Number(lat), Number(lon)];
  const tileConfig = getTileConfig(provider, apiKey);

  const filteredPlaces = nearbyPlaces.filter((p) => {
    if (categoryFilter === 'All') return true;
    const cat = (p.category || '').toLowerCase();
    if (categoryFilter === 'Food') return cat.includes('food') || cat.includes('cafe') || cat.includes('restaurant');
    if (categoryFilter === 'Stay') return cat.includes('hotel') || cat.includes('accommodation');
    return !cat.includes('food') && !cat.includes('cafe') && !cat.includes('hotel') && !cat.includes('accommodation');
  });

  const handleSaveMapSettings = (e) => {
    e.preventDefault();
    setProvider(draftProvider);
    setApiKey(draftKey);
    localStorage.setItem('voyara_map_provider', draftProvider);
    localStorage.setItem('voyara_map_api_key', draftKey);
    setShowKeyModal(false);
  };

  return (
    <div className="relative w-full h-[430px] rounded-2xl overflow-hidden border border-zinc-800 bg-[#111114]">
      <div className="absolute top-3 left-14 z-[400]">
        <button
          type="button"
          onClick={() => {
            setDraftProvider(provider);
            setDraftKey(apiKey);
            setShowKeyModal(true);
          }}
          className="bg-zinc-900 border border-zinc-700 px-3 py-1.5 rounded-full flex items-center space-x-1.5 text-[11px] font-medium text-white hover:bg-zinc-800 transition-colors"
        >
          <KeyRound className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
          <span>Map API Key ({provider.toUpperCase()})</span>
        </button>
      </div>

      <div className="absolute top-3 right-3 z-[400] bg-zinc-900 border border-zinc-700 p-1 rounded-full flex items-center space-x-1">
        {['All', 'Sights', 'Food', 'Stay'].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`px-3 py-1 rounded-full text-[11px] font-medium transition-colors ${
              categoryFilter === cat ? 'bg-white text-zinc-950' : 'text-zinc-300 hover:bg-zinc-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className={`w-full h-full ${tileConfig.darkFilter ? 'voyara-osm-dark' : ''}`}>
        <MapContainer center={centerPos} zoom={12} scrollWheelZoom={true} style={{ width: '100%', height: '100%' }}>
          <MapController center={centerPos} />
          <TileLayer key={`${provider}-${apiKey}`} attribution={tileConfig.attribution} url={tileConfig.url} />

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
            return (
              <Marker key={`${place.name}-${idx}`} position={[pLat, pLon]} icon={createCustomIcon(place.category)}>
                <Popup>
                  <div className="p-1 min-w-[170px] text-xs space-y-2">
                    <p className="font-semibold text-sm">{place.name}</p>
                    <div className="flex items-center justify-between text-[11px] opacity-80">
                      <span>{place.category}</span>
                      <span className="flex items-center text-amber-400 font-medium">
                        <Star className="w-3 h-3 fill-amber-400 mr-0.5" aria-hidden="true" />
                        {place.rating || 4.7}
                      </span>
                    </div>
                    {onSavePlace && (
                      <button
                        type="button"
                        onClick={() => onSavePlace(place)}
                        className="w-full flex items-center justify-center space-x-1 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-[11px]"
                      >
                        <BookmarkPlus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Save to Wishlist</span>
                      </button>
                    )}
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>

      <div className="absolute bottom-3 left-3 z-[400] bg-zinc-900 border border-zinc-700 px-3 py-1.5 rounded-full flex items-center space-x-3 text-[11px]">
        <span className="flex items-center space-x-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /><span className="text-zinc-200">Attraction</span></span>
        <span className="flex items-center space-x-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" /><span className="text-zinc-200">Food &amp; Café</span></span>
        <span className="flex items-center space-x-1.5"><span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block" /><span className="text-zinc-200">Stay</span></span>
      </div>

      {showKeyModal && (
        <div role="dialog" aria-modal="true" className="absolute inset-0 z-[500] bg-black/80 flex items-center justify-center p-4">
          <form onSubmit={handleSaveMapSettings} className="w-full max-w-sm bg-zinc-900 border border-zinc-700 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-white flex items-center space-x-2">
                <KeyRound className="w-4 h-4 text-amber-400" />
                <span>Leaflet Map Tile &amp; API Key</span>
              </h4>
              <button type="button" onClick={() => setShowKeyModal(false)} className="text-zinc-400 hover:text-white"><X className="w-4 h-4" /></button>
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Tile Provider</label>
              <select value={draftProvider} onChange={(e) => setDraftProvider(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-zinc-800 border border-zinc-700 text-xs text-white focus:outline-none">
                <option value="osm">OpenStreetMap (Free · No Key Needed)</option>
                <option value="carto">CartoDB Dark Matter (Free · No Key)</option>
                <option value="esri">Esri Satellite Imagery (Free · No Key)</option>
                <option value="geoapify">Geoapify Maps (Requires API Key)</option>
                <option value="mapbox">Mapbox Dark v11 (Requires API Key)</option>
              </select>
            </div>
            {(draftProvider === 'geoapify' || draftProvider === 'mapbox') && (
              <div>
                <label className="block text-xs text-zinc-400 mb-1">API Key / Access Token</label>
                <input type="text" required value={draftKey} onChange={(e) => setDraftKey(e.target.value)} placeholder="Paste your map API key..." className="w-full px-3 py-2 rounded-xl bg-zinc-800 border border-zinc-700 text-xs text-white font-mono focus:outline-none" />
              </div>
            )}
            <div className="flex justify-end space-x-2">
              <button type="button" onClick={() => setShowKeyModal(false)} className="px-3 py-1.5 rounded-full text-xs text-zinc-400 hover:text-white">Cancel</button>
              <button type="submit" className="px-4 py-1.5 rounded-full bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-xs flex items-center space-x-1"><Check className="w-3.5 h-3.5" /><span>Apply</span></button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default MapView;
