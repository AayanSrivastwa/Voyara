import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import ItineraryDrawer from '../components/ItineraryDrawer';
import BudgetOverview from '../components/BudgetOverview';
import ForecastChart from '../components/ForecastChart';
import SuitabilityGauge from '../components/SuitabilityGauge';
import { Calendar, Clock, ArrowLeft, CloudSun, Wallet } from 'lucide-react';

const TripDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [trip, setTrip] = useState(null);
  const [itineraries, setItineraries] = useState([]);
  const [budgetData, setBudgetData] = useState(null);
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('itinerary');

  useEffect(() => {
    const fetchTripDetails = async () => {
      try {
        const tripRes = await api.get(`/trips/${id}`);
        const t = tripRes.data.data;
        setTrip(t);
        setItineraries(t.itinerary || []);

        const [expRes, weatherRes] = await Promise.all([
          api.get(`/trips/${id}/expenses`),
          api.get('/weather/current', { params: { city: t.destination } })
        ]);
        setBudgetData(expRes.data);
        setWeatherData(weatherRes.data.data);
      } catch (err) {
        console.error('Failed to load trip details:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTripDetails();
  }, [id]);

  const handleAddActivity = async (activityData) => {
    try {
      const res = await api.post(`/trips/${id}/itineraries`, activityData);
      setItineraries((prev) => [...prev, res.data.data]);
    } catch (err) {
      console.error('Failed to add itinerary activity:', err);
    }
  };

  const handleToggleComplete = async (item) => {
    try {
      const res = await api.patch(`/trips/${id}/itineraries/${item._id}`, { completed: !item.completed });
      setItineraries((prev) => prev.map((it) => (it._id === item._id ? res.data.data : it)));
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteActivity = async (itemId) => {
    try {
      await api.delete(`/trips/${id}/itineraries/${itemId}`);
      setItineraries((prev) => prev.filter((it) => it._id !== itemId));
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddExpense = async (expenseData) => {
    try {
      await api.post(`/trips/${id}/expenses`, expenseData);
      const expRes = await api.get(`/trips/${id}/expenses`);
      setBudgetData(expRes.data);
    } catch (err) {
      console.error('Failed to add expense:', err);
    }
  };

  const handleDeleteExpense = async (expenseId) => {
    try {
      await api.delete(`/trips/${id}/expenses/${expenseId}`);
      const expRes = await api.get(`/trips/${id}/expenses`);
      setBudgetData(expRes.data);
    } catch (err) {
      console.error('Failed to delete expense:', err);
    }
  };

  if (loading || !trip) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#09090b] text-white">
        <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090b] pt-24 pb-12 px-5 sm:px-8 max-w-7xl mx-auto space-y-8">
      <button type="button" onClick={() => navigate('/trips')} className="inline-flex items-center space-x-1.5 text-xs font-medium text-zinc-400 hover:text-white transition-colors">
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to Trips</span>
      </button>

      <div className="surface-card rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <p className="text-xs uppercase tracking-widest text-amber-400 font-semibold">Trip Workspace</p>
          <h1 className="text-3xl sm:text-4xl font-semibold text-white mt-1">{trip.destination}</h1>
          <p className="text-xs text-zinc-300 mt-1 max-w-xl">{trip.notes || 'Day-wise schedule, live weather, and expense tracking.'}</p>

          <div className="flex flex-wrap items-center gap-3 mt-4 text-xs font-mono">
            <span className="flex items-center space-x-1.5 text-amber-300 bg-amber-500/15 px-3 py-1 rounded-full border border-amber-500/30 font-semibold">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{trip.countdownText}</span>
            </span>
            <span className="text-zinc-300 flex items-center space-x-1.5">
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{new Date(trip.startDate).toLocaleDateString()} – {new Date(trip.endDate).toLocaleDateString()}</span>
            </span>
          </div>
        </div>

        {weatherData && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex items-center space-x-5">
            <div>
              <span className="text-[11px] text-zinc-400 uppercase font-medium">Live Weather</span>
              <p className="text-xl font-semibold font-mono text-white mt-0.5">{weatherData.temperature}°C</p>
              <span className="text-xs text-zinc-300">{weatherData.condition}</span>
            </div>
            <div className="text-right">
              <span className="text-[11px] text-emerald-400 uppercase font-medium">Score</span>
              <p className="text-lg font-semibold text-white font-mono">{weatherData.suitability?.score}/100</p>
              <span className="text-[11px] text-zinc-400">{weatherData.suitability?.category}</span>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center space-x-1.5 bg-zinc-900 border border-zinc-800 p-1 rounded-full w-fit">
        <button type="button" onClick={() => setActiveTab('itinerary')} className={`flex items-center space-x-1.5 px-4 py-2 rounded-full text-xs font-medium transition-colors ${activeTab === 'itinerary' ? 'bg-white text-zinc-950' : 'text-zinc-400 hover:text-white'}`}>
          <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Itinerary ({itineraries.length})</span>
        </button>
        <button type="button" onClick={() => setActiveTab('budget')} className={`flex items-center space-x-1.5 px-4 py-2 rounded-full text-xs font-medium transition-colors ${activeTab === 'budget' ? 'bg-white text-zinc-950' : 'text-zinc-400 hover:text-white'}`}>
          <Wallet className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Budget</span>
        </button>
        <button type="button" onClick={() => setActiveTab('weather')} className={`flex items-center space-x-1.5 px-4 py-2 rounded-full text-xs font-medium transition-colors ${activeTab === 'weather' ? 'bg-white text-zinc-950' : 'text-zinc-400 hover:text-white'}`}>
          <CloudSun className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Weather</span>
        </button>
      </div>

      {activeTab === 'itinerary' && (
        <ItineraryDrawer
          itinerary={itineraries}
          tripDestination={trip.destination}
          weatherCondition={weatherData?.condition || 'clear'}
          onAddActivity={handleAddActivity}
          onToggleComplete={handleToggleComplete}
          onDeleteActivity={handleDeleteActivity}
        />
      )}

      {activeTab === 'budget' && (
        <BudgetOverview budgetData={budgetData} onAddExpense={handleAddExpense} onDeleteExpense={handleDeleteExpense} />
      )}

      {activeTab === 'weather' && weatherData && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6"><SuitabilityGauge suitability={weatherData.suitability} /></div>
          <div className="lg:col-span-6"><ForecastChart forecast={weatherData.forecast} /></div>
        </div>
      )}
    </div>
  );
};

export default TripDetails;
