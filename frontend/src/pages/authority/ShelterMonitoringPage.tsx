import React, { useEffect, useState } from 'react';
import { Building2, Plus, Minus, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { api } from '../../services/api';
import { Shelter } from '../../types';
import { LoadingState } from '../../components/LoadingState';

export const ShelterMonitoringPage: React.FC = () => {
  const [shelters, setShelters] = useState<Shelter[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    api
      .get<{ shelters: Shelter[] }>('/shelters')
      .then((r) => setShelters(r.shelters))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return <LoadingState message="Loading Shelter Capacity..." subtext="Syncing live headcounts & wheelchair accessibility status" />;
  }

  const updateOccupancy = async (id: string, delta: number, current: number, capacity: number) => {
    const next = Math.max(0, Math.min(capacity, current + delta));
    const status = next >= capacity ? 'full' : next / capacity >= 0.85 ? 'near_full' : 'open';
    await api.patch(`/authority/shelters/${id}`, { currentOccupancy: next, status });
    load();
  };

  return (
    <div className="space-y-6 animate-page-switch">
      <div className="telemetry-card rounded-2xl p-6 shadow-glass-md flex items-center gap-3.5">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/80 to-transparent" />
        <div className="w-12 h-12 rounded-2xl bg-teal-500/15 border border-[#00E5D4]/30 flex items-center justify-center text-[#00E5D4] shrink-0">
          <Building2 className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight">Shelter Capacity &amp; Accessibility Monitoring</h2>
          <p className="text-xs font-mono text-slate-400 mt-0.5">Realtime headcounts, medical triage facilities, and wheelchair accessibility readiness.</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {shelters.map((s) => {
          const pct = Math.round((s.currentOccupancy / s.capacity) * 100);
          return (
            <div key={s._id} className="telemetry-card rounded-2xl p-6 shadow-glass-sm space-y-4 group">
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-sky-400/60 to-transparent" />
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-bold text-white text-base">{s.name}</h3>
                  <p className="text-xs font-mono text-slate-400 mt-1">{s.address}</p>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-mono font-bold uppercase ${
                  s.status === 'open'
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                    : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                }`}>
                  {s.status.replace('_', ' ')}
                </span>
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono text-slate-300 mb-1.5">
                  <span>Capacity: {s.currentOccupancy} / {s.capacity} beds</span>
                  <span className={pct >= 85 ? 'text-amber-400 font-bold' : 'text-[#00E5D4] font-bold'}>{pct}%</span>
                </div>
                <div className="w-full h-2.5 bg-[#060E1C] rounded-full overflow-hidden border border-sky-400/20 p-0.5">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      pct >= 85
                        ? 'bg-gradient-to-r from-amber-500 to-orange-500'
                        : 'bg-gradient-to-r from-[#0070FF] to-[#00E5D4]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2 text-[11px] font-mono">
                {s.wheelchairAccessible && <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-semibold">Wheelchair Access</span>}
                {s.groundFloorAvailable && <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-semibold">Ground Floor</span>}
                {s.medicalSupport && <span className="px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-300 border border-sky-400/30 font-semibold">Medical Aid</span>}
                {s.elderlyCare && <span className="px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-300 border border-sky-400/30 font-semibold">Elderly Care</span>}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-sky-400/15 text-xs font-mono">
                <span className="text-slate-400">Manual Occupancy Adjustment:</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => updateOccupancy(s._id, -5, s.currentOccupancy, s.capacity)}
                    className="btn-telemetry px-3 py-1.5 rounded-xl border border-sky-400/20 hover:border-sky-400/40 text-slate-200 hover:text-white font-bold cursor-pointer"
                  >
                    -5
                  </button>
                  <button
                    onClick={() => updateOccupancy(s._id, 5, s.currentOccupancy, s.capacity)}
                    className="btn-telemetry px-3 py-1.5 rounded-xl bg-[#0070FF] hover:bg-[#0EA5E9] text-white font-bold shadow-[0_0_12px_rgba(0,112,255,0.4)] cursor-pointer"
                  >
                    +5
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
