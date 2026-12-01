import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { FALLBACK_PLACE_IMAGE, formatCurrency } from '../utils/weatherThemes';
import PortalHUD from '../components/PortalHUD';
import SuitabilityGauge from '../components/SuitabilityGauge';
import ForecastChart from '../components/ForecastChart';
import MapView from '../components/MapView';
import {
  Compass,
  MapPin,
  Bookmark,
  Thermometer,
  Wind,
  Droplets,
  Eye,
  Check,
  Calendar,
  ArrowRight
} from 'lucide-react';

const Explore = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [allDestinations, setAllDestinations] = useState([]);
  const [regionFilter, setRegionFilter] = useState('All');
  const [activeDestIndex, setActiveDestIndex] = useState(0);
  const [weatherDetails, setWeatherDetails] = useState(null);
  const [nearbyPlaces, setNearbyPlaces] = useState([]);
  const [trips, setTrips] = useState([]);
  const [savedPlaces, setSavedPlaces] = useState([]);
  const [savedSuccessMsg, setSavedSuccessMsg] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const destRes = await api.get('/destinations/search', {
          params: { text: '', category: 'All', region: 'All' }
        });
        setAllDestinations(destRes.data.data || []);

        if (user) {
          const [tripsRes, favRes] = await Promise.all([
            api.get('/trips'),
            api.get('/favourites')
          ]);
          setTrips(tripsRes.data.data || []);
          setSavedPlaces(favRes.data.data || []);
        }
      } catch (err) {
        console.error('Failed to load explorer data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const visibleDestinations = allDestinations.filter((d) => {
    if (regionFilter === 'All') return true;
    return (d.region || 'India') === regionFilter;
  });

  const activeDest = visibleDestinations[activeDestIndex] || visibleDestinations[0] || allDestinations[0];
  const upcomingTrip = trips.find((t) => t.status === 'upcoming' || t.status === 'ongoing');

  // Fetch weather & nearby POIs whenever active destination changes
  useEffect(() => {
    if (!activeDest) return;
    api
      .get('/weather/current', { params: { city: activeDest.name } })
      .then((res) => setWeatherDetails(res.data.data))
      .catch(() => {});

    if (activeDest.coordinates?.lat && activeDest.coordinates?.lon) {
      api
        .get('/destinations/nearby', {
          params: { lat: activeDest.coordinates.lat, lon: activeDest.coordinates.lon }
        })
        .then((res) => setNearbyPlaces(res.data.data || activeDest.nearbyPlaces || []))
        .catch(() => setNearbyPlaces(activeDest.nearbyPlaces || []));
    } else {
      setNearbyPlaces(activeDest.nearbyPlaces || []);
    }
  }, [activeDest?.name]);

  const handleRegionChange = (region) => {
    setRegionFilter(region);
    setActiveDestIndex(0);
  };

  const handleSearchCity = async (cityName) => {
    try {
      setLoading(true);
      const res = await api.get('/destinations/search', {
        params: { text: cityName, category: 'All', region: 'All' }
      });
      const results = res.data.data || [];
      if (results.length > 0) {
        const found = results[0];
        const existingIdx = allDestinations.findIndex(
          (d) => d.name.toLowerCase() === found.name.toLowerCase()
        );
        if (existingIdx !== -1) {
          setRegionFilter('All');
          setActiveDestIndex(existingIdx);
        } else {
          setAllDestinations((prev) => [found, ...prev]);
          setRegionFilter('All');
          setActiveDestIndex(0);
        }
      }
    } catch (err) {
      console.error('Search failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSavePlace = async (place) => {
    if (!user) {
      alert('Please sign in or use Demo Login to save places to your wishlist.');
      return;
    }
    try {
      const res = await api.post('/favourites', {
        destinationId: place.id || activeDest?.id,
        destination: place.name,
        country: activeDest?.country || 'India',
        latitude: place.coordinates?.lat ?? activeDest?.coordinates?.lat,
        longitude: place.coordinates?.lon ?? activeDest?.coordinates?.lon
      });
      setSavedPlaces((prev) => [...prev, res.data.data]);
      setSavedSuccessMsg(`"${place.name}" saved to wishlist`);
      setTimeout(() => setSavedSuccessMsg(''), 3000);
    } catch (err) {
      setSavedSuccessMsg(err.response?.data?.message || 'Could not save place');
      setTimeout(() => setSavedSuccessMsg(''), 3000);
    }
  };

  if (loading && allDestinations.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#09090b]">
        <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090b]">
      <PortalHUD
        destinations={visibleDestinations}
        activeDestIndex={activeDestIndex}
        regionFilter={regionFilter}
        onRegionChange={handleRegionChange}
        onSelectDest={setActiveDestIndex}
        onSearchCity={handleSearchCity}
        upcomingTrip={upcomingTrip}
        weatherDetails={weatherDetails}
      />

      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-12 space-y-10">
        {/* All Destinations Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-widest text-amber-400 font-semibold">
                Explore Places
              </p>
              <h2 className="text-xl font-semibold text-white mt-0.5">
                {regionFilter === 'All' ? 'India & International Destinations' : `${regionFilter} Destinations`}
              </h2>
            </div>
            <span className="text-xs text-zinc-400">{visibleDestinations.length} places</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {visibleDestinations.map((dest, idx) => {
              const isSelected = idx === activeDestIndex;
              return (
                <button
                  key={`${dest.name}-${idx}`}
                  type="button"
                  onClick={() => setActiveDestIndex(idx)}
                  className={`relative h-40 rounded-2xl overflow-hidden text-left group border transition-colors ${
                    isSelected ? 'border-amber-400 ring-2 ring-amber-400/30' : 'border-zinc-800 hover:border-zinc-600'
                  }`}
                >
                  <img
                    src={dest.image || FALLBACK_PLACE_IMAGE}
                    alt={dest.name}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_PLACE_IMAGE;
                    }}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
                  <div className="relative h-full p-3.5 flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-zinc-900/90 text-zinc-200 border border-zinc-700">
                        {dest.category}
                      </span>
                      <span className="text-xs font-mono font-semibold text-amber-300">{dest.temp}°C</span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{dest.name}</p>
                      <p className="text-[11px] text-zinc-300 truncate">
                        {dest.country} · {dest.weatherCondition}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Trips Snapshot */}
        {trips.length > 0 && (
          <div className="surface-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-amber-400" />
                <h3 className="text-sm font-semibold text-white">Your Active Trips</h3>
              </div>
              <button
                type="button"
                onClick={() => navigate('/trips')}
                className="text-xs font-medium text-amber-400 hover:underline flex items-center space-x-1"
              >
                <span>Manage All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {trips.slice(0, 3).map((trip) => (
                <div
                  key={trip._id}
                  onClick={() => navigate(`/trips/${trip._id}`)}
                  className="p-4 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-600 cursor-pointer transition-colors space-y-2"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-amber-400 font-mono font-semibold">{trip.countdownText}</span>
                    <span className="text-zinc-400 font-mono">{trip.budgetUtilization}% used</span>
                  </div>
                  <p className="text-sm font-semibold text-white">{trip.destination}</p>
                  <p className="text-xs text-zinc-400 font-mono">
                    {formatCurrency(trip.totalSpent)} / {formatCurrency(trip.budget)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Weather & Discovery Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
          <div>
            <div className="flex items-center space-x-2 text-xs uppercase tracking-widest text-amber-400 font-semibold">
              <Compass className="w-4 h-4" aria-hidden="true" />
              <span>Weather &amp; Discovery</span>
            </div>
            <h2 className="text-2xl font-semibold text-white mt-1">{activeDest?.name} Intelligence</h2>
          </div>

          {savedSuccessMsg && (
            <div role="status" className="bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs px-3.5 py-1.5 rounded-full flex items-center space-x-2">
              <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              <span>{savedSuccessMsg}</span>
            </div>
          )}
        </div>

        {/* Live Weather Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="surface-card rounded-2xl p-4 flex items-center space-x-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400">
              <Thermometer className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-wider text-zinc-400 font-medium">Temperature</span>
              <p className="text-lg font-semibold font-mono text-white">
                {weatherDetails?.temperature ?? activeDest?.temp}°C
              </p>
            </div>
          </div>

          <div className="surface-card rounded-2xl p-4 flex items-center space-x-3.5">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400">
              <Droplets className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-wider text-zinc-400 font-medium">Humidity</span>
              <p className="text-lg font-semibold font-mono text-white">
                {weatherDetails?.humidity ?? activeDest?.humidity ?? 52}%
              </p>
            </div>
          </div>

          <div className="surface-card rounded-2xl p-4 flex items-center space-x-3.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
              <Wind className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-wider text-zinc-400 font-medium">Wind</span>
              <p className="text-lg font-semibold font-mono text-white">
                {weatherDetails?.windSpeed ?? activeDest?.windSpeed ?? 3.2} m/s
              </p>
            </div>
          </div>

          <div className="surface-card rounded-2xl p-4 flex items-center space-x-3.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
              <Eye className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-wider text-zinc-400 font-medium">Condition</span>
              <p className="text-sm font-semibold text-white truncate">
                {weatherDetails?.condition ?? activeDest?.weatherCondition ?? 'Clear'}
              </p>
            </div>
          </div>
        </div>

        {/* Suitability + Animated SVG Forecast */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6">
            <SuitabilityGauge suitability={weatherDetails?.suitability} />
          </div>
          <div className="lg:col-span-6">
            <ForecastChart forecast={weatherDetails?.forecast} />
          </div>
        </div>

        {/* Interactive Leaflet Map & Nearby Places */}
        <div className="space-y-4">
          <div>
            <h3 className="text-base font-semibold text-white flex items-center space-x-2">
              <MapPin className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              <span>Interactive Leaflet Map &amp; Nearby Places</span>
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Use &ldquo;Map API Key&rdquo; on the map to switch tile providers or add a Geoapify / Mapbox key.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8">
              <MapView
                coordinates={activeDest?.coordinates}
                nearbyPlaces={nearbyPlaces}
                onSavePlace={handleSavePlace}
              />
            </div>

            <div className="lg:col-span-4 surface-card rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <h4 className="text-xs uppercase tracking-widest text-zinc-400 font-semibold mb-3">
                  Featured Local Spots
                </h4>
                <div className="space-y-2.5 max-h-[320px] overflow-y-auto pr-1">
                  {nearbyPlaces.length > 0 ? (
                    nearbyPlaces.map((place, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between">
                        <div>
                          <p className="text-xs font-semibold text-white">{place.name}</p>
                          <span className="text-[11px] text-zinc-400">
                            {place.category} {place.distance ? `· ${place.distance}` : ''}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleSavePlace(place)}
                          aria-label={`Save ${place.name} to wishlist`}
                          title="Save to Wishlist"
                          className="p-2 rounded-lg bg-zinc-800 hover:bg-amber-500/20 text-zinc-300 hover:text-amber-400 transition-colors"
                        >
                          <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-zinc-400">No local spots loaded.</p>
                  )}
                </div>
              </div>

              {savedPlaces.length > 0 && (
                <div className="pt-3 mt-3 border-t border-zinc-800 text-xs text-zinc-400 flex items-center justify-between">
                  <span>Saved Wishlist Spots</span>
                  <strong className="text-amber-400 font-mono">{savedPlaces.length}</strong>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Explore;
