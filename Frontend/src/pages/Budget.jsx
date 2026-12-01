import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import BudgetOverview from '../components/BudgetOverview';
import { Wallet, AlertTriangle } from 'lucide-react';

const Budget = () => {
  const [trips, setTrips] = useState([]);
  const [selectedTripId, setSelectedTripId] = useState('');
  const [budgetData, setBudgetData] = useState(null);

  useEffect(() => {
    const fetchTrips = async () => {
      try {
        const res = await api.get('/trips');
        const list = res.data.data || [];
        setTrips(list);
        if (list.length > 0) {
          setSelectedTripId(list[0]._id);
        }
      } catch (err) {
        console.error('Failed to load trips for budget:', err);
      }
    };
    fetchTrips();
  }, []);

  const fetchExpenses = async (tripId) => {
    if (!tripId) return;
    try {
      const res = await api.get(`/trips/${tripId}/expenses`);
      setBudgetData(res.data);
    } catch (err) {
      console.error('Failed to load budget data:', err);
    }
  };

  useEffect(() => {
    if (selectedTripId) {
      fetchExpenses(selectedTripId);
    }
  }, [selectedTripId]);

  const handleAddExpense = async (expenseData) => {
    try {
      await api.post(`/trips/${selectedTripId}/expenses`, expenseData);
      fetchExpenses(selectedTripId);
    } catch (err) {
      console.error('Failed to add expense:', err);
    }
  };

  const handleDeleteExpense = async (expenseId) => {
    try {
      await api.delete(`/trips/${selectedTripId}/expenses/${expenseId}`);
      fetchExpenses(selectedTripId);
    } catch (err) {
      console.error('Failed to delete expense:', err);
    }
  };

  const handleTriggerOverspending = async () => {
    if (!selectedTripId || !budgetData) return;
    const budgetAmt = budgetData.summary?.budget || 25000;
    const triggerAmount = Math.max(5000, Math.round(budgetAmt * 0.45));
    await handleAddExpense({
      title: 'Helicopter Excursion (Demo Overspend)',
      amount: triggerAmount,
      category: 'Activities'
    });
  };

  return (
    <div className="min-h-screen bg-[#09090b] pt-24 pb-12 px-5 sm:px-8 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-zinc-800 pb-6">
        <div>
          <p className="text-xs uppercase tracking-widest text-amber-400 font-semibold flex items-center space-x-1.5">
            <Wallet className="w-4 h-4" aria-hidden="true" />
            <span>Expense Tracker</span>
          </p>
          <h1 className="text-3xl font-semibold text-white mt-1">Trip Budget &amp; Analytics</h1>
          <p className="text-xs text-zinc-400 mt-1">Monitor category spending, remaining balance, and overspending thresholds.</p>
        </div>

        {budgetData && (
          <button
            type="button"
            onClick={handleTriggerOverspending}
            className="flex items-center space-x-2 px-4 py-2 rounded-full bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-xs font-medium transition-colors"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-rose-400" aria-hidden="true" />
            <span>Simulate Overspend</span>
          </button>
        )}
      </div>

      {trips.length > 0 ? (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 surface-card rounded-2xl p-4">
          <div className="flex items-center space-x-3">
            <label htmlFor="trip-select" className="text-xs font-medium text-zinc-300">Active Trip:</label>
            <select
              id="trip-select"
              value={selectedTripId}
              onChange={(e) => setSelectedTripId(e.target.value)}
              className="bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-1.5 text-xs text-white font-medium focus:outline-none"
            >
              {trips.map((t) => (
                <option key={t._id} value={t._id}>{t.destination} ({t.countdownText})</option>
              ))}
            </select>
          </div>
          <span className="text-xs text-zinc-400">{budgetData?.data?.length || 0} transaction(s)</span>
        </div>
      ) : (
        <div className="surface-card rounded-2xl p-6 text-center text-xs text-zinc-400">
          No trips found. Create a trip under &ldquo;Trips&rdquo; first.
        </div>
      )}

      {budgetData && (
        <BudgetOverview budgetData={budgetData} onAddExpense={handleAddExpense} onDeleteExpense={handleDeleteExpense} />
      )}
    </div>
  );
};

export default Budget;
