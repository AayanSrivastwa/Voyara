import React, { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];
const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

const toDateStr = (y, m, d) =>
  `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

const formatDisplayDate = (isoStr) => {
  if (!isoStr) return 'Select date';
  const [y, m, d] = isoStr.split('-').map(Number);
  if (!y || !m || !d) return isoStr;
  return `${String(d).padStart(2, '0')} ${MONTHS[m - 1].slice(0, 3)} ${y}`;
};

const CalendarPicker = ({ label, value, minDate, onChange }) => {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  const initialDate = value ? new Date(`${value}T00:00:00`) : new Date();
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());

  useEffect(() => {
    if (value) {
      const dt = new Date(`${value}T00:00:00`);
      if (!isNaN(dt.getTime())) {
        setViewYear(dt.getFullYear());
        setViewMonth(dt.getMonth());
      }
    }
  }, [value]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const cells = [];
  for (let i = 0; i < firstDayOfMonth; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const now = new Date();
  const todayIso = toDateStr(now.getFullYear(), now.getMonth(), now.getDate());

  return (
    <div ref={wrapperRef} className="relative">
      {label && (
        <label className="block text-xs font-medium text-zinc-300 mb-1">{label}</label>
      )}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-zinc-600 text-white text-xs font-mono flex items-center justify-between transition-colors"
      >
        <span>{formatDisplayDate(value)}</span>
        <Calendar className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
      </button>

      {open && (
        <div className="absolute left-0 mt-2 z-50 w-64 bg-zinc-900 border border-zinc-700 rounded-2xl p-3.5 shadow-2xl">
          <div className="flex items-center justify-between mb-3">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Previous month"
              className="p-1 rounded-lg hover:bg-zinc-800 text-zinc-300"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-semibold text-white">
              {MONTHS[viewMonth]} {viewYear}
            </span>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Next month"
              className="p-1 rounded-lg hover:bg-zinc-800 text-zinc-300"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
            {WEEKDAYS.map((w) => (
              <span key={w} className="text-[10px] font-medium text-zinc-500">
                {w}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {cells.map((day, idx) => {
              if (!day) return <span key={`empty-${idx}`} />;
              const cellIso = toDateStr(viewYear, viewMonth, day);
              const isDisabled = minDate ? cellIso < minDate : false;
              const isSelected = value === cellIso;
              const isToday = todayIso === cellIso;

              return (
                <button
                  key={cellIso}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => {
                    onChange(cellIso);
                    setOpen(false);
                  }}
                  className={`h-7 w-7 mx-auto rounded-lg text-[11px] font-mono flex items-center justify-center transition-colors ${
                    isDisabled
                      ? 'text-zinc-600 cursor-not-allowed'
                      : isSelected
                      ? 'bg-amber-500 text-zinc-950 font-semibold'
                      : isToday
                      ? 'border border-amber-500/60 text-amber-300 hover:bg-zinc-800'
                      : 'text-zinc-200 hover:bg-zinc-800'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarPicker;
