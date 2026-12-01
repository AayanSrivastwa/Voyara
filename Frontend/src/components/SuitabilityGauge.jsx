import React from 'react';
import { getSuitabilityBadge } from '../utils/weatherThemes';
import { ShieldCheck, Compass, AlertCircle } from 'lucide-react';

const SuitabilityGauge = ({ suitability }) => {
  if (!suitability) return null;

  const { score = 80, factors = [], suggestedActivityTypes = [], summary } = suitability;
  const badge = getSuitabilityBadge(score);

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="glass-surface rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <ShieldCheck className="w-4 h-4 text-emerald-500" aria-hidden="true" />
          <h3 className="text-xs uppercase tracking-widest text-zinc-400 font-semibold">
            Travel Suitability Score
          </h3>
        </div>
        <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${badge.bgClass}`}>
          {badge.tier}
        </span>
      </div>

      <div className="flex items-center space-x-6">
        <div className="relative w-24 h-24 flex-shrink-0 flex items-center justify-center">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="50" r={radius} stroke="#27272a" strokeWidth="7" fill="transparent" />
            <circle
              cx="50"
              cy="50"
              r={radius}
              stroke={badge.color}
              strokeWidth="7"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
              className="transition-all duration-700 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-2xl font-semibold tracking-tight text-white font-mono">{score}</span>
            <span className="text-[10px] text-zinc-400 -mt-0.5">/ 100</span>
          </div>
        </div>

        <div className="flex-1 space-y-2.5">
          <div>
            <div className="text-sm font-semibold text-white">{badge.label}</div>
            <p className="text-xs text-zinc-300 mt-0.5 leading-relaxed">{summary || badge.summary}</p>
          </div>

          {suggestedActivityTypes.length > 0 && (
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-700 text-xs text-zinc-200">
              <Compass className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" aria-hidden="true" />
              <span>Recommended: {suggestedActivityTypes.join(', ')}</span>
            </div>
          )}
        </div>
      </div>

      {factors.length > 0 && (
        <div className="mt-4 pt-3 border-t border-zinc-800 flex flex-wrap gap-1.5">
          {factors.map((f, i) => (
            <span
              key={i}
              className="text-[11px] bg-zinc-900 border border-zinc-800 px-2.5 py-0.5 rounded-full text-zinc-300 flex items-center space-x-1"
            >
              <AlertCircle className="w-3 h-3 text-amber-500" aria-hidden="true" />
              <span>{f.name}: {f.detail}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export default SuitabilityGauge;
