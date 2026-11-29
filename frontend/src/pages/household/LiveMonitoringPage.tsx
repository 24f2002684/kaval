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
import { CloudRain, Wind, Waves, Clock, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { LeafletMap } from '../../components/LeafletMap';
import { RiskBadge } from '../../components/RiskBadge';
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
    return <div className="p-8 bg-white rounded-2xl border border-slate-200 text-sm text-slate-500">Loading live flood &amp; cyclone telemetry...</div>;
  }

  const { weather, simulation, rainfallSeries, householdPrediction, updatedAt } = data;

  return (
    <div className="space-y-6">
      {/* Demo Scenario Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Prototype Simulation Control (Demo Data)
          </div>
          <div className="text-xs text-slate-500">
            Live baseline from {weather.source} • Last updated: {new Date(updatedAt).toLocaleTimeString()}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'normal', label: 'Normal (Green)' },
            { id: 'cyclone_watch', label: 'Cyclone Watch (Orange)' },
            { id: 'severe_flood', label: 'Severe Flood (Red)' },
            { id: 'all_clear', label: 'All Clear (Green)' },
          ].map((s) => (
            <button
              key={s.id}
              disabled={switching}
              onClick={() => switchScenario(s.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                simulation?.activeScenario === s.id
                  ? 'bg-navy-900 text-white border-navy-900'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Monitoring Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Rainfall Intensity</span>
            <CloudRain className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-navy-900 mt-2">{simulation?.rainfallMmHr} mm/hr</div>
          <div className="text-xs text-slate-500 mt-1">24h Accumulated: {simulation?.accumulatedRainfallMm} mm</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Cyclone Wind Speed</span>
            <Wind className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold text-navy-900 mt-2">{simulation?.windSpeedKmh} km/h</div>
          <div className="text-xs text-slate-500 mt-1">{simulation?.cycloneName}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>River / Canal Level</span>
            <Waves className="w-4 h-4 text-teal-deep" />
          </div>
          <div className="text-2xl font-bold text-navy-900 mt-2">{simulation?.riverLevelMeters} m</div>
          <div className="text-xs text-slate-500 mt-1">Danger mark: {simulation?.riverDangerMarkMeters} m</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Household Prediction</span>
            <RefreshCw className="w-4 h-4 text-navy-900" />
          </div>
          <div className="mt-2">
            {householdPrediction && <RiskBadge stage={householdPrediction.stage} compact />}
          </div>
          <div className="text-xs text-slate-600 mt-2">Score: {householdPrediction?.riskScore ?? household?.riskScore}/100</div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h3 className="font-bold text-navy-900 text-sm mb-4">Rainfall Intensity &amp; Wind Progression (Demo)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={rainfallSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="time" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="rainfallMm" name="Rainfall (mm/hr)" stroke="#2563EB" fill="#DBEAFE" />
                <Area type="monotone" dataKey="windKmh" name="Wind (km/h)" stroke="#D97706" fill="#FEF3C7" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Cyclone Track Map */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
          <h3 className="font-bold text-navy-900 text-sm">Cyclone Trajectory &amp; Household Position (Sample Track)</h3>
          <LeafletMap
            center={[12.8, 80.5]}
            zoom={7}
            heightClass="h-64"
            markers={[
              ...(household
                ? [{ id: 'home', lat: household.coordinates.lat, lng: household.coordinates.lng, title: 'Your Household', color: 'red' as const }]
                : []),
              ...(simulation?.cycloneTrack || []).map((pt, idx) => ({
                id: `track-${idx}`,
                lat: pt.lat,
                lng: pt.lng,
                title: `${pt.timeLabel}: ${pt.category}`,
                subtitle: `Wind ${pt.windKmh} km/h`,
                color: 'orange' as const,
              })),
            ]}
            polylines={[
              {
                id: 'cyclone-path',
                coords: (simulation?.cycloneTrack || []).map((p) => [p.lat, p.lng]),
                color: '#EA580C',
                dashArray: '5,5',
                label: simulation?.cycloneName,
              },
            ]}
          />
        </div>
      </div>

      {/* Continuous Monitoring Timeline */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h3 className="font-bold text-navy-900 text-base mb-4 flex items-center gap-2">
          <Clock className="w-4 h-4 text-teal-deep" />
          <span>Continuous Situation Evolution Timeline</span>
        </h3>
        <div className="space-y-3">
          {(simulation?.timelineEvents || []).map((ev, i) => (
            <div key={i} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-navy-900">{ev.time}</span>
                  <span className="font-semibold text-sm text-navy-900">{ev.title}</span>
                </div>
                <p className="text-xs text-slate-600 mt-1">{ev.detail}</p>
              </div>
              <RiskBadge stage={ev.stage} compact />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
