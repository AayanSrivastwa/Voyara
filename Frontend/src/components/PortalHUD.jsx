import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FALLBACK_PLACE_IMAGE, getSuitabilityBadge, formatCurrency } from '../utils/weatherThemes';
import {
  Thermometer,
  ShieldCheck,
  Calendar,
  Wallet,
  ArrowUpRight,
  Search,
  MapPin
} from 'lucide-react';

const PortalHUD = ({
  destinations = [],
  activeDestIndex = 0,
  regionFilter = 'All',
  onRegionChange,
  onSelectDest,
  onSearchCity,
  upcomingTrip,
  weatherDetails
}) => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const activeDest = destinations[activeDestIndex] || {
    name: 'Manali',
    country: 'India',
    region: 'India',
    temp: 14,
    weatherCondition: 'Clear',
    windSpeed: 3.1,
    description: 'Snow-capped Himalayan valleys, pine forests, and Solang adventure slopes.',
    image: FALLBACK_PLACE_IMAGE
  };

  const nextDestIndex = (activeDestIndex + 1) % (destinations.length || 1);
  const nextDest = destinations[nextDestIndex] || activeDest;

  const score = weatherDetails?.suitability?.score ?? 94;
  const suitabilityBadge = getSuitabilityBadge(score);
  const displayTemp = weatherDetails?.temperature ?? activeDest.temp;
  const displayCond = weatherDetails?.condition ?? activeDest.weatherCondition;
  const displayWind = weatherDetails?.windSpeed ?? activeDest.windSpeed ?? 3.1;
  const displayAdvice = weatherDetails?.suitability?.summary || suitabilityBadge.summary;

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -14;
    setTilt({ x, y });
  };

  const handleMouseLeave = () => setTilt({ x: 0, y: 0 });

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim() && onSearchCity) {
      onSearchCity(searchQuery.trim());
      setSearchQuery('');
    }
  };

  return (
    <section
      aria-label="Destination Explorer"
      className="relative w-full min-h-screen overflow-hidden flex flex-col justify-between p-5 sm:p-10"
    >
      {/* Full-Screen Landscape Image */}
      <img
        src={activeDest.image || FALLBACK_PLACE_IMAGE}
        alt={`${activeDest.name}, ${activeDest.country}`}
        referrerPolicy="no-referrer"
        onError={(e) => {
          e.currentTarget.src = FALLBACK_PLACE_IMAGE;
        }}
        className="absolute inset-0 w-full h-full object-cover transition-opacity duration-700"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/30 to-[#09090b]" />

      {/* Top Search + Region Filter + Plan Trip CTA */}
      <div className="pt-16 sm:pt-20 flex flex-col lg:flex-row items-center justify-between gap-3 z-10">
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
          <form
            onSubmit={handleSearchSubmit}
            role="search"
            className="w-full sm:w-80 flex items-center glass-pill rounded-full px-4 py-2 shadow-lg focus-within:ring-2 focus-within:ring-amber-500/60"
          >
            <Search className="w-4 h-4 text-zinc-400 mr-2.5 flex-shrink-0" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Udaipur, Shimla, Tokyo..."
              aria-label="City name"
              className="w-full bg-transparent text-sm text-white placeholder-zinc-400 focus:outline-none"
            />
            <button
              type="submit"
              className="text-xs font-medium px-3.5 py-1.5 rounded-full bg-white text-zinc-950 hover:bg-zinc-200 transition-colors"
            >
              Go
            </button>
          </form>

          <div
            role="group"
            aria-label="Filter destinations by region"
            className="glass-pill p-1 rounded-full flex items-center space-x-1 shadow-lg"
          >
            {['All', 'India', 'International'].map((region) => (
              <button
                key={region}
                type="button"
                onClick={() => onRegionChange && onRegionChange(region)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  regionFilter === region
                    ? 'bg-white text-zinc-950'
                    : 'text-zinc-300 hover:text-white hover:bg-white/10'
                }`}
              >
                {region}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate(`/trips?newDestination=${encodeURIComponent(activeDest.name)}`)}
          className="btn-sheen px-5 py-2.5 rounded-full bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-xs transition-all duration-300 hover:scale-105 shadow-lg flex items-center space-x-2"
        >
          <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Plan Trip to {activeDest.name}</span>
        </button>
      </div>

      {/* Center Stage: Destination List + Rounded 80px 3D Portal Window + Right Card */}
      <div className="my-auto py-6 flex flex-col lg:flex-row items-center justify-between z-10 gap-8">
        <div className="flex flex-row lg:flex-col items-center lg:items-start gap-2 overflow-x-auto max-w-full pb-2 lg:pb-0">
          {destinations.slice(0, 7).map((dest, idx) => {
            const isActive = idx === activeDestIndex;
            return (
              <button
                key={`${dest.name}-${idx}`}
                type="button"
                onClick={() => onSelectDest(idx)}
                className={`flex items-center space-x-2.5 px-3.5 py-1.5 rounded-full transition-all text-left whitespace-nowrap ${
                  isActive
                    ? 'glass-pill text-white font-semibold shadow-lg'
                    : 'text-zinc-300 hover:text-white'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${isActive ? 'bg-amber-400' : 'bg-white/35'}`} />
                <span className="text-sm">{dest.name}</span>
                <span className="text-[11px] font-mono text-zinc-300">{dest.temp}°C</span>
              </button>
            );
          })}
        </div>

        {/* Center Rounded-Pill 3D Portal Window */}
        <button
          type="button"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          onClick={() => onSelectDest(nextDestIndex)}
          aria-label={`Switch destination to ${nextDest.name}`}
          style={{
            transform: `perspective(1000px) rotateX(${tilt.y}deg) rotateY(${tilt.x}deg)`,
            transition: 'transform 0.2s cubic-bezier(0.22, 1, 0.36, 1)'
          }}
          className="animate-float-slow animate-pulse-glow relative group cursor-pointer w-64 h-76 sm:w-72 sm:h-80 rounded-[80px] overflow-hidden border border-white/25 flex-shrink-0 text-left"
        >
          <img
            src={nextDest.image || FALLBACK_PLACE_IMAGE}
            alt={nextDest.name}
            referrerPolicy="no-referrer"
            onError={(e) => {
              e.currentTarget.src = FALLBACK_PLACE_IMAGE;
            }}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/15" />

          <div className="relative h-full p-6 flex flex-col justify-between items-center text-center text-white">
            <span className="text-[11px] font-medium px-3 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/20">
              Next · {nextDest.country}
            </span>

            <div>
              <p className="text-2xl font-semibold tracking-tight">{nextDest.name}</p>
              <p className="text-xs text-white/80 mt-0.5">
                {nextDest.temp}°C · {nextDest.weatherCondition}
              </p>
            </div>

            <span className="inline-flex items-center space-x-1 text-xs font-medium bg-white text-zinc-950 px-3.5 py-1.5 rounded-full">
              <span>Explore</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </div>
        </button>

        {/* Right Info / Upcoming Trip Card */}
        <div className="hidden lg:block w-64">
          {upcomingTrip ? (
            <div
              onClick={() => navigate(`/trips/${upcomingTrip._id}`)}
              className="glass-surface rounded-2xl p-4 shadow-lg cursor-pointer hover:border-white/30 transition-colors space-y-2"
            >
              <div className="flex items-center justify-between text-[11px] text-amber-400 font-medium">
                <span>Upcoming Trip</span>
                <span className="font-mono">{upcomingTrip.countdownText}</span>
              </div>
              <p className="text-base font-semibold text-white">{upcomingTrip.destination}</p>
              <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-amber-400 rounded-full"
                  style={{ width: `${Math.min(100, upcomingTrip.budgetUtilization || 0)}%` }}
                />
              </div>
              <p className="text-[11px] text-zinc-300 font-mono">
                {formatCurrency(upcomingTrip.totalSpent)} / {formatCurrency(upcomingTrip.budget)}
              </p>
            </div>
          ) : (
            <div className="glass-surface rounded-2xl p-4 shadow-lg text-xs text-zinc-300 space-y-1.5">
              <p className="font-semibold text-white flex items-center space-x-1.5">
                <MapPin className="w-3.5 h-3.5 text-amber-400" />
                <span>India &amp; Beyond</span>
              </p>
              <p className="text-zinc-300 leading-relaxed">
                Browse Indian getaways or switch to International to compare live weather scores.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Split Anchor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pt-4 z-10">
        <div className="lg:col-span-6 animate-fade-up">
          <p className="text-xs font-medium tracking-wide uppercase text-zinc-300 mb-1.5">
            {activeDest.country} — LIVE WEATHER &amp; TRAVEL INTELLIGENCE
          </p>
          <h1 className="font-semibold tracking-tight text-white leading-[0.92] text-5xl sm:text-7xl lg:text-8xl">
            {activeDest.name}
          </h1>
        </div>

        <div className="lg:col-span-6 glass-surface card-interactive rounded-2xl p-5 shadow-lg space-y-2.5 animate-fade-up" style={{ animationDelay: '100ms' }}>
          <div className="grid grid-cols-[120px_1fr] items-center text-xs pb-2.5 border-b border-white/10">
            <span className="text-zinc-400 font-medium flex items-center space-x-1.5">
              <Thermometer className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
              <span>Weather</span>
            </span>
            <span className="text-white font-medium flex items-center space-x-2">
              <span className="font-mono font-semibold text-sm">{displayTemp}°C</span>
              <span className="opacity-40">·</span>
              <span>{displayCond}</span>
              <span className="opacity-40">·</span>
              <span className="text-zinc-300 font-mono">{displayWind} m/s</span>
            </span>
          </div>

          <div className="grid grid-cols-[120px_1fr] items-center text-xs pb-2.5 border-b border-white/10">
            <span className="text-zinc-400 font-medium flex items-center space-x-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              <span>Suitability</span>
            </span>
            <div className="flex items-center space-x-2 min-w-0">
              <span className="font-mono font-semibold text-sm text-white">{score}/100</span>
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${suitabilityBadge.bgClass}`}>
                {suitabilityBadge.tier}
              </span>
              <span className="hidden sm:inline text-zinc-300 truncate">{displayAdvice}</span>
            </div>
          </div>

          <div className="grid grid-cols-[120px_1fr] items-center text-xs pb-2.5 border-b border-white/10">
            <span className="text-zinc-400 font-medium flex items-center space-x-1.5">
              <Calendar className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
              <span>Next Trip</span>
            </span>
            <span className="text-white font-medium">
              {upcomingTrip ? (
                <span className="font-mono text-amber-400 font-semibold">
                  {upcomingTrip.destination} · {upcomingTrip.countdownText}
                </span>
              ) : (
                <span className="text-zinc-400">No upcoming trip scheduled</span>
              )}
            </span>
          </div>

          <div className="grid grid-cols-[120px_1fr] items-center text-xs">
            <span className="text-zinc-400 font-medium flex items-center space-x-1.5">
              <Wallet className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              <span>Budget</span>
            </span>
            <span className="text-white font-medium">
              {upcomingTrip ? (
                <span className="font-mono">
                  {formatCurrency(upcomingTrip.totalSpent)} / {formatCurrency(upcomingTrip.budget)} ({upcomingTrip.budgetUtilization}%)
                </span>
              ) : (
                <span className="text-zinc-400">Create a trip to track INR expenses</span>
              )}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PortalHUD;
