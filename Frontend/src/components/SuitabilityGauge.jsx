import React from 'react';
import { getSuitabilityBadge } from '../utils/weatherThemes';
import { ShieldCheck, Compass, CheckCircle2, AlertTriangle, Lightbulb } from 'lucide-react';

const SuitabilityGauge = ({ suitability }) => {
  if (!suitability) return null;

  const {
    score = 80,
    factors = [],
    suggestedActivityTypes = [],
    tips = [],
    summary
  } = suitability;
  const badge = getSuitabilityBadge(score);

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="glass-surface rounded-2xl p-6 transition-all duration-300 hover:border-white/25 hover:shadow-2xl space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" aria-hidden="true" />
          <h3 className="text-xs uppercase tracking-widest text-zinc-400 font-semibold">
            Travel Suitability Score &amp; Remarks
          </h3>
        </div>
        <span className={`text-[11px] font-semibold px-3 py-0.5 rounded-full border ${badge.bgClass}`}>
          {badge.tier} Tier
        </span>
      </div>

      {/* Score Ring + Primary Verdict Box */}
      <div className="flex flex-col sm:flex-row items-center gap-5 bg-black/30 border border-white/10 rounded-2xl p-4">
        <div className="relative w-24 h-24 flex-shrink-0 flex items-center justify-center group">
          <svg className="w-full h-full -rotate-90 transition-transform duration-500 group-hover:scale-105" viewBox="0 0 100 100" aria-hidden="true">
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

        <div className="flex-1 space-y-2 text-center sm:text-left">
          <div className="text-base font-semibold text-white">{badge.label}</div>
          <p className="text-xs text-zinc-300 leading-relaxed">{summary || badge.summary}</p>
          {suggestedActivityTypes.length > 0 && (
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs text-zinc-200">
              <Compass className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" aria-hidden="true" />
              <span>Best for: {suggestedActivityTypes.join(', ')}</span>
            </div>
          )}
        </div>
      </div>

      {/* Structured Factor Remark Boxes */}
      {factors.length > 0 && (
        <div className="space-y-2">
          <p className="text-[11px] uppercase tracking-wider text-zinc-400 font-semibold">
            Meteorological Remarks
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {factors.map((f, i) => {
              const isPositive = f.impact === 'Positive';
              return (
                <div
                  key={i}
                  className={`p-3 rounded-xl border transition-all duration-200 hover:-translate-y-0.5 ${
                    isPositive
                      ? 'bg-emerald-500/10 border-emerald-500/25 hover:border-emerald-400/50'
                      : 'bg-amber-500/10 border-amber-500/25 hover:border-amber-400/50'
                  }`}
                >
                  <div className="flex items-center space-x-1.5 text-xs font-semibold text-white">
                    {isPositive ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" aria-hidden="true" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" aria-hidden="true" />
                    )}
                    <span>{f.name}</span>
                  </div>
                  <p className="text-[11px] text-zinc-300 mt-1 leading-snug">{f.detail}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Practical Travel Tip Box */}
      {tips.length > 0 && (
        <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10 flex items-start space-x-2.5 text-xs text-zinc-300">
          <Lightbulb className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
          <span><strong className="text-white">Travel Tip:</strong> {tips[0]}</span>
        </div>
      )}
    </div>
  );
};

export default SuitabilityGauge;
