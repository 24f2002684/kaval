import React, { useEffect, useState } from 'react';
import { CloudRain, Wind, Waves } from 'lucide-react';
import { api } from '../../services/api';
import { SimulationState } from '../../types';
import { LeafletMap } from '../../components/LeafletMap';

export const RegionalMonitoringPage: React.FC = () => {
  const [sim, setSim] = useState<SimulationState | null>(null);
  const [switching, setSwitching] = useState(false);

  const load = () => {
    api.get<{ simulation: SimulationState }>('/monitoring/live').then((r) => setSim(r.simulation)).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const changeScenario = async (scenario: string) => {
    setSwitching(true);
    try {
      await api.post('/monitoring/scenario', { scenario });
      load();
    } finally {
      setSwitching(false);
    }
  };

  if (!sim) {
    return <div className="p-8 bg-white rounded-2xl border border-slate-200 text-sm text-slate-500">Loading regional disaster monitoring...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-navy-900">Regional Disaster Monitoring (Demo Control)</h2>
          <p className="text-xs text-slate-500">Switch regional scenario to test household alert escalation &amp; all-clear.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(['normal', 'cyclone_watch', 'severe_flood', 'all_clear'] as const).map((sc) => (
            <button
              key={sc}
              disabled={switching}
              onClick={() => changeScenario(sc)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold capitalize border ${
                sim.activeScenario === sc ? 'bg-navy-900 text-white border-navy-900' : 'bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              {sc.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Regional Rainfall</span>
            <CloudRain className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-navy-900 mt-2">{sim.rainfallMmHr} mm/hr</div>
          <div className="text-xs text-slate-500 mt-1">Accumulated: {sim.accumulatedRainfallMm} mm</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Sustained Winds</span>
            <Wind className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold text-navy-900 mt-2">{sim.windSpeedKmh} km/h</div>
          <div className="text-xs text-slate-500 mt-1">{sim.cycloneName}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>River Gauge Level</span>
            <Waves className="w-4 h-4 text-teal-deep" />
          </div>
          <div className="text-2xl font-bold text-navy-900 mt-2">{sim.riverLevelMeters} m</div>
          <div className="text-xs text-slate-500 mt-1">Danger mark: {sim.riverDangerMarkMeters} m</div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
        <h3 className="text-sm font-bold text-navy-900">Cyclone Trajectory Map (Sample Track)</h3>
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
              color: '#EA580C',
              dashArray: '5,5',
            },
          ]}
        />
      </div>
    </div>
  );
};
