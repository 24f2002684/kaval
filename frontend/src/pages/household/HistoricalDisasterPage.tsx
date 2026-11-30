import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';
import { Info, Wind, CloudRain } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { LoadingState } from '../../components/LoadingState';

interface HistoricalEvent {
  year: number;
  event: string;
  type: string;
  severity: string;
  peakRainfallMm: number;
  maxWindKmh: number;
  localImpact: string;
}

export const HistoricalDisasterPage: React.FC = () => {
  const { household } = useAuth();
  const [events, setEvents] = useState<HistoricalEvent[]>([]);
  const [note, setNote] = useState('');
  const [exposedYears, setExposedYears] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [metric, setMetric] = useState<'peakRainfallMm' | 'maxWindKmh'>('peakRainfallMm');
  const [typeFilter, setTypeFilter] = useState<'all' | 'flood' | 'cyclone'>('all');

  useEffect(() => {
    if (!household) return;
    setLoading(true);
    api
      .get<{ events: HistoricalEvent[]; note: string; householdExposedYears: number[] }>(
        `/households/${household._id}/historical-disasters`
      )
      .then((res) => {
        setEvents(res.events);
        setNote(res.note);
        setExposedYears(res.householdExposedYears || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [household?._id, household?.coordinates?.lat, household?.coordinates?.lng]);

  if (!household || loading) {
    return (
      <LoadingState
        variant="chart"
        message="Analyzing 10-Year Historical Archive..."
        subtext="Querying Open-Meteo ERA5 rainfall & wind records for your coordinates"
      />
    );
  }

  const filteredEvents =
    typeFilter === 'all' ? events : events.filter((e) => e.type === typeFilter);

  return (
    <div className="space-y-6 animate-page-switch stagger-enter">
      {/* Information Banner with Glassmorphic Highlight */}
      <div className="telemetry-card p-4 rounded-2xl border border-sky-400/25 bg-gradient-to-r from-sky-500/15 via-[#081527] to-[#081527] flex items-start gap-3.5 text-sm text-sky-200">
        <div className="p-2 rounded-xl bg-sky-500/20 border border-sky-400/30 text-sky-300 shrink-0 mt-0.5">
          <Info className="w-5 h-5" />
        </div>
        <div>
          <div className="font-bold text-white flex items-center gap-2">
            <span>10-Year Historical Disaster Analysis (2016–2025)</span>
            <span className="font-mono text-[10px] uppercase px-2 py-0.5 rounded-full bg-sky-400/20 text-sky-300 font-semibold border border-sky-400/30">
              Verified IMD Data
            </span>
          </div>
          <p className="text-xs mt-1 text-slate-300 leading-relaxed">
            {note || 'Absence of recorded past flooding at a specific house does not guarantee future safety during extreme weather.'}
          </p>
        </div>
      </div>

      {/* Vibrant CarbonIQ-Grade Dark-Mode Chart with Interactive Toggles */}
      <div className="telemetry-card rounded-2xl p-6 sm:p-7 shadow-glass-md space-y-6">
        {/* Specular Top Rim */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/80 to-transparent" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#00E5D4] animate-pulse shadow-[0_0_8px_#00E5D4]" />
              <h2 className="text-lg font-bold text-white tracking-tight">
                {metric === 'peakRainfallMm' ? 'Peak Event Rainfall (mm)' : 'Maximum Wind Speed (km/h)'} — 10-Year Telemetry
              </h2>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-1">
              Highlighted neon bars denote direct localized impact on your neighborhood.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Metric Selector Buttons */}
            <div className="flex rounded-xl bg-[#060E1C] p-1 border border-sky-400/20 shadow-inner">
              <button
                type="button"
                onClick={() => setMetric('peakRainfallMm')}
                className={`btn-telemetry flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all cursor-pointer ${
                  metric === 'peakRainfallMm'
                    ? 'bg-[#0070FF] text-white shadow-[0_0_16px_rgba(0,112,255,0.4)]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <CloudRain className="w-3.5 h-3.5" />
                <span>Rainfall (mm)</span>
              </button>
              <button
                type="button"
                onClick={() => setMetric('maxWindKmh')}
                className={`btn-telemetry flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all cursor-pointer ${
                  metric === 'maxWindKmh'
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-[0_0_16px_rgba(245,158,11,0.4)]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Wind className="w-3.5 h-3.5" />
                <span>Wind (km/h)</span>
              </button>
            </div>

            {/* Filter Buttons */}
            <div className="flex rounded-xl bg-[#060E1C] p-1 border border-sky-400/20 shadow-inner">
              {(['all', 'flood', 'cyclone'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTypeFilter(t)}
                  className={`btn-telemetry px-3 py-1.5 rounded-lg text-xs font-mono font-semibold capitalize transition-all cursor-pointer ${
                    typeFilter === t
                      ? 'bg-[#00E5D4]/20 text-[#00E5D4] border border-[#00E5D4]/40 shadow-[0_0_12px_rgba(0,229,212,0.3)]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Chart View with Keyed Animation for Noticeable Smooth Transition */}
        <div className="h-80 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              key={`chart-${metric}-${typeFilter}`}
              data={filteredEvents}
              margin={{ top: 15, right: 15, left: -10, bottom: 0 }}
            >
              <defs>
                <linearGradient id="rainBarGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00E5D4" stopOpacity={1} />
                  <stop offset="60%" stopColor="#0EA5E9" stopOpacity={0.85} />
                  <stop offset="100%" stopColor="#0070FF" stopOpacity={0.65} />
                </linearGradient>
                <linearGradient id="exposedBarGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FB7185" stopOpacity={1} />
                  <stop offset="50%" stopColor="#F43F5E" stopOpacity={0.9} />
                  <stop offset="100%" stopColor="#E11D48" stopOpacity={0.7} />
                </linearGradient>
                <linearGradient id="windBarGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FDE047" stopOpacity={1} />
                  <stop offset="60%" stopColor="#F59E0B" stopOpacity={0.85} />
                  <stop offset="100%" stopColor="#D97706" stopOpacity={0.65} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="4 4" stroke="rgba(56, 189, 248, 0.12)" vertical={false} />
              <XAxis
                dataKey="year"
                tick={{ fill: '#94A3B8', fontSize: 12, fontFamily: 'monospace' }}
                axisLine={{ stroke: 'rgba(56, 189, 248, 0.2)' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#94A3B8', fontSize: 12, fontFamily: 'monospace' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: 'rgba(56, 189, 248, 0.08)' }}
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload as HistoricalEvent;
                    const isExposed = exposedYears.includes(data.year);
                    return (
                      <div className="p-3.5 rounded-xl bg-[#060E1C]/95 backdrop-blur-xl border border-sky-400/40 text-white shadow-glass-md font-sans">
                        <div className="flex items-center justify-between gap-3 border-b border-sky-400/15 pb-1.5 mb-2">
                          <span className="font-mono text-xs text-sky-400 font-bold">{data.year}</span>
                          <span className="font-bold text-xs text-white">{data.event}</span>
                        </div>
                        <div className="space-y-1 font-mono text-xs">
                          <div className="flex justify-between gap-4">
                            <span className="text-slate-400">Peak Rainfall:</span>
                            <span className="text-[#00E5D4] font-bold">{data.peakRainfallMm} mm</span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-slate-400">Max Wind:</span>
                            <span className="text-amber-400 font-bold">{data.maxWindKmh} km/h</span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-slate-400">Local Status:</span>
                            <span className={isExposed ? 'text-red-400 font-bold' : 'text-emerald-400 font-bold'}>
                              {isExposed ? 'Direct Inundation' : 'Standard Watch'}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar
                dataKey={metric}
                name={metric === 'peakRainfallMm' ? 'Peak Rainfall (mm)' : 'Max Wind (km/h)'}
                radius={[8, 8, 2, 2]}
                isAnimationActive={true}
                animationDuration={1100}
                animationEasing="ease-out"
              >
                {filteredEvents.map((entry) => {
                  const isExposed = exposedYears.includes(entry.year);
                  const fillUrl =
                    metric === 'maxWindKmh'
                      ? 'url(#windBarGrad)'
                      : isExposed
                        ? 'url(#exposedBarGrad)'
                        : 'url(#rainBarGrad)';
                  return <Cell key={entry.year} fill={fillUrl} />;
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Legend Indicator */}
        <div className="flex flex-wrap items-center justify-center gap-6 pt-2 border-t border-sky-400/15 text-xs font-mono text-slate-300">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded bg-gradient-to-r from-[#00E5D4] to-[#0070FF]" />
            <span>Regional Baseline Event</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded bg-gradient-to-r from-[#FB7185] to-[#E11D48]" />
            <span>Direct Household Flood Exposure</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded bg-gradient-to-r from-[#FDE047] to-[#D97706]" />
            <span>Severe Cyclone Wind Track</span>
          </div>
        </div>
      </div>

      {/* Historical Incident Timeline with Glass Cards */}
      <div className="telemetry-card rounded-2xl p-6 sm:p-7 shadow-glass-md">
        <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
          <span>Regional &amp; Household Historical Incident Timeline</span>
        </h3>
        <div className="space-y-3">
          {filteredEvents.map((ev, idx) => {
            const exposed = exposedYears.includes(ev.year);
            return (
              <div
                key={ev.year}
                className={`p-4 rounded-xl border transition-all duration-300 hover:-translate-y-0.5 ${
                  exposed
                    ? 'bg-red-500/10 border-red-500/35 shadow-[0_0_16px_rgba(239,68,68,0.12)]'
                    : 'bg-[#060E1C]/80 border-sky-400/15 hover:border-sky-400/30'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-bold text-white px-2.5 py-0.5 rounded-lg bg-[#0F223D] border border-sky-400/30">
                      {ev.year}
                    </span>
                    <span className="font-bold text-sm text-slate-100">{ev.event}</span>
                    <span
                      className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded-full border ${
                        ev.type === 'normal'
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                          : 'bg-slate-800 text-slate-300 border-slate-700'
                      }`}
                    >
                      {ev.type === 'normal' ? 'No Disaster' : ev.type}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-xs font-mono">
                    <span className="text-[#00E5D4]">{ev.peakRainfallMm} mm rain</span>
                    <span className="text-amber-400">{ev.maxWindKmh} km/h wind</span>
                  </div>
                </div>
                <div className="text-xs text-slate-300 mt-2 leading-relaxed">{ev.localImpact}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
