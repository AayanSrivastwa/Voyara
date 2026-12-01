import React, { useState } from 'react';
import { CloudSun } from 'lucide-react';

const ForecastChart = ({ forecast = [] }) => {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  if (!forecast || forecast.length === 0) return null;

  const width = 520;
  const height = 180;
  const padX = 36;
  const padTop = 28;
  const padBottom = 34;

  const temps = forecast.map((d) => Number(d.temp));
  const minT = Math.min(...temps) - 2;
  const maxT = Math.max(...temps) + 2;
  const range = Math.max(maxT - minT, 1);

  const points = forecast.map((item, idx) => {
    const x =
      forecast.length === 1
        ? width / 2
        : padX + (idx / (forecast.length - 1)) * (width - padX * 2);
    const y =
      padTop + (1 - (Number(item.temp) - minT) / range) * (height - padTop - padBottom);
    return { x, y, ...item };
  });

  const linePath = points.reduce((acc, pt, i, arr) => {
    if (i === 0) return `M ${pt.x} ${pt.y}`;
    const prev = arr[i - 1];
    const cx = (prev.x + pt.x) / 2;
    return `${acc} C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
  }, '');

  const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - padBottom} L ${points[0].x} ${height - padBottom} Z`;

  return (
    <div className="glass-surface rounded-2xl p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <CloudSun className="w-4 h-4 text-amber-500" aria-hidden="true" />
          <h3 className="text-xs uppercase tracking-widest text-zinc-400 font-semibold">
            Temperature Forecast Trajectory
          </h3>
        </div>
        <span className="text-[11px] font-mono text-zinc-400">
          {hoveredIdx !== null
            ? `${points[hoveredIdx].day} ${points[hoveredIdx].time || ''}: ${points[hoveredIdx].temp}°C`
            : 'Hover points for details'}
        </span>
      </div>

      <div className="w-full overflow-hidden">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-44 overflow-visible" role="img" aria-label="Temperature forecast curve">
          <defs>
            <linearGradient id="svgForecastFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {[0.25, 0.65].map((ratio, i) => {
            const y = padTop + ratio * (height - padTop - padBottom);
            return (
              <line
                key={i}
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke="#27272a"
                strokeDasharray="3 4"
                strokeWidth="1"
              />
            );
          })}

          <path d={areaPath} fill="url(#svgForecastFill)" />
          <path
            key={forecast.map((f) => f.temp).join('-')}
            d={linePath}
            fill="none"
            stroke="#f59e0b"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="animate-svg-draw"
          />

          {points.map((pt, idx) => {
            const isActive = hoveredIdx === idx;
            return (
              <g
                key={idx}
                tabIndex={0}
                role="button"
                aria-label={`${pt.day} ${pt.temp} degrees Celsius`}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onFocus={() => setHoveredIdx(idx)}
                onBlur={() => setHoveredIdx(null)}
                className="cursor-pointer focus:outline-none"
              >
                <circle cx={pt.x} cy={pt.y} r={isActive ? 14 : 10} fill="transparent" />
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isActive ? 5.5 : 3.5}
                  fill="#09090b"
                  stroke="#f59e0b"
                  strokeWidth="2.5"
                />
                <text x={pt.x} y={pt.y - 11} textAnchor="middle" className="fill-zinc-100 text-[11px] font-semibold font-mono">
                  {pt.temp}°
                </text>
                <text x={pt.x} y={height - 10} textAnchor="middle" className="fill-zinc-400 text-[10px]">
                  {pt.time || pt.day}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

export default ForecastChart;
