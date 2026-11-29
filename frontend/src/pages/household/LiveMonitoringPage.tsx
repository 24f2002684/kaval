import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { CloudRain, Wind, Waves, Clock, RefreshCw, Zap, Radio, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { LeafletMap } from '../../components/LeafletMap';
import { RiskBadge } from '../../components/RiskBadge';
import { LoadingState } from '../../components/LoadingState';
import { RiskStage, SimulationState } from '../../types';

interface LiveResponse {
  weather: {
    source: string;
    temperatureC: number;
    humidityPct: number;
    precipitationMm: number;
    windSpeedKmh: number;
  };
  simulation: SimulationState;
  rainfallSeries: Array<{ time: string; rainfallMm: number; windKmh: number; riverMeters: number }>;
  householdPrediction: {
    stage: RiskStage;
    riskScore: number;
    title: string;
    potentialImpact: string;
    recommendedAction: string;
  } | null;
  updatedAt: string;
}

export const LiveMonitoringPage: React.FC = () => {
  const { household, refreshProfile } = useAuth();
  const [data, setData] = useState<LiveResponse | null>(null);
  const [switching, setSwitching] = useState(false);
  const [chartView, setChartView] = useState<'both' | 'rainfall' | 'wind'>('both');

  const loadData = () => {
    const lat = household?.coordinates.lat || 12.9781;
    const lng = household?.coordinates.lng || 80.2202;
    api.get<LiveResponse>(`/monitoring/live?lat=${lat}&lng=${lng}`).then(setData).catch(() => {});
  };

  useEffect(() => {
    loadData();
  }, [household?._id]);

  const switchScenario = async (scenario: string) => {
    setSwitching(true);
    try {
      await api.post('/monitoring/scenario', { scenario });
      await refreshProfile();
      loadData();
    } finally {
      setSwitching(false);
    }
  };

  if (!data) {
    return <LoadingState message="Loading Live Flood & Cyclone Telemetry..." subtext="Fetching Open-Meteo weather & regional radar track" />;
  }

  const { weather, simulation, rainfallSeries, householdPrediction, updatedAt } = data;

  return (
    <div className="space-y-6 animate-page-switch">
      {/* CarbonIQ Scenario Controller Bar */}
      <div className="telemetry-card rounded-2xl p-5 shadow-glass-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Specular Top Rim */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/80 to-transparent" />

        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#00E5D4] animate-pulse shadow-[0_0_8px_#00E5D4]" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300">
              Prototype Simulation Control (Live Engine)
            </span>
          </div>
          <div className="text-xs text-slate-400 font-mono mt-1">
            Feed: <strong className="text-sky-300">{weather.source}</strong> &bull; Synced: {new Date(updatedAt).toLocaleTimeString()}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'normal', label: 'Normal (Green)', color: 'border-emerald-500/40 text-emerald-300' },
            { id: 'cyclone_watch', label: 'Cyclone Watch (Orange)', color: 'border-amber-500/40 text-amber-300' },
            { id: 'severe_flood', label: 'Severe Flood (Red)', color: 'border-red-500/40 text-red-300' },
            { id: 'all_clear', label: 'All Clear (Green)', color: 'border-teal-500/40 text-teal-300' },
          ].map((s) => (
            <button
              key={s.id}
              disabled={switching}
              onClick={() => switchScenario(s.id)}
              className={`btn-telemetry px-3 py-1.5 rounded-xl text-xs font-mono font-semibold border transition-all cursor-pointer ${
                simulation?.activeScenario === s.id
                  ? 'bg-[#0070FF] text-white border-sky-400 shadow-[0_0_18px_rgba(0,112,255,0.45)] scale-[1.02]'
                  : 'bg-[#060E1C] text-slate-300 border-sky-400/20 hover:border-sky-400/40 hover:bg-[#0c1a2e]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* 4 CarbonIQ-Grade KPI Cards with Glowing Badges */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Rainfall */}
        <div className="telemetry-card rounded-2xl p-5 shadow-glass-sm group">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/70 to-transparent" />
          <div className="flex items-center justify-between text-xs font-mono text-slate-400">
            <span className="uppercase tracking-wider">Rainfall Intensity</span>
            <div className="w-8 h-8 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-400 shadow-[0_0_12px_rgba(14,165,233,0.3)]">
              <CloudRain className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black font-mono text-white mt-2 tracking-tight">
            {simulation?.rainfallMmHr} <span className="text-xs font-normal text-sky-300">mm/hr</span>
          </div>
          <div className="text-xs font-mono text-slate-400 mt-2 flex items-center justify-between">
            <span>24h Accum:</span>
            <span className="text-[#00E5D4] font-bold">{simulation?.accumulatedRainfallMm} mm</span>
          </div>
        </div>

        {/* Card 2: Cyclone Wind */}
        <div className="telemetry-card rounded-2xl p-5 shadow-glass-sm group">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-amber-400/70 to-transparent" />
          <div className="flex items-center justify-between text-xs font-mono text-slate-400">
            <span className="uppercase tracking-wider">Cyclone Wind</span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.3)]">
              <Wind className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black font-mono text-white mt-2 tracking-tight">
            {simulation?.windSpeedKmh} <span className="text-xs font-normal text-amber-300">km/h</span>
          </div>
          <div className="text-xs font-mono text-slate-400 mt-2 truncate">
            Track: <strong className="text-amber-300">{simulation?.cycloneName}</strong>
          </div>
        </div>

        {/* Card 3: River Level */}
        <div className="telemetry-card rounded-2xl p-5 shadow-glass-sm group">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/70 to-transparent" />
          <div className="flex items-center justify-between text-xs font-mono text-slate-400">
            <span className="uppercase tracking-wider">River / Canal Level</span>
            <div className="w-8 h-8 rounded-xl bg-teal-500/15 border border-[#00E5D4]/30 flex items-center justify-center text-[#00E5D4] shadow-[0_0_12px_rgba(0,229,212,0.3)]">
              <Waves className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black font-mono text-white mt-2 tracking-tight">
            {simulation?.riverLevelMeters} <span className="text-xs font-normal text-[#00E5D4]">meters</span>
          </div>
          <div className="text-xs font-mono text-slate-400 mt-2 flex items-center justify-between">
            <span>Danger mark:</span>
            <span className="text-red-400 font-bold">{simulation?.riverDangerMarkMeters} m</span>
          </div>
        </div>

        {/* Card 4: Household Prediction */}
        <div className="telemetry-card rounded-2xl p-5 shadow-glass-sm group">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-sky-400/70 to-transparent" />
          <div className="flex items-center justify-between text-xs font-mono text-slate-400">
            <span className="uppercase tracking-wider">Household Risk</span>
            <div className="w-8 h-8 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-400 shadow-[0_0_12px_rgba(14,165,233,0.3)]">
              <RefreshCw className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2.5">
            {householdPrediction && <RiskBadge stage={householdPrediction.stage} compact />}
          </div>
          <div className="text-xs font-mono text-slate-300 mt-2 flex items-center justify-between">
            <span>Score:</span>
            <span className="font-bold text-white">{householdPrediction?.riskScore ?? household?.riskScore} / 100</span>
          </div>
        </div>
      </div>

      {/* Progression Chart & Live Doppler Map */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Animated Area Chart */}
        <div className="telemetry-card rounded-2xl p-6 shadow-glass-md space-y-4">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/80 to-transparent" />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#00E5D4] animate-pulse" />
              <h3 className="font-bold text-white text-sm">Precipitation &amp; Wind Curve (Telemetry)</h3>
            </div>
            <div className="flex rounded-xl bg-[#060E1C] p-1 border border-sky-400/20 shadow-inner">
              {(['both', 'rainfall', 'wind'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setChartView(v)}
                  className={`btn-telemetry px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold capitalize transition-all cursor-pointer ${
                    chartView === v
                      ? 'bg-[#0070FF] text-white shadow-[0_0_12px_rgba(0,112,255,0.4)]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                key={`area-${chartView}`}
                data={rainfallSeries}
                margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="rainAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00E5D4" stopOpacity={0.7} />
                    <stop offset="95%" stopColor="#0070FF" stopOpacity={0.05} />
                  </linearGradient>
                  <linearGradient id="windAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.65} />
                    <stop offset="95%" stopColor="#D97706" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(56, 189, 248, 0.12)" />
                <XAxis dataKey="time" tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'monospace' }} />
                <YAxis tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'monospace' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#060E1C',
                    border: '1px solid rgba(56, 189, 248, 0.35)',
                    borderRadius: '12px',
                    color: '#F8FAFC',
                    fontSize: '12px',
                    fontFamily: 'monospace',
                  }}
                />
                {(chartView === 'both' || chartView === 'rainfall') && (
                  <Area
                    type="monotone"
                    dataKey="rainfallMm"
                    name="Rainfall (mm/hr)"
                    stroke="#00E5D4"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#rainAreaGrad)"
                    isAnimationActive={true}
                    animationDuration={1000}
                  />
                )}
                {(chartView === 'both' || chartView === 'wind') && (
                  <Area
                    type="monotone"
                    dataKey="windKmh"
                    name="Wind Speed (km/h)"
                    stroke="#F59E0B"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#windAreaGrad)"
                    isAnimationActive={true}
                    animationDuration={1000}
                  />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live Map */}
        <div className="telemetry-card rounded-2xl p-6 shadow-glass-md space-y-4">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#0070FF]/80 to-transparent" />
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white text-sm flex items-center gap-2">
              <Radio className="w-4 h-4 text-[#00E5D4] animate-pulse" />
              <span>Regional Doppler &amp; Household Radar Track</span>
            </h3>
            <span className="font-mono text-[10px] text-sky-300 px-2 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/30">
              LIVE SENSORS
            </span>
          </div>

          <LeafletMap
            center={[household?.coordinates.lat || 12.9781, household?.coordinates.lng || 80.2202]}
            zoom={13}
            heightClass="h-72"
            markers={[
              {
                id: 'home',
                lat: household?.coordinates.lat || 12.9781,
                lng: household?.coordinates.lng || 80.2202,
                title: 'Your Household',
                subtitle: `Risk: ${household?.currentRiskStage.toUpperCase()}`,
                color: household?.currentRiskStage === 'red' ? 'red' : household?.currentRiskStage === 'orange' ? 'orange' : 'teal',
              },
            ]}
          />
        </div>
      </div>
    </div>
  );
};
