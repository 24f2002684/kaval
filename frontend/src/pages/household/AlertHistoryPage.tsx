import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { AlertItem, RiskStage } from '../../types';
import { RiskBadge } from '../../components/RiskBadge';
import { LoadingState } from '../../components/LoadingState';

export const AlertHistoryPage: React.FC = () => {
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [stageFilter, setStageFilter] = useState<'all' | RiskStage>('all');

  useEffect(() => {
    setLoading(true);
    api
      .get<{ alerts: AlertItem[] }>('/alerts')
      .then((r) => setAlerts(r.alerts))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <LoadingState
        variant="alerts"
        message="Loading Alert Advisory Archive..."
        subtext="Retrieving immutable chronological warning & telemetry timeline"
      />
    );
  }

  const filtered = stageFilter === 'all' ? alerts : alerts.filter((a) => a.stage === stageFilter);

  return (
    <div className="space-y-6 animate-page-switch stagger-enter">
      <div className="telemetry-card rounded-2xl p-6 shadow-glass-md flex flex-wrap items-center justify-between gap-4">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-sky-400/80 to-transparent" />
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#00E5D4] animate-pulse" />
            <h2 className="text-lg font-bold text-white tracking-tight">Household Alert Advisory Archive</h2>
          </div>
          <p className="text-xs font-mono text-slate-400 mt-1">Complete immutable chronological timeline of issued warnings.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(['all', 'green', 'yellow', 'orange', 'red'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStageFilter(s)}
              className={`btn-telemetry px-3 py-1.5 rounded-xl text-xs font-mono font-bold capitalize border transition-all cursor-pointer ${
                stageFilter === s
                  ? 'bg-[#0070FF] text-white border-sky-400 shadow-[0_0_14px_rgba(0,112,255,0.4)]'
                  : 'bg-[#060E1C] text-slate-300 border-sky-400/20 hover:border-sky-400/40'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="telemetry-card rounded-2xl shadow-glass-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm font-mono">
            <thead className="bg-[#060E1C] border-b border-sky-400/15 text-[11px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-4">Timestamp</th>
                <th className="px-5 py-4">Severity Stage</th>
                <th className="px-5 py-4">Type</th>
                <th className="px-5 py-4 font-sans font-bold">Advisory &amp; Prescribed Action</th>
                <th className="px-5 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-400/10">
              {filtered.map((a) => (
                <tr key={a._id} className="hover:bg-[#09172c]/60 transition-colors">
                  <td className="px-5 py-4 text-xs text-slate-400 whitespace-nowrap">
                    {new Date(a.issuedAt).toLocaleString()}
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    <RiskBadge stage={a.stage} compact />
                  </td>
                  <td className="px-5 py-4 text-xs font-bold uppercase text-[#00E5D4]">{a.type}</td>
                  <td className="px-5 py-4 font-sans">
                    <div className="font-bold text-white">{a.title}</div>
                    <div className="text-xs text-slate-300 mt-1 font-mono">{a.recommendedAction}</div>
                  </td>
                  <td className="px-5 py-4 text-xs font-semibold capitalize text-emerald-400">{a.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
