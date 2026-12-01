import React, { useState } from 'react';
import { Clock, Plus, AlertCircle, Umbrella, Calendar, CheckCircle2, Circle, Trash2 } from 'lucide-react';

const ItineraryDrawer = ({
  itinerary = [],
  tripDestination = '',
  weatherCondition = 'clear',
  onAddActivity,
  onToggleComplete,
  onDeleteActivity
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [time, setTime] = useState('10:00');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Sightseeing');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const isRainyOrStormy =
    weatherCondition.toLowerCase().includes('rain') ||
    weatherCondition.toLowerCase().includes('thunder');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title) return;
    onAddActivity({ title, date, time, category, location, description });
    setTitle('');
    setLocation('');
    setDescription('');
    setShowAddForm(false);
  };

  return (
    <div className="surface-card rounded-2xl p-6 space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-amber-500" aria-hidden="true" />
            <h3 className="text-xs uppercase tracking-widest text-zinc-400 font-semibold">Trip Itinerary</h3>
          </div>
          <p className="text-xs text-zinc-300 mt-1">
            Scheduled activities for <strong className="text-white">{tripDestination}</strong>
          </p>
        </div>
      </div>

      {isRainyOrStormy && (
        <div role="status" className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center space-x-3 text-xs text-amber-200">
          <Umbrella className="w-4 h-4 text-amber-500 flex-shrink-0" aria-hidden="true" />
          <span>
            <strong>Weather Advisory:</strong> Rain or storms are forecasted. Outdoor activities may benefit from indoor backups.
          </span>
        </div>
      )}

      <div className="relative pl-6 border-l border-zinc-800 space-y-4">
        {itinerary.length > 0 ? (
          itinerary.map((item, idx) => {
            const isOutdoor = ['sightseeing', 'adventure', 'outdoor', 'nature'].includes((item.category || item.type || '').toLowerCase());
            const hasConflict = isRainyOrStormy && isOutdoor;
            return (
              <div key={item._id || idx} className="relative">
                <div className={`absolute -left-[29px] top-2 w-2.5 h-2.5 rounded-full border-2 bg-[#09090b] ${hasConflict ? 'border-amber-500' : 'border-white'}`} />
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center space-x-3">
                      {onToggleComplete && (
                        <button type="button" onClick={() => onToggleComplete(item)} className="text-zinc-400 hover:text-emerald-400">
                          {item.completed ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Circle className="w-4 h-4" />}
                        </button>
                      )}
                      <span className="text-xs font-mono text-amber-400 font-medium flex items-center space-x-1">
                        <Clock className="w-3 h-3" aria-hidden="true" />
                        <span>{item.date ? new Date(item.date).toLocaleDateString() : ''} · {item.time}</span>
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-[11px] capitalize font-medium px-2.5 py-0.5 rounded-full bg-zinc-800 text-zinc-300">
                        {item.category || item.type}
                      </span>
                      {onDeleteActivity && item._id && (
                        <button type="button" onClick={() => onDeleteActivity(item._id)} className="text-zinc-500 hover:text-rose-400">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <h4 className={`text-sm font-semibold mt-1.5 ${item.completed ? 'line-through text-zinc-500' : 'text-white'}`}>
                    {item.title || item.activity}
                  </h4>
                  {(item.location || item.description || item.notes) && (
                    <p className="text-xs text-zinc-400 mt-1">
                      {item.location ? `${item.location} — ` : ''}{item.description || item.notes}
                    </p>
                  )}
                  {hasConflict && (
                    <div className="mt-2.5 inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-[11px] text-amber-300">
                      <AlertCircle className="w-3 h-3 text-amber-500" aria-hidden="true" />
                      <span>Rain Alert: Consider an indoor alternative</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-xs text-zinc-500 py-4">No activities scheduled yet.</div>
        )}
      </div>

      {showAddForm ? (
        <form onSubmit={handleSubmit} className="p-4 rounded-xl bg-zinc-900 border border-zinc-800 space-y-3">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-white">Add Activity</h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div>
              <label className="text-[11px] text-zinc-400">Date</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-white" />
            </div>
            <div>
              <label className="text-[11px] text-zinc-400">Time</label>
              <input type="text" value={time} onChange={(e) => setTime(e.target.value)} placeholder="10:00" className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-white" />
            </div>
            <div>
              <label className="text-[11px] text-zinc-400">Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-white">
                <option value="Sightseeing">Sightseeing</option>
                <option value="Adventure">Adventure</option>
                <option value="Food">Food</option>
                <option value="Shopping">Shopping</option>
                <option value="Transportation">Transportation</option>
                <option value="Relaxation">Relaxation</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] text-zinc-400">Activity Title</label>
              <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Visit Hawa Mahal" className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-white" />
            </div>
            <div>
              <label className="text-[11px] text-zinc-400">Location / Notes</label>
              <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Old City, Jaipur" className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-white" />
            </div>
          </div>
          <div className="flex justify-end space-x-2 pt-2">
            <button type="button" onClick={() => setShowAddForm(false)} className="px-3 py-1 rounded-full text-xs text-zinc-400 hover:text-white">Cancel</button>
            <button type="submit" className="px-4 py-1.5 rounded-full bg-white text-zinc-950 font-medium text-xs hover:bg-zinc-200">Add Activity</button>
          </div>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setShowAddForm(true)}
          className="w-full py-2.5 rounded-xl border border-dashed border-zinc-700 hover:border-zinc-500 text-zinc-300 text-xs font-medium flex items-center justify-center space-x-1.5 transition-colors"
        >
          <Plus className="w-4 h-4 text-amber-500" aria-hidden="true" />
          <span>Add Activity</span>
        </button>
      )}
    </div>
  );
};

export default ItineraryDrawer;
