import React, { useEffect, useState } from 'react';
import { Navigation, ShieldCheck } from 'lucide-react';
import { api } from '../../services/api';
import { Household } from '../../types';
import { RiskBadge } from '../../components/RiskBadge';
import { LoadingState } from '../../components/LoadingState';

export const EvacuationMonitoringPage: React.FC = () => {
  const [households, setHouseholds] = useState<Household[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get<{ households: Household[] }>('/authority/households')
      .then((r) => setHouseholds(r.households))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <LoadingState message="Loading Evacuation Status Grid..." subtext="Syncing resident transit progress & shelter arrivals" />;
  }

  return (
    <div className="space-y-6 animate-page-switch">
      <div className="telemetry-card rounded-2xl p-6 shadow-glass-md flex items-center gap-3.5">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/80 to-transparent" />
        <div className="w-12 h-12 rounded-2xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-400 shrink-0">
          <Navigation className="w-6 h-6 text-[#00E5D4]" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight">Evacuation Operations Status Grid</h2>
          <p className="text-xs font-mono text-slate-400 mt-0.5">Real-time resident self-reported transit progress and verified shelter arrivals.</p>
        </div>
      </div>

      <div className="telemetry-card rounded-2xl shadow-glass-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm font-mono">
            <thead className="bg-[#060E1C] border-b border-sky-400/15 text-[11px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-4 font-sans font-bold">Household</th>
                <th className="px-5 py-4">Locality</th>
                <th className="px-5 py-4">Risk Stage</th>
                <th className="px-5 py-4">Evacuation Status</th>
                <th className="px-5 py-4">Assigned Shelter</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-400/10">
              {households.map((h) => (
                <tr key={h._id} className="hover:bg-[#09172c]/60 transition-colors">
                  <td className="px-5 py-4 font-sans">
                    <div className="font-bold text-white">{h.headName}</div>
                    <div className="text-xs font-mono text-slate-400 mt-0.5">{h.registrationId} &bull; {h.currentOccupantCount} occupants</div>
                  </td>
                  <td className="px-5 py-4 text-xs text-slate-300 font-sans">{h.address.locality}</td>
                  <td className="px-5 py-4"><RiskBadge stage={h.currentRiskStage} compact /></td>
                  <td className="px-5 py-4">
                    <span className="px-2.5 py-1 rounded-full bg-[#091526] border border-sky-400/20 text-white text-xs font-mono font-semibold capitalize">
                      {h.evacuationStatus.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-xs text-sky-300">
                    {typeof h.assignedShelterId === 'object' && h.assignedShelterId
                      ? h.assignedShelterId.name
                      : 'Unassigned'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
