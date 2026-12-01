import React, { useEffect, useState } from 'react';
import { CloudRain, Wind, Waves, Radio, RefreshCw } from 'lucide-react';
import { api } from '../../services/api';
import { SimulationState } from '../../types';
import { LeafletMap } from '../../components/LeafletMap';
import { LoadingState } from '../../components/LoadingState';

export const RegionalMonitoringPage: React.FC = () => {
  const [sim, setSim] = useState<SimulationState | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    setRefreshing(true);
    try {
      const r = await api.get<{ simulation: SimulationState }>('/monitoring/live');
      setSim(r.simulation);
    } catch {
      // ignore transient errors
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (!sim) {
    return <LoadingState message="Loading Regional Disaster Telemetry..." subtext="Syncing IDRN, Open-Meteo weather & GloFAS river gauges" />;
  }

  return (
    <div className="space-y-6 animate-page-switch">
      {/* Live Regional Monitoring Header */}
      <div className="telemetry-card rounded-2xl p-6 shadow-glass-md flex flex-wrap items-center justify-between gap-4">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/80 to-transparent" />
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#00E5D4] animate-pulse" />
            <h2 className="text-lg font-bold text-white tracking-tight">Regional Disaster Monitoring (Live IDRN &amp; Open-Meteo)</h2>
          </div>
          <p className="text-xs font-mono text-slate-400 mt-1">
            Automated district-level meteorological, river discharge, and IDRN resource telemetry.
          </p>
        </div>
        <button
          type="button"
          disabled={refreshing}
          onClick={load}
          className="btn-telemetry px-4 py-2 rounded-xl text-xs font-mono font-bold bg-[#0070FF] hover:bg-[#0EA5E9] text-white border border-sky-400/50 shadow-[0_0_16px_rgba(0,112,255,0.4)] flex items-center gap-2 cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>{refreshing ? 'Syncing Live...' : 'Refresh Live Telemetry'}</span>
        </button>
      </div>

      {/* 3 Telemetry Metrics */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="telemetry-card rounded-2xl p-5 shadow-glass-sm group">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/70 to-transparent" />
          <div className="flex items-center justify-between text-xs font-mono text-slate-400">
            <span className="uppercase tracking-wider">Regional Rainfall</span>
            <div className="w-8 h-8 rounded-xl bg-teal-500/15 border border-[#00E5D4]/30 flex items-center justify-center text-[#00E5D4]">
              <CloudRain className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black font-mono text-white mt-2 tracking-tight">
            {sim.rainfallMmHr} <span className="text-xs font-normal text-[#00E5D4]">mm/hr</span>
          </div>
          <div className="text-xs font-mono text-slate-400 mt-2">Accumulated 24h: {sim.accumulatedRainfallMm} mm</div>
        </div>

        <div className="telemetry-card rounded-2xl p-5 shadow-glass-sm group">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-amber-400/70 to-transparent" />
          <div className="flex items-center justify-between text-xs font-mono text-slate-400">
            <span className="uppercase tracking-wider">Sustained Winds</span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-400">
              <Wind className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black font-mono text-white mt-2 tracking-tight">
            {sim.windSpeedKmh} <span className="text-xs font-normal text-amber-400">km/h</span>
          </div>
          <div className="text-xs font-mono text-slate-400 mt-2">Active Track: {sim.cycloneName}</div>
        </div>

        <div className="telemetry-card rounded-2xl p-5 shadow-glass-sm group">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-sky-400/70 to-transparent" />
          <div className="flex items-center justify-between text-xs font-mono text-slate-400">
            <span className="uppercase tracking-wider">River Gauge Level</span>
            <div className="w-8 h-8 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-400">
              <Waves className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black font-mono text-white mt-2 tracking-tight">
            {sim.riverLevelMeters} <span className="text-xs font-normal text-sky-300">m</span>
          </div>
          <div className="text-xs font-mono text-slate-400 mt-2">Danger threshold: {sim.riverDangerMarkMeters} m</div>
        </div>
      </div>

      {/* Trajectory Map */}
      <div className="telemetry-card rounded-2xl p-6 shadow-glass-md space-y-4">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-sky-400/80 to-transparent" />
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Radio className="w-4 h-4 text-[#00E5D4] animate-pulse" />
            <span>Doppler Cyclone Trajectory Map (Bay of Bengal Track)</span>
          </h3>
          <span className="font-mono text-[10px] text-sky-300 px-2 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/30">
            IMD RADAR
          </span>
        </div>
        <LeafletMap
          center={[12.8, 80.6]}
          zoom={7}
          heightClass="h-80"
          markers={sim.cycloneTrack.map((pt, i) => ({
            id: `pt-${i}`,
            lat: pt.lat,
            lng: pt.lng,
            title: `${pt.timeLabel}: ${pt.category}`,
            subtitle: `Wind: ${pt.windKmh} km/h`,
            color: 'orange',
          }))}
          polylines={[
            {
              id: 'track',
              coords: sim.cycloneTrack.map((p) => [p.lat, p.lng]),
              color: '#F97316',
              dashArray: '5,5',
              label: 'Bay of Bengal Cyclone Trajectory',
              description: 'Projected storm track & wind intensity corridor',
            },
          ]}
        />
      </div>
    </div>
  );
};
