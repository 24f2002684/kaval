import React, { useEffect, useState } from 'react';
import { Building2 } from 'lucide-react';
import { api } from '../../services/api';
import { Shelter } from '../../types';

export const ShelterMonitoringPage: React.FC = () => {
  const [shelters, setShelters] = useState<Shelter[]>([]);

  const load = () => {
    api.get<{ shelters: Shelter[] }>('/shelters').then((r) => setShelters(r.shelters)).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const updateOccupancy = async (id: string, delta: number, current: number, capacity: number) => {
    const next = Math.max(0, Math.min(capacity, current + delta));
    const status = next >= capacity ? 'full' : next / capacity >= 0.85 ? 'near_full' : 'open';
    await api.patch(`/authority/shelters/${id}`, { currentOccupancy: next, status });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center gap-3">
        <Building2 className="w-6 h-6 text-teal-deep" />
        <div>
          <h2 className="text-lg font-bold text-navy-900">Shelter Capacity &amp; Accessibility Monitoring</h2>
          <p className="text-xs text-slate-500">Monitor occupancy and accessibility readiness across relief centers.</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {shelters.map((s) => {
          const pct = Math.round((s.currentOccupancy / s.capacity) * 100);
          return (
            <div key={s._id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-navy-900">{s.name}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{s.address}</p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-slate-100 text-xs font-semibold uppercase text-navy-900">
                  {s.status.replace('_', ' ')}
                </span>
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-600 mb-1">
                  <span>Occupancy: {s.currentOccupancy} / {s.capacity}</span>
                  <span>{pct}%</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${pct >= 85 ? 'bg-orange-500' : 'bg-teal-deep'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2 text-[11px]">
                {s.wheelchairAccessible && <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">Wheelchair</span>}
                {s.groundFloorAvailable && <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">Ground Floor</span>}
                {s.medicalSupport && <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200">Medical Aid</span>}
                {s.elderlyCare && <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200">Elderly Care</span>}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                <span className="text-slate-500">Adjust Occupancy:</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => updateOccupancy(s._id, -5, s.currentOccupancy, s.capacity)}
                    className="px-3 py-1 rounded-lg border border-slate-300 hover:bg-slate-50 font-semibold"
                  >
                    -5
                  </button>
                  <button
                    onClick={() => updateOccupancy(s._id, 5, s.currentOccupancy, s.capacity)}
                    className="px-3 py-1 rounded-lg bg-navy-900 text-white hover:bg-navy-800 font-semibold"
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
