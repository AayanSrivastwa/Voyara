import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import CalendarPicker from '../components/CalendarPicker';
import { formatCurrency, getLocalTodayDateString } from '../utils/weatherThemes';
import { Calendar, Plus, Clock, Wallet, Trash2, ArrowRight, AlertCircle } from 'lucide-react';

const Trips = () => {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [dateError, setDateError] = useState('');
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const todayStr = getLocalTodayDateString();

  const [destination, setDestination] = useState(searchParams.get('newDestination') || '');
  const [startDate, setStartDate] = useState(todayStr);
  const [endDate, setEndDate] = useState(todayStr);
  const [budget, setBudget] = useState('25000');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    const destParam = searchParams.get('newDestination');
    if (destParam) {
      setDestination(destParam);
      setShowModal(true);
    }
  }, [searchParams]);

  const fetchTrips = async () => {
    try {
      const res = await api.get('/trips');
      setTrips(res.data.data || []);
    } catch (err) {
      console.error('Failed to load trips:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrips();
  }, []);

  const handleStartDateChange = (val) => {
    setDateError('');
    setStartDate(val);
    if (endDate && val && endDate < val) {
      setEndDate(val);
    }
  };

  const handleCreateTrip = async (e) => {
    e.preventDefault();
    setDateError('');

    if (startDate < todayStr) {
      setDateError('Planning start date cannot be before today.');
      return;
    }
    if (endDate < startDate) {
      setDateError('Trip end date cannot be before the starting trip date.');
      return;
    }

    try {
      const res = await api.post('/trips', {
        title: `Trip to ${destination}`,
        destination,
        startDate,
        endDate,
        budget: Number(budget),
        currency: 'INR',
        notes,
        itinerary: [
          { title: `Arrive in ${destination} & Check-in`, date: startDate, time: '10:00', category: 'Transportation', location: destination },
          { title: 'City Center Orientation Walk', date: startDate, time: '15:00', category: 'Sightseeing', location: destination }
        ]
      });
      setTrips((prev) => [res.data.data, ...prev]);
      setShowModal(false);
      setDestination('');
      setStartDate(todayStr);
      setEndDate(todayStr);
      setNotes('');
    } catch (err) {
      setDateError(err.response?.data?.message || 'Failed to create trip.');
    }
  };

  const handleDeleteTrip = async (tripId) => {
    if (!window.confirm('Delete this trip and its logged expenses?')) return;
    try {
      await api.delete(`/trips/${tripId}`);
      setTrips((prev) => prev.filter((t) => t._id !== tripId));
    } catch (err) {
      console.error('Failed to delete trip:', err);
    }
  };

  const filteredTrips = trips.filter((t) => {
    if (filter === 'upcoming') return t.status === 'upcoming' || t.status === 'ongoing';
    if (filter === 'completed') return t.status === 'completed';
    return true;
  });

  return (
    <div className="relative min-h-screen bg-[#09090b]">
      {/* Scenic Travel Background */}
      <div
        aria-hidden="true"
        className="fixed inset-0 bg-cover bg-center pointer-events-none"
        style={{
          backgroundImage:
            'url(https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1800&q=80)'
        }}
      />
      <div
        aria-hidden="true"
        className="fixed inset-0 bg-gradient-to-b from-black/70 via-black/60 to-[#09090b] pointer-events-none"
      />

      <div className="relative z-10 pt-24 pb-12 px-5 sm:px-8 max-w-7xl mx-auto space-y-8">
      <div className="animate-fade-up flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-zinc-800 pb-6">
        <div>
          <p className="text-xs uppercase tracking-widest text-amber-400 font-semibold">Trip Planner</p>
          <h1 className="text-3xl font-semibold text-white mt-1">My Trips</h1>
          <p className="text-xs text-zinc-400 mt-1">Manage upcoming journeys, countdowns, and day-wise itineraries.</p>
        </div>

        <button
          type="button"
          onClick={() => {
            setDateError('');
            setShowModal(true);
          }}
          className="btn-sheen flex items-center space-x-2 px-5 py-2.5 rounded-full bg-white text-zinc-950 font-medium text-xs hover:bg-zinc-200 transition-all duration-200 hover:scale-105"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Plan New Trip</span>
        </button>
      </div>

      <div className="flex items-center space-x-1.5 bg-zinc-900 border border-zinc-800 p-1 rounded-full w-fit">
        {['all', 'upcoming', 'completed'].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium capitalize transition-colors ${
              filter === tab ? 'bg-white text-zinc-950' : 'text-zinc-400 hover:text-white'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-20 text-zinc-400 text-xs font-mono">Loading trips...</div>
      ) : filteredTrips.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTrips.map((trip, idx) => {
            const isUpcoming = trip.status === 'upcoming' || trip.status === 'ongoing';
            return (
              <div
                key={trip._id}
                style={{ animationDelay: `${idx * 70}ms` }}
                className="glass-surface card-interactive animate-fade-up group rounded-2xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className={`text-[11px] font-medium capitalize px-2.5 py-0.5 rounded-full border ${
                      isUpcoming ? 'bg-amber-500/15 text-amber-300 border-amber-500/30' : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                    }`}>
                      {trip.status}
                    </span>
                    <button type="button" onClick={() => handleDeleteTrip(trip._id)} aria-label={`Delete trip to ${trip.destination}`} className="text-zinc-500 hover:text-rose-400 p-1">
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <h3 className="text-xl font-semibold text-white">{trip.destination}</h3>
                  {trip.notes && <p className="text-xs text-zinc-400 mt-1 line-clamp-2">{trip.notes}</p>}

                  <div className="mt-4 pt-4 border-t border-zinc-800 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center space-x-1.5 text-zinc-400"><Clock className="w-3.5 h-3.5 text-sky-400" /><span>Countdown</span></span>
                      <strong className="text-amber-400 font-mono">{trip.countdownText}</strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center space-x-1.5 text-zinc-400"><Calendar className="w-3.5 h-3.5" /><span>Dates</span></span>
                      <span className="font-mono text-[11px] text-zinc-200">
                        {new Date(trip.startDate).toLocaleDateString()} – {new Date(trip.endDate).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center space-x-1.5 text-zinc-400"><Wallet className="w-3.5 h-3.5 text-emerald-400" /><span>Budget</span></span>
                      <span className="font-mono text-zinc-200">{formatCurrency(trip.totalSpent)} / <strong>{formatCurrency(trip.budget)}</strong></span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-zinc-800 flex items-center justify-between">
                  <span className="text-xs text-zinc-400">{trip.itinerary?.length || 0} Activities</span>
                  <button type="button" onClick={() => navigate(`/trips/${trip._id}`)} className="flex items-center space-x-1 text-xs font-semibold text-amber-400 hover:text-amber-300">
                    <span>Open Trip</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="surface-card rounded-2xl p-12 text-center max-w-md mx-auto space-y-3">
          <Calendar className="w-8 h-8 text-zinc-500 mx-auto" aria-hidden="true" />
          <h3 className="text-base font-semibold text-white">No trips found</h3>
          <p className="text-xs text-zinc-400">Create a trip to start planning your itinerary and budget.</p>
          <button type="button" onClick={() => setShowModal(true)} className="px-5 py-2 rounded-full bg-white text-zinc-950 font-medium text-xs">
            Plan Your First Trip
          </button>
        </div>
      )}

      {showModal && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-white mb-1">Plan a New Trip</h3>
            <p className="text-xs text-zinc-400 mb-4">Start date cannot be before today, and end date must be on or after start date.</p>

            {dateError && (
              <div role="alert" className="mb-4 p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-300 flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                <span>{dateError}</span>
              </div>
            )}

            <form onSubmit={handleCreateTrip} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Destination City</label>
                <input type="text" required value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="e.g. Manali, Jaipur, Kyoto" className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:outline-none" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <CalendarPicker
                  label="Start Date"
                  value={startDate}
                  minDate={todayStr}
                  onChange={handleStartDateChange}
                />
                <CalendarPicker
                  label="End Date"
                  value={endDate}
                  minDate={startDate || todayStr}
                  onChange={(val) => {
                    setDateError('');
                    setEndDate(val);
                  }}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Planned Budget (₹)</label>
                <input type="number" required min="500" value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="25000" className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm font-mono focus:outline-none" />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Notes</label>
                <textarea rows="2" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. Scenic hikes, local food" className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:outline-none" />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 rounded-full text-xs font-medium text-zinc-400 hover:text-white">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-full bg-white text-zinc-950 font-medium text-xs hover:bg-zinc-200">Create Trip</button>
              </div>
            </form>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

export default Trips;
